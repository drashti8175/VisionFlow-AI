"""
Run this ONCE to migrate existing meetings from 'transcribed' to 'done'.
Usage: cd backend && python fix_meeting_status.py
"""
import sys, os
sys.path.insert(0, os.path.dirname(__file__))

# Must import all models first so SQLAlchemy resolves relationships
from app.auth.models import User
from app.meetings.models import Meeting, Transcript, Summary, Embedding
from app.tasks.models import Task, Reminder
from app.database import SessionLocal

db = SessionLocal()
try:
    transcribed = db.query(Meeting).filter(Meeting.status == "transcribed").all()
    print(f"Found {len(transcribed)} meetings with status='transcribed'")

    for m in transcribed:
        m.status = "done"
        print(f"  OK: {m.id[:8]}... '{m.title}'")

    db.commit()
    print(f"\nMigrated {len(transcribed)} meetings to status='done'")
    print("Analytics will now show correct Completion Rate and Completed Meetings.")
finally:
    db.close()
