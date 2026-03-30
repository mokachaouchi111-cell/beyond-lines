from datetime import datetime

from sqlalchemy import Boolean, DateTime, Float, ForeignKey, Integer, JSON, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from .db import Base


class Story(Base):
    __tablename__ = "stories"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    slug: Mapped[str] = mapped_column(String(120), unique=True, index=True)
    title: Mapped[str] = mapped_column(String(180))
    era: Mapped[str] = mapped_column(String(120))
    category: Mapped[str] = mapped_column(String(60), default="mystery")
    cluster_key: Mapped[str] = mapped_column(String(80), default="general")
    teaser: Mapped[str] = mapped_column(String(220))
    summary: Mapped[str] = mapped_column(Text)
    body_markdown: Mapped[str] = mapped_column(Text)
    ambience: Mapped[str] = mapped_column(String(40))
    puzzle_kind: Mapped[str] = mapped_column(String(40), default="visual")
    orb_color: Mapped[str] = mapped_column(String(20))
    artifact_model: Mapped[str] = mapped_column(String(80))
    artifact_label: Mapped[str] = mapped_column(String(120))
    artifact_asset: Mapped[str] = mapped_column(String(160), default="puzzle-icon.jpg")
    backdrop_asset: Mapped[str] = mapped_column(String(160), default="parchment.png")
    space_x: Mapped[float] = mapped_column(Float, default=0.0)
    space_y: Mapped[float] = mapped_column(Float, default=0.0)
    space_z: Mapped[float] = mapped_column(Float, default=0.0)
    puzzle_target: Mapped[list[int]] = mapped_column(JSON)
    theory_prompt: Mapped[str] = mapped_column(String(200))
    hint_prompt: Mapped[str] = mapped_column(String(180))
    discoverer_name: Mapped[str | None] = mapped_column(String(120), nullable=True)
    estimated_minutes: Mapped[int] = mapped_column(Integer, default=6)
    is_published: Mapped[bool] = mapped_column(Boolean, default=False)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)
    updated_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    metrics: Mapped[list["StoryMetric"]] = relationship(back_populates="story", cascade="all, delete-orphan")
    pulses: Mapped[list["CommentPulse"]] = relationship(back_populates="story", cascade="all, delete-orphan")
    idea_threads: Mapped[list["IdeaThread"]] = relationship(back_populates="story", cascade="all, delete-orphan")


class StoryMetric(Base):
    __tablename__ = "story_metrics"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    story_id: Mapped[int] = mapped_column(ForeignKey("stories.id"), index=True)
    completion_rate: Mapped[float] = mapped_column(Float, default=0.0)
    average_unlock_seconds: Mapped[float] = mapped_column(Float, default=0.0)
    dwell_minutes: Mapped[float] = mapped_column(Float, default=0.0)
    active_readers: Mapped[int] = mapped_column(Integer, default=0)

    story: Mapped[Story] = relationship(back_populates="metrics")


class CommentPulse(Base):
    __tablename__ = "comment_pulses"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    story_id: Mapped[int] = mapped_column(ForeignKey("stories.id"), index=True)
    author_label: Mapped[str] = mapped_column(String(120))
    role: Mapped[str] = mapped_column(String(30), default="archivist")
    body: Mapped[str] = mapped_column(String(280))
    intensity: Mapped[int] = mapped_column(Integer, default=2)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)

    story: Mapped[Story] = relationship(back_populates="pulses")


class IdeaThread(Base):
    __tablename__ = "idea_threads"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    story_id: Mapped[int | None] = mapped_column(ForeignKey("stories.id"), nullable=True, index=True)
    author_label: Mapped[str] = mapped_column(String(120))
    body: Mapped[str] = mapped_column(String(280))
    category: Mapped[str] = mapped_column(String(60), default="mystery")
    is_accepted: Mapped[bool] = mapped_column(Boolean, default=False)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)

    story: Mapped[Story | None] = relationship(back_populates="idea_threads")
