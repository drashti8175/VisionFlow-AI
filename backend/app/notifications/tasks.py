from datetime import datetime, timezone
from app.notifications.celery_app import celery_app
from app.database import SessionLocal
from app.tasks.models import Reminder, Task
from app.auth.models import User
from app.notifications.email import send_reminder_email


@celery_app.task
def send_due_reminders():
    db = SessionLocal()
    try:
        now = datetime.now(timezone.utc)
        due = (
            db.query(Reminder)
            .filter(Reminder.remind_at <= now, Reminder.sent == "false")
            .all()
        )
        for reminder in due:
            task = db.query(Task).filter(Task.id == reminder.task_id).first()
            if not task:
                continue

            from app.meetings.models import Meeting
            meeting = db.query(Meeting).filter(Meeting.id == task.meeting_id).first()
            if not meeting:
                continue

            user = db.query(User).filter(User.id == meeting.user_id).first()
            if user and user.email:
                try:
                    send_reminder_email(
                        to_email=user.email,
                        task_description=task.description,
                        deadline=str(task.deadline) if task.deadline else "No deadline",
                        assigned_to=task.assigned_to or "Team",
                    )
                except Exception:
                    pass  # Don't fail the whole batch on one email error

            reminder.sent = "true"

        db.commit()
    finally:
        db.close()
