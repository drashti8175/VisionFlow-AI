from fastapi import APIRouter, Depends, HTTPException, BackgroundTasks
from sqlalchemy.orm import Session
from app.database import get_db
from app.auth.utils import get_current_user
from app.auth.models import User
from app.meetings.models import Meeting, Summary, Transcript
from app.summarization.gpt import generate_summary

router = APIRouter(prefix="/summarization", tags=["summarization"])


def _run_summary(meeting_id: str, db: Session):
    transcript = db.query(Transcript).filter(Transcript.meeting_id == meeting_id).first()
    if not transcript or not transcript.full_text:
        return

    result = generate_summary(transcript.full_text)

    existing = db.query(Summary).filter(Summary.meeting_id == meeting_id).first()
    if existing:
        for k, v in result.items():
            setattr(existing, k, v)
    else:
        db.add(Summary(meeting_id=meeting_id, **result))

    meeting = db.query(Meeting).filter(Meeting.id == meeting_id).first()
    if meeting:
        meeting.status = "done"
    db.commit()


@router.post("/{meeting_id}/generate", status_code=202)
def generate(
    meeting_id: str,
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    meeting = db.query(Meeting).filter(Meeting.id == meeting_id, Meeting.user_id == current_user.id).first()
    if not meeting:
        raise HTTPException(status_code=404, detail="Meeting not found")

    transcript = db.query(Transcript).filter(Transcript.meeting_id == meeting_id).first()
    if not transcript:
        raise HTTPException(status_code=400, detail="Transcript not found. Run transcription first.")

    background_tasks.add_task(_run_summary, meeting_id, db)
    return {"message": "Summarization started", "meeting_id": meeting_id}
