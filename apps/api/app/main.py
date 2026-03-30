from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import inspect

from .config import get_settings
from .db import Base, SessionLocal, engine
from .routers import admin, public, session
from .seed import seed_data


def ensure_dev_schema() -> None:
    settings = get_settings()
    inspector = inspect(engine)
    existing_tables = set(inspector.get_table_names())
    required_columns = {
        "stories": {
            "id",
            "slug",
            "title",
            "era",
            "category",
            "cluster_key",
            "teaser",
            "summary",
            "body_markdown",
            "ambience",
            "puzzle_kind",
            "artifact_asset",
            "backdrop_asset",
            "space_x",
            "space_y",
            "space_z",
            "discoverer_name",
        },
        "comment_pulses": {"id", "story_id", "author_label", "role", "body", "intensity", "created_at"},
        "idea_threads": {"id", "story_id", "author_label", "body", "category", "is_accepted", "created_at"},
    }

    should_rebuild = False
    for table_name, columns in required_columns.items():
        if table_name not in existing_tables:
            should_rebuild = True
            break
        current = {column["name"] for column in inspector.get_columns(table_name)}
        if not columns.issubset(current):
            should_rebuild = True
            break

    if should_rebuild and settings.is_dev:
        Base.metadata.drop_all(bind=engine)

    Base.metadata.create_all(bind=engine)


@asynccontextmanager
async def lifespan(_: FastAPI):
    ensure_dev_schema()
    with SessionLocal() as db:
        seed_data(db)
    yield


settings = get_settings()
app = FastAPI(title=settings.app_name, lifespan=lifespan)
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.allowed_origins,
    allow_methods=["*"],
    allow_headers=["*"],
    allow_credentials=True,
)

app.include_router(public.router)
app.include_router(session.router)
app.include_router(admin.router)


@app.get("/")
def root() -> dict[str, str]:
    return {"message": "Beyond Lines API online"}
