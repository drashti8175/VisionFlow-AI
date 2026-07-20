from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import List
from datetime import datetime, timedelta, timezone
from app.database import get_db
from app.auth.utils import get_current_user
from app.auth.models import User
from app.tasks.models import Reminder, Task
from app.meetings.models import Meeting

router = APIRouter(prefix="/reminders", tags=["notifications"])


class ReminderOut(BaseModel):
    id: str
    task_id: str
    remind_at: datetime
    sent: str
    channel: str

    model_config = {"from_attributes": True}


@router.get("", response_model=List[ReminderOut])
def list_reminders(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    return (
        db.query(Reminder)
        .join(Task)
        .join(Meeting)
        .filter(Meeting.user_id == current_user.id, Reminder.sent == "false")
        .order_by(Reminder.remind_at.asc())
        .all()
    )


@router.post("/{reminder_id}/snooze", response_model=ReminderOut)
def snooze(
    reminder_id: str,
    hours: int = 24,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    reminder = (
        db.query(Reminder)
        .join(Task)
        .join(Meeting)
        .filter(Reminder.id == reminder_id, Meeting.user_id == current_user.id)
        .first()
    )
    if not reminder:
        raise HTTPException(status_code=404, detail="Reminder not found")
    reminder.remind_at = datetime.now(timezone.utc) + timedelta(hours=hours)
    db.commit()
    db.refresh(reminder)
    return reminder
