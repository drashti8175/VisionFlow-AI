import uuid
from sqlalchemy import Column, String, Integer, DateTime, Text, ForeignKey, func
from sqlalchemy.orm import relationship
from sqlalchemy.types import JSON
from app.database import Base


class Meeting(Base):
    __tablename__ = "meetings"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    user_id = Column(String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    title = Column(String(255), nullable=False)
    audio_url = Column(Text)
    duration = Column(Integer)
    status = Column(String(50), default="pending")
    created_at = Column(DateTime, server_default=func.now())

    user = relationship("User", back_populates="meetings")
    transcript = relationship("Transcript", back_populates="meeting", uselist=False, cascade="all, delete")
    summary = relationship("Summary", back_populates="meeting", uselist=False, cascade="all, delete")
    tasks = relationship("Task", back_populates="meeting", cascade="all, delete")
    embeddings = relationship("Embedding", back_populates="meeting", cascade="all, delete")


class Transcript(Base):
    __tablename__ = "transcripts"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    meeting_id = Column(String(36), ForeignKey("meetings.id", ondelete="CASCADE"), unique=True)
    full_text = Column(Text)
    language = Column(String(20))
    speaker_segments = Column(JSON)
    created_at = Column(DateTime, server_default=func.now())

    meeting = relationship("Meeting", back_populates="transcript")


class Summary(Base):
    __tablename__ = "summaries"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    meeting_id = Column(String(36), ForeignKey("meetings.id", ondelete="CASCADE"), unique=True)
    summary = Column(Text)
    key_points = Column(JSON)
    decisions = Column(JSON)
    risks = Column(JSON)
    next_steps = Column(JSON)
    created_at = Column(DateTime, server_default=func.now())

    meeting = relationship("Meeting", back_populates="summary")


class Embedding(Base):
    __tablename__ = "embeddings"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    meeting_id = Column(String(36), ForeignKey("meetings.id", ondelete="CASCADE"), index=True)
    chunk_text = Column(Text)
    chroma_doc_id = Column(String(255))
    created_at = Column(DateTime, server_default=func.now())

    meeting = relationship("Meeting", back_populates="embeddings")
