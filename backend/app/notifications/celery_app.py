from celery import Celery
from celery.schedules import crontab
from app.config import settings

celery_app = Celery(
    "meetgenius",
    broker=settings.REDIS_URL,
    backend=settings.REDIS_URL,
    include=["app.notifications.tasks"],
)

celery_app.conf.beat_schedule = {
    "send-due-reminders": {
        "task": "app.notifications.tasks.send_due_reminders",
        "schedule": crontab(minute="*/15"),  # every 15 minutes
    },
}
celery_app.conf.timezone = "UTC"
