from functools import lru_cache

import json

from pydantic import Field, field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    app_name: str = "Beyond Lines API"
    app_env: str = "development"
    database_url: str = "sqlite:///./apps/api/beyond_lines.db"
    telegram_bot_token: str = ""
    telegram_channel_id: str = ""
    telegram_mini_app_url: str = "https://t.me/your_bot/archive"
    admin_user_ids: list[int] = Field(default_factory=list)
    architect_statuses: list[str] = Field(default_factory=lambda: ["administrator", "creator"])
    allow_dev_admin: bool = True
    allowed_origins: list[str] = Field(default_factory=lambda: ["http://localhost:5173"])

    @field_validator("admin_user_ids", mode="before")
    @classmethod
    def parse_admin_user_ids(cls, value: object) -> object:
        if isinstance(value, str):
            value = value.strip()
            if not value:
                return []
            if value.startswith("["):
                return json.loads(value)
            return [int(item.strip()) for item in value.split(",") if item.strip()]
        return value

    @field_validator("allowed_origins", mode="before")
    @classmethod
    def parse_allowed_origins(cls, value: object) -> object:
        if isinstance(value, str):
            value = value.strip()
            if not value:
                return []
            if value.startswith("["):
                return json.loads(value)
            return [item.strip() for item in value.split(",") if item.strip()]
        return value

    @field_validator("architect_statuses", mode="before")
    @classmethod
    def parse_architect_statuses(cls, value: object) -> object:
        if isinstance(value, str):
            value = value.strip()
            if not value:
                return []
            if value.startswith("["):
                return json.loads(value)
            return [item.strip() for item in value.split(",") if item.strip()]
        return value

    @property
    def is_dev(self) -> bool:
        return self.app_env.lower() != "production"


@lru_cache
def get_settings() -> Settings:
    return Settings()
