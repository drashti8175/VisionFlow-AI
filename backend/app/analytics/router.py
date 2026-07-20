from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func
from app.database import get_db
from app.auth.utils import get_current_user
from app.auth.models import User
from app.meetings.models import Meeting
from app.tasks.models import Task

router = APIRouter(prefix="/analytics", tags=["analytics"])


@router.get("/summary")
def summary(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    total_meetings = db.query(Meeting).filter(Meeting.user_id == current_user.id).count()

    done_meetings = db.query(Meeting).filter(
        Meeting.user_id == current_user.id, Meeting.status == "done"
    ).count()

    total_tasks = (
        db.query(Task)
        .join(Meeting)
        .filter(Meeting.user_id == current_user.id)
        .count()
    )
    completed_tasks = (
        db.query(Task)
        .join(Meeting)
        .filter(Meeting.user_id == current_user.id, Task.status == "done")
        .count()
    )
    pending_tasks = total_tasks - completed_tasks

    # Meetings per day (last 30 days)
    from datetime import datetime, timedelta, timezone
    now_utc = datetime.now(timezone.utc)
    thirty_days_ago = now_utc - timedelta(days=30)

    daily_rows = (
        db.query(func.date(Meeting.created_at).label("day"), func.count().label("count"))
        .filter(Meeting.user_id == current_user.id, Meeting.created_at >= thirty_days_ago)
        .group_by(func.date(Meeting.created_at))
        .order_by(func.date(Meeting.created_at))
        .all()
    )
    meetings_per_day = [{"date": str(r.day), "count": r.count} for r in daily_rows]

    return {
        "total_meetings": total_meetings,
        "done_meetings": done_meetings,
        "total_tasks": total_tasks,
        "completed_tasks": completed_tasks,
        "pending_tasks": pending_tasks,
        "task_completion_rate": round(completed_tasks / total_tasks * 100, 1) if total_tasks else 0,
        "meetings_per_day": meetings_per_day,
    }
