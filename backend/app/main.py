import os
import uuid
import threading
import traceback
import subprocess
import json

from datetime import datetime, date, timedelta
from typing import Optional

import bcrypt
import aiofiles

from dotenv import load_dotenv
from groq import Groq
from jose import jwt, JWTError

from fastapi import (
    FastAPI,
    Depends,
    HTTPException,
    UploadFile,
    File,
    Form,
)

from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials

from sqlalchemy import (
    create_engine,
    Column,
    String,
    Integer,
    Text,
    DateTime,
    ForeignKey,
)

from sqlalchemy.orm import (
    sessionmaker,
    DeclarativeBase,
    relationship,
    Session,
)

from sqlalchemy.types import JSON

from pydantic import BaseModel


# =============================================================================
# Environment
# =============================================================================

load_dotenv()


# =============================================================================
# Configuration
# =============================================================================

GROQ_API_KEY = os.getenv("GROQ_API_KEY", "")

SECRET_KEY = os.getenv(
    "SECRET_KEY",
    "change-this-secret-key-in-production"
)

ALGORITHM = "HS256"

ACCESS_EXPIRE = int(
    os.getenv(
        "ACCESS_TOKEN_EXPIRE_MINUTES",
        "60"
    )
)

UPLOAD_DIR = os.path.abspath(
    os.getenv(
        "UPLOAD_DIR",
        "uploads"
    )
)

DATABASE_URL = os.getenv(
    "DATABASE_URL",
    "sqlite:///./meetgenius.db"
)


# =============================================================================
# CORS CONFIGURATION
# =============================================================================

# Local frontend
LOCAL_ORIGINS = [
    "http://localhost:3000",
    "http://127.0.0.1:3000",
]

# Deployed Next.js frontend
PRODUCTION_ORIGINS = [
    "https://visionflow-ai-1.onrender.com",
]

DEFAULT_ALLOWED_ORIGINS = (
    LOCAL_ORIGINS
    + PRODUCTION_ORIGINS
)

env_origins = os.getenv(
    "ALLOWED_ORIGINS",
    ""
).strip()

if env_origins:
    ALLOWED_ORIGINS = [
        origin.strip().rstrip("/")
        for origin in env_origins.split(",")
        if origin.strip()
    ]

    # Always keep the known frontend origins allowed.
    for origin in DEFAULT_ALLOWED_ORIGINS:
        if origin not in ALLOWED_ORIGINS:
            ALLOWED_ORIGINS.append(origin)

else:
    ALLOWED_ORIGINS = DEFAULT_ALLOWED_ORIGINS.copy()


print("=" * 70)
print("Allowed CORS origins:")
for origin in ALLOWED_ORIGINS:
    print(f"  - {origin}")
print("=" * 70)


# =============================================================================
# Startup
# =============================================================================

os.makedirs(
    UPLOAD_DIR,
    exist_ok=True
)


# =============================================================================
# Groq Client
# =============================================================================

if not GROQ_API_KEY:
    print(
        "[WARNING] GROQ_API_KEY is not configured."
    )

groq_client = Groq(
    api_key=GROQ_API_KEY
)


# =============================================================================
# Database
# =============================================================================

if DATABASE_URL.startswith("sqlite"):

    engine = create_engine(
        DATABASE_URL,
        connect_args={
            "check_same_thread": False
        }
    )

else:

    engine = create_engine(
        DATABASE_URL
    )


SessionLocal = sessionmaker(
    bind=engine,
    autocommit=False,
    autoflush=False
)


class Base(DeclarativeBase):
    pass


# =============================================================================
# Database Models
# =============================================================================

class User(Base):

    __tablename__ = "users"

    id = Column(
        String(36),
        primary_key=True,
        default=lambda: str(uuid.uuid4())
    )

    name = Column(
        String(255),
        nullable=False
    )

    email = Column(
        String(255),
        unique=True,
        nullable=False,
        index=True
    )

    password_hash = Column(
        String(255),
        nullable=False
    )

    created_at = Column(
        DateTime,
        default=datetime.utcnow
    )

    meetings = relationship(
        "Meeting",
        back_populates="user",
        cascade="all, delete"
    )


class Meeting(Base):

    __tablename__ = "meetings"

    id = Column(
        String(36),
        primary_key=True,
        default=lambda: str(uuid.uuid4())
    )

    user_id = Column(
        String(36),
        ForeignKey(
            "users.id",
            ondelete="CASCADE"
        ),
        nullable=False,
        index=True
    )

    title = Column(
        String(255),
        nullable=False
    )

    audio_url = Column(
        Text
    )

    duration = Column(
        Integer,
        default=0
    )

    status = Column(
        String(50),
        default="pending"
    )

    created_at = Column(
        DateTime,
        default=datetime.utcnow
    )

    user = relationship(
        "User",
        back_populates="meetings"
    )

    transcript = relationship(
        "Transcript",
        back_populates="meeting",
        uselist=False,
        cascade="all, delete"
    )

    summary = relationship(
        "Summary",
        back_populates="meeting",
        uselist=False,
        cascade="all, delete"
    )

    tasks = relationship(
        "Task",
        back_populates="meeting",
        cascade="all, delete"
    )


class Transcript(Base):

    __tablename__ = "transcripts"

    id = Column(
        String(36),
        primary_key=True,
        default=lambda: str(uuid.uuid4())
    )

    meeting_id = Column(
        String(36),
        ForeignKey(
            "meetings.id",
            ondelete="CASCADE"
        ),
        unique=True,
        index=True
    )

    full_text = Column(
        Text
    )

    language = Column(
        String(20)
    )

    speaker_segments = Column(
        JSON
    )

    created_at = Column(
        DateTime,
        default=datetime.utcnow
    )

    meeting = relationship(
        "Meeting",
        back_populates="transcript"
    )


class Summary(Base):

    __tablename__ = "summaries"

    id = Column(
        String(36),
        primary_key=True,
        default=lambda: str(uuid.uuid4())
    )

    meeting_id = Column(
        String(36),
        ForeignKey(
            "meetings.id",
            ondelete="CASCADE"
        ),
        unique=True,
        index=True
    )

    summary = Column(
        Text
    )

    key_points = Column(
        JSON
    )

    decisions = Column(
        JSON
    )

    risks = Column(
        JSON
    )

    next_steps = Column(
        JSON
    )

    created_at = Column(
        DateTime,
        default=datetime.utcnow
    )

    meeting = relationship(
        "Meeting",
        back_populates="summary"
    )


class Task(Base):

    __tablename__ = "tasks"

    id = Column(
        String(36),
        primary_key=True,
        default=lambda: str(uuid.uuid4())
    )

    meeting_id = Column(
        String(36),
        ForeignKey(
            "meetings.id",
            ondelete="CASCADE"
        ),
        index=True
    )

    description = Column(
        Text
    )

    assigned_to = Column(
        String(255)
    )

    priority = Column(
        String(20),
        default="medium"
    )

    status = Column(
        String(20),
        default="pending"
    )

    deadline = Column(
        Text
    )

    created_at = Column(
        DateTime,
        default=datetime.utcnow
    )

    meeting = relationship(
        "Meeting",
        back_populates="tasks"
    )


# Create database tables
Base.metadata.create_all(
    bind=engine
)


# =============================================================================
# Database Dependency
# =============================================================================

def get_db():

    db = SessionLocal()

    try:
        yield db

    finally:
        db.close()


# =============================================================================
# Authentication
# =============================================================================

bearer = HTTPBearer()


def _password_bytes(password: str) -> bytes:
    """
    bcrypt supports a maximum of 72 bytes.

    We truncate the UTF-8 encoded password rather than
    truncating Python characters because bcrypt works on bytes.
    """

    return password.encode(
        "utf-8"
    )[:72]


def hash_password(password: str) -> str:
    """
    Hash password using bcrypt directly.

    This avoids the Passlib/bcrypt compatibility problem
    that caused the Render 500 error.
    """

    password_bytes = _password_bytes(
        password
    )

    hashed = bcrypt.hashpw(
        password_bytes,
        bcrypt.gensalt()
    )

    return hashed.decode(
        "utf-8"
    )


def verify_password(
    password: str,
    hashed_password: str
) -> bool:

    try:

        return bcrypt.checkpw(
            _password_bytes(password),
            hashed_password.encode("utf-8")
        )

    except Exception:

        return False


def create_token(data: dict):

    exp = (
        datetime.utcnow()
        + timedelta(
            minutes=ACCESS_EXPIRE
        )
    )

    return jwt.encode(
        {
            **data,
            "exp": exp
        },
        SECRET_KEY,
        algorithm=ALGORITHM
    )


def get_user(
    creds: HTTPAuthorizationCredentials = Depends(
        bearer
    ),
    db: Session = Depends(get_db)
):

    try:

        payload = jwt.decode(
            creds.credentials,
            SECRET_KEY,
            algorithms=[ALGORITHM]
        )

        uid = payload.get(
            "sub"
        )

        if not uid:

            raise HTTPException(
                status_code=401,
                detail="Invalid token"
            )

        user = (
            db.query(User)
            .filter(
                User.id == uid
            )
            .first()
        )

        if not user:

            raise HTTPException(
                status_code=401,
                detail="User not found"
            )

        return user

    except JWTError:

        raise HTTPException(
            status_code=401,
            detail="Invalid token"
        )


# =============================================================================
# AI Helpers
# =============================================================================

def _call_groq(
    system: str,
    user_msg: str,
    temperature: float = 0.2
) -> str:

    if not GROQ_API_KEY:

        raise RuntimeError(
            "GROQ_API_KEY is not configured"
        )

    resp = groq_client.chat.completions.create(
        model="llama-3.3-70b-versatile",
        messages=[
            {
                "role": "system",
                "content": system
            },
            {
                "role": "user",
                "content": user_msg
            }
        ],
        temperature=temperature,
    )

    return (
        resp.choices[0]
        .message.content
        .strip()
    )


def _extract_json_array(
    text: str
) -> list:

    if not text:
        return []

    s = text.find("[")
    e = text.rfind("]") + 1

    if s == -1 or e <= s:
        return []

    try:

        return json.loads(
            text[s:e]
        )

    except json.JSONDecodeError:

        return []


def _extract_json_obj(
    text: str
) -> dict:

    if not text:
        return {}

    s = text.find("{")
    e = text.rfind("}") + 1

    if s == -1 or e <= s:
        return {}

    try:

        return json.loads(
            text[s:e]
        )

    except json.JSONDecodeError:

        return {}


# =============================================================================
# Audio Processing
# =============================================================================

def extract_audio(
    video_path: str
) -> str:

    if video_path.lower().endswith(
        (
            ".mp3",
            ".wav",
            ".m4a"
        )
    ):
        return video_path

    audio_path = (
        video_path.rsplit(
            ".",
            1
        )[0]
        + ".mp3"
    )

    if os.path.exists(
        audio_path
    ):
        return audio_path

    try:

        subprocess.run(
            [
                "ffmpeg",
                "-i",
                video_path,
                "-vn",
                "-acodec",
                "libmp3lame",
                "-q:a",
                "3",
                audio_path,
                "-y"
            ],
            check=True,
            capture_output=True
        )

        return audio_path

    except Exception:

        traceback.print_exc()

        return video_path


# =============================================================================
# Full Auto Processing Pipeline
# =============================================================================

def run_full_pipeline(
    meeting_id: str
):

    db = SessionLocal()

    try:

        meeting = (
            db.query(Meeting)
            .filter(
                Meeting.id == meeting_id
            )
            .first()
        )

        if not meeting:
            return

        # =====================================================================
        # STEP 1: Transcription
        # =====================================================================

        meeting.status = "processing"
        db.commit()

        audio = extract_audio(
            meeting.audio_url
        )

        if not os.path.exists(audio):

            raise FileNotFoundError(
                f"Audio file not found: {audio}"
            )

        with open(
            audio,
            "rb"
        ) as f:

            resp = (
                groq_client
                .audio
                .transcriptions
                .create(
                    model="whisper-large-v3",
                    file=f,
                    response_format="verbose_json"
                )
            )

        segments = []

        for i, s in enumerate(
            resp.segments or []
        ):

            seg = (
                s
                if isinstance(s, dict)
                else {
                    "start": s.start,
                    "end": s.end,
                    "text": s.text
                }
            )

            segments.append(
                {
                    **seg,
                    "speaker": f"Speaker {(i % 2) + 1}"
                }
            )

        full_text = "\n".join(
            f"{s['speaker']}: "
            f"{s['text'].strip()}"
            for s in segments
        )

        duration = (
            int(
                segments[-1]["end"]
            )
            if segments
            else 0
        )

        existing_t = (
            db.query(Transcript)
            .filter(
                Transcript.meeting_id
                == meeting_id
            )
            .first()
        )

        language = getattr(
            resp,
            "language",
            "en"
        )

        if existing_t:

            existing_t.full_text = full_text
            existing_t.language = language
            existing_t.speaker_segments = segments

        else:

            db.add(
                Transcript(
                    meeting_id=meeting_id,
                    full_text=full_text,
                    language=language,
                    speaker_segments=segments
                )
            )

        meeting.duration = duration
        meeting.status = "transcribed"

        db.commit()

        print(
            f"[OK] Transcribed "
            f"{meeting_id[:8]}"
        )

        # =====================================================================
        # STEP 2: Summary
        # =====================================================================

        try:

            raw = _call_groq(
                (
                    "Analyze the meeting transcript. "
                    "Return ONLY a JSON object with keys: "
                    '"summary" (string, 3-5 sentences), '
                    '"key_points" (string[]), '
                    '"decisions" (string[]), '
                    '"risks" (string[]), '
                    '"next_steps" (string[]).'
                ),

                f"Transcript:\n{full_text[:6000]}",
                0.3
            )

            sdata = _extract_json_obj(
                raw
            )

            existing_s = (
                db.query(Summary)
                .filter(
                    Summary.meeting_id
                    == meeting_id
                )
                .first()
            )

            if existing_s:

                existing_s.summary = sdata.get(
                    "summary",
                    ""
                )

                existing_s.key_points = sdata.get(
                    "key_points",
                    []
                )

                existing_s.decisions = sdata.get(
                    "decisions",
                    []
                )

                existing_s.risks = sdata.get(
                    "risks",
                    []
                )

                existing_s.next_steps = sdata.get(
                    "next_steps",
                    []
                )

            else:

                db.add(
                    Summary(
                        meeting_id=meeting_id,
                        summary=sdata.get(
                            "summary",
                            ""
                        ),
                        key_points=sdata.get(
                            "key_points",
                            []
                        ),
                        decisions=sdata.get(
                            "decisions",
                            []
                        ),
                        risks=sdata.get(
                            "risks",
                            []
                        ),
                        next_steps=sdata.get(
                            "next_steps",
                            []
                        )
                    )
                )

            db.commit()

            print(
                f"[OK] Summary done "
                f"{meeting_id[:8]}"
            )

        except Exception as e:

            print(
                f"[WARNING] Summary skipped: {e}"
            )

        # =====================================================================
        # STEP 3: Extract Tasks
        # =====================================================================

        try:

            raw_tasks = _call_groq(
                (
                    "Extract all action items from "
                    "the transcript. Return ONLY a "
                    "JSON array: "
                    '[{"task":"description",'
                    '"person":"name or Unknown",'
                    '"priority":"high|medium|low",'
                    '"deadline":"YYYY-MM-DD or null"}].'
                ),

                (
                    f"Today: "
                    f"{date.today().isoformat()}\n\n"
                    f"Transcript:\n"
                    f"{full_text[:4000]}"
                ),

                0.1
            )

            items = _extract_json_array(
                raw_tasks
            )

            db.query(Task).filter(
                Task.meeting_id
                == meeting_id
            ).delete()

            for item in items:

                if not isinstance(
                    item,
                    dict
                ):
                    continue

                db.add(
                    Task(
                        meeting_id=meeting_id,
                        description=item.get(
                            "task",
                            ""
                        ),
                        assigned_to=item.get(
                            "person",
                            "Unknown"
                        ),
                        priority=item.get(
                            "priority",
                            "medium"
                        ),
                        status="pending",
                        deadline=item.get(
                            "deadline"
                        )
                    )
                )

            db.commit()

            print(
                f"[OK] Tasks extracted "
                f"({len(items)}) "
                f"{meeting_id[:8]}"
            )

        except Exception as e:

            print(
                f"[WARNING] "
                f"Task extraction skipped: {e}"
            )

        # =====================================================================
        # DONE
        # =====================================================================

        meeting.status = "done"

        db.commit()

        print(
            f"[OK] Meeting "
            f"{meeting_id[:8]} -> done"
        )

    except Exception as e:

        print(
            f"[ERROR] Pipeline failed "
            f"{meeting_id[:8]}: {e}"
        )

        traceback.print_exc()

        try:

            m = (
                db.query(Meeting)
                .filter(
                    Meeting.id
                    == meeting_id
                )
                .first()
            )

            if m:

                m.status = "failed"
                db.commit()

        except Exception:

            pass

    finally:

        db.close()


# =============================================================================
# FastAPI Application
# =============================================================================

app = FastAPI(
    title="MeetGenius AI",
    version="3.0.0"
)


# =============================================================================
# CORS
# =============================================================================

app.add_middleware(
    CORSMiddleware,

    allow_origins=ALLOWED_ORIGINS,

    allow_credentials=True,

    allow_methods=[
        "*"
    ],

    allow_headers=[
        "*"
    ],
)


# =============================================================================
# Pydantic Schemas
# =============================================================================

class RegisterReq(BaseModel):

    name: str
    email: str
    password: str


class LoginReq(BaseModel):

    email: str
    password: str


class TaskUpdate(BaseModel):

    status: Optional[str] = None
    priority: Optional[str] = None


class SearchReq(BaseModel):

    question: str


# =============================================================================
# Authentication Routes
# =============================================================================

@app.post(
    "/auth/register",
    status_code=201
)
def register(
    body: RegisterReq,
    db: Session = Depends(get_db)
):

    email = body.email.strip().lower()
    name = body.name.strip()

    if not name:

        raise HTTPException(
            status_code=400,
            detail="Name cannot be empty"
        )

    if not email:

        raise HTTPException(
            status_code=400,
            detail="Email cannot be empty"
        )

    if not body.password:

        raise HTTPException(
            status_code=400,
            detail="Password cannot be empty"
        )

    if len(
        body.password.encode("utf-8")
    ) > 72:

        raise HTTPException(
            status_code=400,
            detail=(
                "Password is too long. "
                "Please use a password of "
                "72 bytes or fewer."
            )
        )

    existing_user = (
        db.query(User)
        .filter(
            User.email == email
        )
        .first()
    )

    if existing_user:

        raise HTTPException(
            status_code=400,
            detail="Email already registered"
        )

    try:

        password_hash = hash_password(
            body.password
        )

        user = User(
            name=name,
            email=email,
            password_hash=password_hash
        )

        db.add(user)
        db.commit()
        db.refresh(user)

        print(
            f"[OK] New user registered: "
            f"{email}"
        )

        return {
            "id": user.id,
            "name": user.name,
            "email": user.email
        }

    except Exception as e:

        db.rollback()

        print(
            f"[ERROR] Registration failed: {e}"
        )

        traceback.print_exc()

        raise HTTPException(
            status_code=500,
            detail="Registration failed"
        )


@app.post(
    "/auth/login"
)
def login(
    body: LoginReq,
    db: Session = Depends(get_db)
):

    email = body.email.strip().lower()

    user = (
        db.query(User)
        .filter(
            User.email == email
        )
        .first()
    )

    if not user:

        raise HTTPException(
            status_code=401,
            detail="Invalid credentials"
        )

    if not verify_password(
        body.password,
        user.password_hash
    ):

        raise HTTPException(
            status_code=401,
            detail="Invalid credentials"
        )

    token = create_token(
        {
            "sub": user.id
        }
    )

    return {
        "access_token": token,
        "refresh_token": token,
        "token_type": "bearer"
    }


@app.get(
    "/auth/me"
)
def me(
    user: User = Depends(get_user)
):

    return {
        "id": user.id,
        "name": user.name,
        "email": user.email
    }


# =============================================================================
# Meetings
# =============================================================================

ALLOWED_EXT = {
    ".mp3",
    ".wav",
    ".m4a",
    ".mp4"
}


@app.post(
    "/meetings/upload",
    status_code=201
)
async def upload(
    title: str = Form(...),
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    user: User = Depends(get_user)
):

    ext = os.path.splitext(
        file.filename or ""
    )[1].lower()

    if ext not in ALLOWED_EXT:

        raise HTTPException(
            status_code=400,
            detail=(
                "Unsupported format. "
                "Use: mp3, wav, m4a, mp4"
            )
        )

    content = await file.read()

    filepath = os.path.join(
        UPLOAD_DIR,
        f"{uuid.uuid4()}{ext}"
    )

    async with aiofiles.open(
        filepath,
        "wb"
    ) as f:

        await f.write(content)

    meeting = Meeting(
        user_id=user.id,
        title=title,
        audio_url=filepath,
        status="pending"
    )

    db.add(meeting)
    db.commit()
    db.refresh(meeting)

    threading.Thread(
        target=run_full_pipeline,
        args=(meeting.id,),
        daemon=True
    ).start()

    return _meeting_out(
        meeting
    )


@app.get(
    "/meetings"
)
def list_meetings(
    db: Session = Depends(get_db),
    user: User = Depends(get_user)
):

    meetings = (
        db.query(Meeting)
        .filter(
            Meeting.user_id == user.id
        )
        .order_by(
            Meeting.created_at.desc()
        )
        .all()
    )

    return [
        _meeting_out(m)
        for m in meetings
    ]


@app.get(
    "/meetings/{mid}"
)
def get_meeting(
    mid: str,
    db: Session = Depends(get_db),
    user: User = Depends(get_user)
):

    m = (
        db.query(Meeting)
        .filter(
            Meeting.id == mid,
            Meeting.user_id == user.id
        )
        .first()
    )

    if not m:

        raise HTTPException(
            status_code=404,
            detail="Meeting not found"
        )

    return _meeting_out(m)


@app.delete(
    "/meetings/{mid}",
    status_code=204
)
def delete_meeting(
    mid: str,
    db: Session = Depends(get_db),
    user: User = Depends(get_user)
):

    m = (
        db.query(Meeting)
        .filter(
            Meeting.id == mid,
            Meeting.user_id == user.id
        )
        .first()
    )

    if not m:

        raise HTTPException(
            status_code=404,
            detail="Meeting not found"
        )

    paths = [
        m.audio_url,

        (
            m.audio_url.rsplit(
                ".",
                1
            )[0] + ".mp3"
            if m.audio_url
            else None
        )
    ]

    for path in paths:

        if path and os.path.exists(path):

            try:
                os.remove(path)

            except Exception:
                pass

    db.delete(m)
    db.commit()

    return None


def _meeting_out(
    m: Meeting
):

    t = m.transcript
    s = m.summary

    return {
        "id": m.id,
        "title": m.title,
        "status": m.status,
        "duration": m.duration,
        "created_at": str(
            m.created_at
        ),

        "has_transcript": (
            t is not None
        ),

        "has_summary": (
            s is not None
        ),

        "task_count": (
            len(m.tasks)
            if m.tasks
            else 0
        ),

        "transcript": (
            {
                "full_text": t.full_text,
                "language": t.language,
                "speaker_segments":
                    t.speaker_segments or []
            }
            if t
            else None
        ),

        "summary": (
            {
                "summary": s.summary,
                "key_points":
                    s.key_points or [],
                "decisions":
                    s.decisions or [],
                "risks":
                    s.risks or [],
                "next_steps":
                    s.next_steps or []
            }
            if s
            else None
        )
    }


# =============================================================================
# Transcription
# =============================================================================

@app.post(
    "/transcription/{mid}/process",
    status_code=202
)
def transcribe(
    mid: str,
    db: Session = Depends(get_db),
    user: User = Depends(get_user)
):

    m = (
        db.query(Meeting)
        .filter(
            Meeting.id == mid,
            Meeting.user_id == user.id
        )
        .first()
    )

    if not m:

        raise HTTPException(
            status_code=404,
            detail="Meeting not found"
        )

    if not m.audio_url:

        raise HTTPException(
            status_code=400,
            detail="No audio file"
        )

    threading.Thread(
        target=run_full_pipeline,
        args=(mid,),
        daemon=True
    ).start()

    return {
        "message": "Processing started",
        "meeting_id": mid
    }


# =============================================================================
# Summarization
# =============================================================================

@app.post(
    "/summarization/{mid}/generate"
)
def summarize(
    mid: str,
    db: Session = Depends(get_db),
    user: User = Depends(get_user)
):

    m = (
        db.query(Meeting)
        .filter(
            Meeting.id == mid,
            Meeting.user_id == user.id
        )
        .first()
    )

    if not m:

        raise HTTPException(
            status_code=404,
            detail="Meeting not found"
        )

    t = (
        db.query(Transcript)
        .filter(
            Transcript.meeting_id == mid
        )
        .first()
    )

    if not t or not t.full_text:

        raise HTTPException(
            status_code=400,
            detail="No transcript yet"
        )

    try:

        raw = _call_groq(
            (
                "Return ONLY a JSON object: "
                '{"summary":"","key_points":[],'
                '"decisions":[],"risks":[],"next_steps":[]}'
            ),

            f"Transcript:\n{t.full_text[:6000]}",
            0.3
        )

        data = _extract_json_obj(
            raw
        )

        existing = (
            db.query(Summary)
            .filter(
                Summary.meeting_id == mid
            )
            .first()
        )

        if existing:

            existing.summary = data.get(
                "summary",
                ""
            )

            existing.key_points = data.get(
                "key_points",
                []
            )

            existing.decisions = data.get(
                "decisions",
                []
            )

            existing.risks = data.get(
                "risks",
                []
            )

            existing.next_steps = data.get(
                "next_steps",
                []
            )

        else:

            db.add(
                Summary(
                    meeting_id=mid,
                    summary=data.get(
                        "summary",
                        ""
                    ),
                    key_points=data.get(
                        "key_points",
                        []
                    ),
                    decisions=data.get(
                        "decisions",
                        []
                    ),
                    risks=data.get(
                        "risks",
                        []
                    ),
                    next_steps=data.get(
                        "next_steps",
                        []
                    )
                )
            )

        db.commit()

        return {
            "message": "Summary generated"
        }

    except Exception as e:

        db.rollback()

        raise HTTPException(
            status_code=500,
            detail=f"Summarization failed: {e}"
        )


# =============================================================================
# Tasks
# =============================================================================

@app.post(
    "/tasks/extract/{mid}"
)
def extract_tasks_route(
    mid: str,
    db: Session = Depends(get_db),
    user: User = Depends(get_user)
):

    m = (
        db.query(Meeting)
        .filter(
            Meeting.id == mid,
            Meeting.user_id == user.id
        )
        .first()
    )

    if not m:

        raise HTTPException(
            status_code=404,
            detail="Meeting not found"
        )

    t = (
        db.query(Transcript)
        .filter(
            Transcript.meeting_id == mid
        )
        .first()
    )

    if not t or not t.full_text:

        raise HTTPException(
            status_code=400,
            detail=(
                "No transcript yet — "
                "transcribe first"
            )
        )

    try:

        raw = _call_groq(
            (
                "Extract action items. "
                "Return ONLY a JSON array: "
                '[{"task":"description",'
                '"person":"name or Unknown",'
                '"priority":"high|medium|low",'
                '"deadline":"YYYY-MM-DD or null"}].'
            ),

            (
                f"Today: "
                f"{date.today().isoformat()}\n\n"
                f"Transcript:\n"
                f"{t.full_text[:4000]}"
            ),

            0.1
        )

        items = _extract_json_array(
            raw
        )

        db.query(Task).filter(
            Task.meeting_id == mid
        ).delete()

        for item in items:

            if not isinstance(
                item,
                dict
            ):
                continue

            db.add(
                Task(
                    meeting_id=mid,
                    description=item.get(
                        "task",
                        ""
                    ),
                    assigned_to=item.get(
                        "person",
                        "Unknown"
                    ),
                    priority=item.get(
                        "priority",
                        "medium"
                    ),
                    status="pending",
                    deadline=item.get(
                        "deadline"
                    )
                )
            )

        db.commit()

        tasks = (
            db.query(Task)
            .filter(
                Task.meeting_id == mid
            )
            .all()
        )

        return {
            "message":
                f"{len(tasks)} tasks extracted",

            "tasks": [
                _task_out(t)
                for t in tasks
            ]
        }

    except Exception as e:

        db.rollback()

        raise HTTPException(
            status_code=500,
            detail=f"Task extraction failed: {e}"
        )


@app.get(
    "/tasks"
)
def list_tasks(
    status: Optional[str] = None,
    db: Session = Depends(get_db),
    user: User = Depends(get_user)
):

    mids = [
        m.id
        for m in (
            db.query(Meeting)
            .filter(
                Meeting.user_id == user.id
            )
            .all()
        )
    ]

    if not mids:
        return []

    q = (
        db.query(Task)
        .filter(
            Task.meeting_id.in_(mids)
        )
    )

    if status:

        q = q.filter(
            Task.status == status
        )

    tasks = (
        q.order_by(
            Task.created_at.desc()
        )
        .all()
    )

    return [
        _task_out(t)
        for t in tasks
    ]


@app.patch(
    "/tasks/{tid}"
)
def update_task(
    tid: str,
    body: TaskUpdate,
    db: Session = Depends(get_db),
    user: User = Depends(get_user)
):

    # Security fix:
    # Make sure the task belongs to a meeting
    # owned by the current user.

    task = (
        db.query(Task)
        .join(
            Meeting,
            Task.meeting_id == Meeting.id
        )
        .filter(
            Task.id == tid,
            Meeting.user_id == user.id
        )
        .first()
    )

    if not task:

        raise HTTPException(
            status_code=404,
            detail="Task not found"
        )

    if body.status is not None:

        task.status = body.status

    if body.priority is not None:

        task.priority = body.priority

    db.commit()
    db.refresh(task)

    return _task_out(
        task
    )


def _task_out(
    t: Task
):

    return {
        "id": t.id,
        "meeting_id": t.meeting_id,
        "description": t.description,
        "assigned_to": t.assigned_to,
        "priority": t.priority,
        "status": t.status,
        "deadline": t.deadline,
        "created_at": str(
            t.created_at
        )
    }


# =============================================================================
# Search
# =============================================================================

@app.post(
    "/search/query"
)
def search(
    body: SearchReq,
    db: Session = Depends(get_db),
    user: User = Depends(get_user)
):

    if not body.question.strip():

        raise HTTPException(
            status_code=400,
            detail="Question cannot be empty"
        )

    meetings = (
        db.query(Meeting)
        .filter(
            Meeting.user_id == user.id
        )
        .all()
    )

    if not meetings:

        return {
            "answer":
                "No meetings found. "
                "Upload a meeting first.",
            "sources": []
        }

    mids = [
        m.id
        for m in meetings
    ]

    id_to_title = {
        m.id: m.title
        for m in meetings
    }

    transcripts = (
        db.query(Transcript)
        .filter(
            Transcript.meeting_id.in_(mids)
        )
        .all()
    )

    if not transcripts:

        return {
            "answer":
                "No transcripts available yet. "
                "Wait for processing to complete.",
            "sources": []
        }

    context = "\n\n---\n\n".join(
        (
            f"[{id_to_title.get(t.meeting_id, 'Unknown')}]:\n"
            f"{(t.full_text or '')[:2000]}"
        )
        for t in transcripts
        if t.full_text
    )

    sources = list(
        {
            id_to_title.get(
                t.meeting_id,
                "Unknown"
            )
            for t in transcripts
            if t.full_text
        }
    )

    answer = _call_groq(
        (
            "You are a meeting search assistant. "
            "Answer questions using ONLY the "
            "provided meeting transcript excerpts. "
            "Always cite which meeting the answer "
            "comes from. "
            "If not found, say so clearly."
        ),

        (
            f"Meeting transcripts:\n"
            f"{context}\n\n"
            f"Question: {body.question}"
        ),

        0.2
    )

    return {
        "answer": answer,
        "sources": sources
    }


@app.post(
    "/search/index/{mid}",
    status_code=202
)
def index_meeting(
    mid: str,
    db: Session = Depends(get_db),
    user: User = Depends(get_user)
):

    m = (
        db.query(Meeting)
        .filter(
            Meeting.id == mid,
            Meeting.user_id == user.id
        )
        .first()
    )

    if not m:

        raise HTTPException(
            status_code=404,
            detail="Meeting not found"
        )

    t = (
        db.query(Transcript)
        .filter(
            Transcript.meeting_id == mid
        )
        .first()
    )

    return {
        "message":
            "Indexed"
            if t
            else "No transcript to index",

        "meeting_id": mid
    }


# =============================================================================
# Analytics
# =============================================================================

@app.get(
    "/analytics/overview"
)
def analytics(
    db: Session = Depends(get_db),
    user: User = Depends(get_user)
):

    meetings = (
        db.query(Meeting)
        .filter(
            Meeting.user_id == user.id
        )
        .all()
    )

    mids = [
        m.id
        for m in meetings
    ]

    tasks = (
        db.query(Task)
        .filter(
            Task.meeting_id.in_(mids)
        )
        .all()
        if mids
        else []
    )

    done_tasks = sum(
        1
        for t in tasks
        if t.status == "done"
    )

    total_tasks = len(tasks)

    done_meetings = sum(
        1
        for m in meetings
        if m.status == "done"
    )

    total_dur = sum(
        m.duration or 0
        for m in meetings
    )

    task_rate = (
        round(
            done_tasks
            / total_tasks
            * 100
        )
        if total_tasks
        else 0
    )

    meet_rate = (
        round(
            done_meetings
            / len(meetings)
            * 100
        )
        if meetings
        else 0
    )

    start_date = (
        datetime.utcnow()
        - timedelta(days=30)
    )

    daily: dict[str, int] = {}

    for m in meetings:

        if (
            m.created_at
            and m.created_at >= start_date
        ):

            day = str(
                m.created_at.date()
            )

            daily[day] = (
                daily.get(day, 0) + 1
            )

    meetings_per_day = [
        {
            "date": d,
            "count": c
        }
        for d, c in sorted(
            daily.items()
        )
    ]

    week_start = (
        datetime.utcnow()
        - timedelta(days=7)
    )

    return {

        "total_meetings":
            len(meetings),

        "done_meetings":
            done_meetings,

        "transcribed":
            sum(
                1
                for m in meetings
                if m.status in (
                    "transcribed",
                    "done"
                )
            ),

        "total_tasks":
            total_tasks,

        "completed_tasks":
            done_tasks,

        "pending_tasks":
            total_tasks - done_tasks,

        "total_duration_min":
            total_dur // 60,

        "task_completion_rate":
            task_rate,

        "meet_completion_rate":
            meet_rate,

        "meetings_this_week":
            sum(
                1
                for m in meetings
                if (
                    m.created_at
                    and m.created_at >= week_start
                )
            ),

        "meetings_per_day":
            meetings_per_day
    }


# =============================================================================
# Miscellaneous
# =============================================================================

@app.get(
    "/notifications"
)
def notifications(
    user: User = Depends(get_user)
):

    return []


@app.get(
    "/"
)
def root():

    return {
        "status": "ok",
        "version": "3.0.0"
    }


@app.get(
    "/health"
)
def health():

    return {
        "status": "ok"
    }