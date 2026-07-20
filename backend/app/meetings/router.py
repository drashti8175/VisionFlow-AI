import os
import uuid
import threading
import aiofiles
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form
from sqlalchemy.orm import Session
from typing import List
from app.database import get_db
from app.auth.utils import get_current_user
from app.auth.models import User
from app.meetings.models import Meeting
from app.meetings.schemas import MeetingOut, MeetingListOut
from app.config import settings

router = APIRouter(prefix="/meetings", tags=["meetings"])

ALLOWED_TYPES = {"audio/mpeg", "audio/wav", "audio/x-wav", "audio/mp4", "video/mp4", "audio/x-m4a"}
ALLOWED_EXT = {".mp3", ".wav", ".m4a", ".mp4"}


@router.post("/upload", response_model=MeetingListOut, status_code=201)
async def upload_meeting(
    title: str = Form(...),
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    ext = os.path.splitext(file.filename)[1].lower()
    if ext not in ALLOWED_EXT:
        raise HTTPException(status_code=400, detail=f"File type not allowed. Supported: {ALLOWED_EXT}")

    content = await file.read()
    if len(content) > settings.MAX_UPLOAD_SIZE_MB * 1024 * 1024:
        raise HTTPException(status_code=413, detail=f"File exceeds {settings.MAX_UPLOAD_SIZE_MB}MB limit")

    upload_dir = os.path.abspath(settings.UPLOAD_DIR)
    os.makedirs(upload_dir, exist_ok=True)
    filename = f"{uuid.uuid4()}{ext}"
    filepath = os.path.join(upload_dir, filename)

    async with aiofiles.open(filepath, "wb") as f:
        await f.write(content)

    meeting = Meeting(user_id=current_user.id, title=title, audio_url=filepath, status="pending")
    db.add(meeting)
    db.commit()
    db.refresh(meeting)

    # Auto-transcribe in background thread
    meeting_id = meeting.id
    def _auto_transcribe():
        from app.transcription.router import _process
        _process(meeting_id)
    threading.Thread(target=_auto_transcribe, daemon=True).start()

    return meeting


@router.get("", response_model=List[MeetingListOut])
def list_meetings(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    return db.query(Meeting).filter(Meeting.user_id == current_user.id).order_by(Meeting.created_at.desc()).all()


@router.get("/{meeting_id}", response_model=MeetingOut)
def get_meeting(meeting_id: str, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    meeting = db.query(Meeting).filter(Meeting.id == meeting_id, Meeting.user_id == current_user.id).first()
    if not meeting:
        raise HTTPException(status_code=404, detail="Meeting not found")
    return meeting


@router.delete("/{meeting_id}", status_code=204)
def delete_meeting(meeting_id: str, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    meeting = db.query(Meeting).filter(Meeting.id == meeting_id, Meeting.user_id == current_user.id).first()
    if not meeting:
        raise HTTPException(status_code=404, detail="Meeting not found")
    if meeting.audio_url and os.path.exists(meeting.audio_url):
        os.remove(meeting.audio_url)
    db.delete(meeting)
    db.commit()
