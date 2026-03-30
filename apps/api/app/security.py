import hashlib
import hmac
import json
from time import time
from urllib.parse import parse_qsl

import httpx
from fastapi import Header, HTTPException, status

from .config import get_settings
from .schemas import Actor


def _build_actor(user_payload: dict, admin_ids: set[int], telegram_status: str | None) -> Actor:
    user_id = int(user_payload["id"])
    settings = get_settings()
    is_architect = user_id in admin_ids or (telegram_status in settings.architect_statuses if telegram_status else False)
    return Actor(
        id=user_id,
        username=user_payload.get("username"),
        first_name=user_payload.get("first_name"),
        last_name=user_payload.get("last_name"),
        role="architect" if is_architect else "visitor",
        telegram_status=telegram_status,
        language_code=user_payload.get("language_code"),
        is_premium=user_payload.get("is_premium"),
        photo_url=user_payload.get("photo_url"),
    )


async def get_channel_member_status(user_id: int) -> str | None:
    settings = get_settings()
    if not settings.telegram_bot_token or not settings.telegram_channel_id:
        return None

    url = f"https://api.telegram.org/bot{settings.telegram_bot_token}/getChatMember"
    async with httpx.AsyncClient(timeout=8.0) as client:
        response = await client.get(url, params={"chat_id": settings.telegram_channel_id, "user_id": user_id})

    if response.status_code >= 500:
        raise HTTPException(status_code=status.HTTP_503_SERVICE_UNAVAILABLE, detail="Telegram membership check failed.")

    payload = response.json()
    if not payload.get("ok"):
        return None

    result = payload.get("result") or {}
    return result.get("status")


async def verify_telegram_init_data(init_data: str) -> Actor:
    settings = get_settings()
    admin_ids = set(settings.admin_user_ids)

    if settings.allow_dev_admin and init_data == "dev-architect":
        return Actor(
            id=999001,
            username="architect",
            first_name="Beyond",
            last_name="Architect",
            role="architect",
            telegram_status="developer",
            language_code="ar",
            is_premium=True,
            photo_url=None,
        )

    if not init_data:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Missing Telegram init data.")

    if not settings.telegram_bot_token:
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail="Bot token is not configured.")

    pairs = dict(parse_qsl(init_data, keep_blank_values=True))
    received_hash = pairs.pop("hash", "")
    auth_date = int(pairs.get("auth_date", "0") or 0)
    if not received_hash or not auth_date:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Malformed Telegram session.")

    if abs(time() - auth_date) > 86400:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Telegram session expired.")

    data_check_string = "\n".join(f"{key}={value}" for key, value in sorted(pairs.items()))
    secret_key = hmac.new(b"WebAppData", settings.telegram_bot_token.encode("utf-8"), hashlib.sha256).digest()
    computed_hash = hmac.new(secret_key, data_check_string.encode("utf-8"), hashlib.sha256).hexdigest()

    if not hmac.compare_digest(computed_hash, received_hash):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Telegram signature mismatch.")

    if "user" not in pairs:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Telegram user payload missing.")

    user_payload = json.loads(pairs["user"])
    telegram_status = await get_channel_member_status(int(user_payload["id"]))
    return _build_actor(user_payload, admin_ids, telegram_status)


async def actor_from_header(x_telegram_init_data: str | None = Header(default=None)) -> Actor:
    return await verify_telegram_init_data(x_telegram_init_data or "")
