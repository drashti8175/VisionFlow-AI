from fastapi import APIRouter, Depends, HTTPException, BackgroundTasks
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import List, Optional
from datetime import date, datetime, timedelta
from app.database import get_db
from app.auth.utils import get_current_user
from app.auth.models import User
from app.meetings.models import Meeting, Transcript
from app.tasks.models import Task, Reminder
from app.tasks.extractor import extract_tasks

router = APIRouter(prefix="/tasks", tags=["tasks"])


class TaskOut(BaseModel):
    id: str
    meeting_id: Optional[str] = None
    assigned_to: Optional[str] = None
    description: str
    deadline: Optional[date] = None
    priority: str
    status: str
    created_at: datetime

    model_config = {"from_attributes": True}


class TaskUpdate(BaseModel):
    status: Optional[str] = None
    priority: Optional[str] = None
    deadline: Optional[date] = None


def _extract_and_save(meeting_id: str, db: Session):
    transcript = db.query(Transcript).filter(Transcript.meeting_id == meeting_id).first()
    if not transcript or not transcript.full_text:
        return

    items = extract_tasks(transcript.full_text)
    for item in items:
        deadline_val = None
        if item.get("deadline"):
            try:
                deadline_val = date.fromisoformat(item["deadline"])
            except (ValueError, TypeError):
                pass

        task = Task(
            meeting_id=meeting_id,
            assigned_to=item.get("person"),
            description=item.get("task", ""),
            deadline=deadline_val,
            priority=item.get("priority", "medium"),
            status="pending",
        )
        db.add(task)
        db.flush()

        if deadline_val:
            remind_at = datetime.combine(deadline_val - timedelta(days=1), datetime.min.time().replace(hour=9))
            db.add(Reminder(task_id=task.id, remind_at=remind_at))

    db.commit()


@router.post("/extract/{meeting_id}", status_code=202)
def extract(
    meeting_id: str,
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    meeting = db.query(Meeting).filter(Meeting.id == meeting_id, Meeting.user_id == current_user.id).first()
    if not meeting:
        raise HTTPException(status_code=404, detail="Meeting not found")
    background_tasks.add_task(_extract_and_save, meeting_id, db)
    return {"message": "Task extraction started", "meeting_id": meeting_id}


@router.get("", response_model=List[TaskOut])
def list_tasks(
    status: Optional[str] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    query = db.query(Task).join(Meeting).filter(Meeting.user_id == current_user.id)
    if status:
        query = query.filter(Task.status == status)
    return query.order_by(Task.deadline.asc()).all()


@router.put("/{task_id}", response_model=TaskOut)
def update_task(
    task_id: str,
    payload: TaskUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    task = db.query(Task).join(Meeting).filter(Task.id == task_id, Meeting.user_id == current_user.id).first()
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
    for field, value in payload.model_dump(exclude_none=True).items():
        setattr(task, field, value)
    db.commit()
    db.refresh(task)
    return task


@router.delete("/{task_id}", status_code=204)
def delete_task(task_id: str, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    task = db.query(Task).join(Meeting).filter(Task.id == task_id, Meeting.user_id == current_user.id).first()
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
    db.delete(task)
    db.commit()
