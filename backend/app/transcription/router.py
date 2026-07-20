import logging
import traceback
import time
import sys
import threading
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database import get_db, SessionLocal
from app.auth.utils import get_current_user
from app.auth.models import User
from app.meetings.models import Meeting, Transcript, Summary, Embedding
from app.tasks.models import Task, Reminder
from app.transcription.whisper import transcribe_audio
from app.transcription.diarization import assign_speakers
from app.tasks.extractor import extract_tasks
from datetime import date

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s %(levelname)s %(message)s",
    handlers=[
        logging.StreamHandler(sys.stdout),
        logging.FileHandler("transcription.log", encoding="utf-8"),
    ]
)
logger = logging.getLogger(__name__)

router = APIRouter(prefix="/transcription", tags=["transcription"])


def _process(meeting_id: str):
    db = SessionLocal()
    try:
        meeting = db.query(Meeting).filter(Meeting.id == meeting_id).first()
        if not meeting:
            return

        meeting.status = "processing"
        db.commit()
        logger.info(f"[{meeting_id[:8]}] Processing: {meeting.audio_url}")

        # Transcribe with retry on rate limit
        result = None
        for attempt in range(3):
            try:
                result = transcribe_audio(meeting.audio_url)
                break
            except Exception as e:
                err = str(e)
                logger.error(f"[{meeting_id[:8]}] Transcribe attempt {attempt+1} failed: {err}")
                if "rate_limit" in err.lower() or "429" in err:
                    wait = 30 * (attempt + 1)
                    logger.info(f"[{meeting_id[:8]}] Rate limited, waiting {wait}s...")
                    time.sleep(wait)
                else:
                    raise
        if result is None:
            raise Exception("Transcription failed after 3 attempts")

        logger.info(f"[{meeting_id[:8]}] Transcribed OK — lang: {result.get('language')}, segments: {len(result.get('segments', []))}")

        # Diarize
        labeled_segments = assign_speakers(result["segments"], meeting.audio_url)
        full_text = "\n".join(f"{x['speaker']}: {x['text']}" for x in labeled_segments)

        # Save transcript
        existing = db.query(Transcript).filter(Transcript.meeting_id == meeting_id).first()
        if existing:
            existing.full_text = full_text
            existing.language = result.get("language", "unknown")
            existing.speaker_segments = labeled_segments
        else:
            db.add(Transcript(
                meeting_id=meeting_id,
                full_text=full_text,
                language=result.get("language", "unknown"),
                speaker_segments=labeled_segments,
            ))

        # Extract tasks
        try:
            extracted = extract_tasks(full_text)
            for item in extracted:
                deadline_val = None
                if item.get("deadline"):
                    try:
                        deadline_val = date.fromisoformat(item["deadline"])
                    except (ValueError, TypeError):
                        pass
                db.add(Task(
                    meeting_id=meeting_id,
                    description=item.get("task", ""),
                    assigned_to=item.get("person", "Unknown"),
                    priority=item.get("priority", "medium"),
                    status="pending",
                    deadline=deadline_val,
                ))
            logger.info(f"[{meeting_id[:8]}] Tasks extracted: {len(extracted)}")
        except Exception as e:
            logger.warning(f"[{meeting_id[:8]}] Task extraction skipped: {e}")

        # Auto-generate summary
        try:
            from app.summarization.gpt import generate_summary
            from app.meetings.models import Summary
            summary_result = generate_summary(full_text)
            existing_summary = db.query(Summary).filter(Summary.meeting_id == meeting_id).first()
            if existing_summary:
                for k, v in summary_result.items():
                    setattr(existing_summary, k, v)
            else:
                db.add(Summary(meeting_id=meeting_id, **summary_result))
            logger.info(f"[{meeting_id[:8]}] Summary generated OK")
        except Exception as e:
            logger.warning(f"[{meeting_id[:8]}] Summary skipped: {e}")

        # Auto-index embeddings for RAG search
        try:
            from app.rag.embeddings import index_meeting
            index_meeting(meeting_id, full_text, {"meeting_id": meeting_id, "title": meeting.title})
            logger.info(f"[{meeting_id[:8]}] Embeddings indexed OK")
        except Exception as e:
            logger.warning(f"[{meeting_id[:8]}] Embedding skipped: {e}")

        meeting.duration = int(result.get("duration", 0))
        meeting.status = "done"
        db.commit()
        logger.info(f"[{meeting_id[:8]}] Done — status: done")

    except Exception as e:
        logger.error(f"[{meeting_id[:8]}] PIPELINE FAILED: {e}")
        traceback.print_exc()
        try:
            meeting = db.query(Meeting).filter(Meeting.id == meeting_id).first()
            if meeting:
                meeting.status = "failed"
                db.commit()
        except Exception:
            pass
    finally:
        db.close()


@router.post("/{meeting_id}/process", status_code=202)
def process_transcription(
    meeting_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    meeting = db.query(Meeting).filter(
        Meeting.id == meeting_id,
        Meeting.user_id == current_user.id,
    ).first()
    if not meeting:
        raise HTTPException(status_code=404, detail="Meeting not found")
    if not meeting.audio_url:
        raise HTTPException(status_code=400, detail="No audio file for this meeting")

    t = threading.Thread(target=_process, args=(meeting_id,), daemon=True)
    t.start()
    return {"message": "Transcription started", "meeting_id": meeting_id}
