from fastapi import APIRouter

from ..schemas import SessionRequest, SessionResponse
from ..security import verify_telegram_init_data

router = APIRouter(prefix="/api/session", tags=["session"])


@router.post("/telegram", response_model=SessionResponse)
async def create_session(payload: SessionRequest) -> SessionResponse:
    actor = await verify_telegram_init_data(payload.init_data)
    return SessionResponse(actor=actor, verified=True)
