from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field


class Actor(BaseModel):
    id: int
    username: str | None = None
    first_name: str | None = None
    last_name: str | None = None
    role: str = "visitor"
    telegram_status: str | None = None
    language_code: str | None = None
    is_premium: bool | None = None
    photo_url: str | None = None


class StorySummary(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    slug: str
    title: str
    era: str
    category: str
    cluster_key: str
    teaser: str
    summary: str
    ambience: str
    puzzle_kind: str
    orb_color: str
    artifact_model: str
    artifact_label: str
    artifact_asset: str
    backdrop_asset: str
    space_x: float
    space_y: float
    space_z: float
    theory_prompt: str
    hint_prompt: str
    discoverer_name: str | None = None
    estimated_minutes: int
    is_published: bool
    created_at: datetime


class StoryDetail(StorySummary):
    body_markdown: str


class StoryWrite(BaseModel):
    slug: str
    title: str
    era: str
    category: str
    cluster_key: str
    teaser: str
    summary: str
    body_markdown: str
    ambience: str
    puzzle_kind: str
    orb_color: str
    artifact_model: str
    artifact_label: str
    artifact_asset: str
    backdrop_asset: str
    space_x: float = 0.0
    space_y: float = 0.0
    space_z: float = 0.0
    puzzle_target: list[int] = Field(min_length=3, max_length=3)
    theory_prompt: str
    hint_prompt: str
    discoverer_name: str | None = None
    estimated_minutes: int = 6
    is_published: bool = False


class StoryMetricRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    completion_rate: float
    average_unlock_seconds: float
    dwell_minutes: float
    active_readers: int


class StoryAdminRead(StoryDetail):
    model_config = ConfigDict(from_attributes=True)

    puzzle_target: list[int]
    created_at: datetime
    updated_at: datetime
    metrics: list[StoryMetricRead] = Field(default_factory=list)


class UnlockRequest(BaseModel):
    pattern: list[int] = Field(min_length=3, max_length=3)


class UnlockResponse(BaseModel):
    solved: bool
    message: str


class PublishPreview(BaseModel):
    story_slug: str
    caption: str
    deep_link: str


class InsightSnapshot(BaseModel):
    story_slug: str
    title: str
    dwell_minutes: float
    average_unlock_seconds: float
    completion_rate: float
    active_readers: int


class SessionRequest(BaseModel):
    init_data: str = ""


class SessionResponse(BaseModel):
    actor: Actor
    verified: bool


class PresencePayload(BaseModel):
    kind: str = "presence"
    id: str
    label: str
    story_slug: str | None = None
    x: float = 0.0
    y: float = 0.0
    z: float = 0.0


class PulseRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    author_label: str
    role: str
    body: str
    intensity: int
    created_at: datetime


class PulseWrite(BaseModel):
    author_label: str
    role: str = "archivist"
    body: str = Field(min_length=3, max_length=280)
    intensity: int = Field(default=2, ge=1, le=5)


class IdeaThreadRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    story_id: int | None = None
    author_label: str
    body: str
    category: str
    is_accepted: bool
    created_at: datetime


class IdeaThreadWrite(BaseModel):
    author_label: str
    body: str = Field(min_length=6, max_length=280)
    category: str = "mystery"
