from pydantic import BaseModel
from typing import Optional, List, Any
from datetime import datetime


class TranscriptOut(BaseModel):
    full_text: Optional[str] = None
    language: Optional[str] = None
    speaker_segments: Optional[List[Any]] = None

    model_config = {"from_attributes": True}


class SummaryOut(BaseModel):
    summary: Optional[str] = None
    key_points: Optional[List[str]] = None
    decisions: Optional[List[str]] = None
    risks: Optional[List[str]] = None
    next_steps: Optional[List[str]] = None

    model_config = {"from_attributes": True}


class MeetingOut(BaseModel):
    id: str
    title: str
    audio_url: Optional[str] = None
    duration: Optional[int] = None
    status: str
    created_at: datetime
    transcript: Optional[TranscriptOut] = None
    summary: Optional[SummaryOut] = None

    model_config = {"from_attributes": True}


class MeetingListOut(BaseModel):
    id: str
    title: str
    duration: Optional[int] = None
    status: str
    created_at: datetime

    model_config = {"from_attributes": True}
