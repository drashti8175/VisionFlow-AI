import uuid
from sqlalchemy import Column, String, Date, DateTime, ForeignKey, Text, func
from sqlalchemy.orm import relationship
from app.database import Base


class Task(Base):
    __tablename__ = "tasks"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    meeting_id = Column(String(36), ForeignKey("meetings.id", ondelete="CASCADE"), index=True)
    assigned_to = Column(String(100))
    description = Column(Text, nullable=False)
    deadline = Column(Date)
    priority = Column(String(20), default="medium")
    status = Column(String(20), default="pending")
    created_at = Column(DateTime, server_default=func.now())

    meeting = relationship("Meeting", back_populates="tasks")
    reminders = relationship("Reminder", back_populates="task", cascade="all, delete")


class Reminder(Base):
    __tablename__ = "reminders"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    task_id = Column(String(36), ForeignKey("tasks.id", ondelete="CASCADE"), index=True)
    remind_at = Column(DateTime, nullable=False, index=True)
    sent = Column(String, default="false")
    channel = Column(String(20), default="email")

    task = relationship("Task", back_populates="reminders")
