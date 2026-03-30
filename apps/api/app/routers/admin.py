from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session

from ..config import get_settings
from ..db import get_db
from ..models import IdeaThread, Story
from ..schemas import Actor, IdeaThreadRead, InsightSnapshot, PublishPreview, StoryAdminRead, StoryWrite
from ..security import actor_from_header

router = APIRouter(prefix="/api/admin", tags=["admin"])


async def require_architect(actor: Actor = Depends(actor_from_header)) -> Actor:
    if actor.role != "architect":
        raise HTTPException(status_code=403, detail="Architect access required.")
    return actor


@router.get("/stories", response_model=list[StoryAdminRead])
def admin_stories(_: Actor = Depends(require_architect), db: Session = Depends(get_db)) -> list[Story]:
    result = db.scalars(select(Story).order_by(Story.updated_at.desc()))
    return list(result)


@router.post("/stories", response_model=StoryAdminRead)
def create_story(payload: StoryWrite, _: Actor = Depends(require_architect), db: Session = Depends(get_db)) -> Story:
    story = Story(**payload.model_dump())
    db.add(story)
    db.commit()
    db.refresh(story)
    return story


@router.post("/post_story", response_model=StoryAdminRead)
def post_story(payload: StoryWrite, actor: Actor = Depends(require_architect), db: Session = Depends(get_db)) -> Story:
    return create_story(payload, actor, db)


@router.put("/stories/{slug}", response_model=StoryAdminRead)
def update_story(slug: str, payload: StoryWrite, _: Actor = Depends(require_architect), db: Session = Depends(get_db)) -> Story:
    story = db.scalar(select(Story).where(Story.slug == slug))
    if not story:
        raise HTTPException(status_code=404, detail="Story not found.")

    for key, value in payload.model_dump().items():
        setattr(story, key, value)

    db.add(story)
    db.commit()
    db.refresh(story)
    return story


@router.get("/insights", response_model=list[InsightSnapshot])
def list_insights(_: Actor = Depends(require_architect), db: Session = Depends(get_db)) -> list[InsightSnapshot]:
    stories = db.scalars(select(Story).order_by(Story.updated_at.desc())).all()
    snapshots: list[InsightSnapshot] = []
    for story in stories:
        metric = story.metrics[0] if story.metrics else None
        snapshots.append(
            InsightSnapshot(
                story_slug=story.slug,
                title=story.title,
                dwell_minutes=metric.dwell_minutes if metric else 0.0,
                average_unlock_seconds=metric.average_unlock_seconds if metric else 0.0,
                completion_rate=metric.completion_rate if metric else 0.0,
                active_readers=metric.active_readers if metric else 0,
            )
        )
    return snapshots


@router.get("/idea-threads", response_model=list[IdeaThreadRead])
def admin_idea_threads(_: Actor = Depends(require_architect), db: Session = Depends(get_db)) -> list[IdeaThread]:
    result = db.scalars(select(IdeaThread).order_by(IdeaThread.created_at.desc()))
    return list(result)


@router.post("/publish/{slug}", response_model=PublishPreview)
def build_publish_preview(slug: str, _: Actor = Depends(require_architect), db: Session = Depends(get_db)) -> PublishPreview:
    story = db.scalar(select(Story).where(Story.slug == slug))
    if not story:
        raise HTTPException(status_code=404, detail="Story not found.")

    settings = get_settings()
    caption = f"ملف جديد من Beyond Lines\n\n{story.title}\n{story.teaser}\n\nادخل الأرشيف لاكتشاف ما وراء السطور."
    deep_link = f"{settings.telegram_mini_app_url}?startapp={story.slug}"
    return PublishPreview(story_slug=slug, caption=caption, deep_link=deep_link)
