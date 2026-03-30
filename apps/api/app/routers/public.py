from fastapi import APIRouter, Depends, HTTPException, WebSocket, WebSocketDisconnect
from sqlalchemy import select
from sqlalchemy.orm import Session

from ..db import get_db
from ..models import CommentPulse, IdeaThread, Story
from ..schemas import IdeaThreadRead, IdeaThreadWrite, PulseRead, PulseWrite, StoryDetail, StorySummary, UnlockRequest, UnlockResponse
from ..services.presence import presence_hub

router = APIRouter(prefix="/api", tags=["public"])


@router.get("/health")
def healthcheck() -> dict[str, str]:
    return {"status": "ok"}


@router.get("/stories", response_model=list[StorySummary])
def list_stories(db: Session = Depends(get_db)) -> list[Story]:
    result = db.scalars(select(Story).order_by(Story.is_published.desc(), Story.created_at.desc()))
    return list(result)


@router.get("/stories/{slug}", response_model=StoryDetail)
def get_story(slug: str, db: Session = Depends(get_db)) -> Story:
    story = db.scalar(select(Story).where(Story.slug == slug))
    if not story:
        raise HTTPException(status_code=404, detail="Story not found.")
    return story


@router.post("/stories/{slug}/unlock", response_model=UnlockResponse)
def unlock_story(slug: str, payload: UnlockRequest, db: Session = Depends(get_db)) -> UnlockResponse:
    story = db.scalar(select(Story).where(Story.slug == slug))
    if not story:
        raise HTTPException(status_code=404, detail="Story not found.")

    solved = payload.pattern == story.puzzle_target
    message = "تمت مزامنة الخيوط الزمنية. يمكنك الآن قراءة الملف الكامل." if solved else "الترتيب لا يزال مشوشاً. أعد معايرة الحلقات."
    return UnlockResponse(solved=solved, message=message)


@router.get("/stories/{slug}/pulses", response_model=list[PulseRead])
def list_pulses(slug: str, db: Session = Depends(get_db)) -> list[CommentPulse]:
    story = db.scalar(select(Story).where(Story.slug == slug))
    if not story:
        raise HTTPException(status_code=404, detail="Story not found.")
    return list(reversed(story.pulses[-12:]))


@router.post("/stories/{slug}/pulses", response_model=PulseRead)
def create_pulse(slug: str, payload: PulseWrite, db: Session = Depends(get_db)) -> CommentPulse:
    story = db.scalar(select(Story).where(Story.slug == slug))
    if not story:
        raise HTTPException(status_code=404, detail="Story not found.")
    pulse = CommentPulse(story_id=story.id, **payload.model_dump())
    db.add(pulse)
    db.commit()
    db.refresh(pulse)
    return pulse


@router.get("/idea-threads", response_model=list[IdeaThreadRead])
def list_idea_threads(db: Session = Depends(get_db)) -> list[IdeaThread]:
    result = db.scalars(select(IdeaThread).order_by(IdeaThread.created_at.desc()))
    return list(result)


@router.post("/idea-threads", response_model=IdeaThreadRead)
def create_idea_thread(payload: IdeaThreadWrite, db: Session = Depends(get_db)) -> IdeaThread:
    thread = IdeaThread(**payload.model_dump())
    db.add(thread)
    db.commit()
    db.refresh(thread)
    return thread


@router.websocket("/presence/ws")
async def presence_ws(websocket: WebSocket) -> None:
    client_id = websocket.query_params.get("id", "anonymous")
    await presence_hub.connect(client_id, websocket)
    await presence_hub.broadcast()
    try:
        while True:
            payload = await websocket.receive_json()
            await presence_hub.update(client_id, payload)
    except WebSocketDisconnect:
        presence_hub.disconnect(client_id)
        await presence_hub.broadcast()
