from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import List
from app.database import get_db
from app.auth.utils import get_current_user
from app.auth.models import User
from app.meetings.models import Meeting, Transcript
from groq import Groq
from app.config import settings

client = Groq(api_key=settings.GROQ_API_KEY)
router = APIRouter(prefix="/search", tags=["search"])


class QueryRequest(BaseModel):
    question: str


class QueryResponse(BaseModel):
    answer: str
    sources: List[str]


@router.post("/index/{meeting_id}", status_code=202)
def index(
    meeting_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    meeting = db.query(Meeting).filter(Meeting.id == meeting_id, Meeting.user_id == current_user.id).first()
    if not meeting:
        raise HTTPException(status_code=404, detail="Meeting not found")
    return {"message": "Indexed successfully"}


@router.post("/query", response_model=QueryResponse)
def query(
    payload: QueryRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    if not payload.question.strip():
        raise HTTPException(status_code=400, detail="Question cannot be empty")

    # Get all transcripts for this user
    meetings = db.query(Meeting).filter(Meeting.user_id == current_user.id).all()
    if not meetings:
        return QueryResponse(answer="You have no meetings yet. Upload and transcribe a meeting first.", sources=[])

    meeting_ids = [m.id for m in meetings]
    transcripts = db.query(Transcript).filter(Transcript.meeting_id.in_(meeting_ids)).all()

    if not transcripts:
        return QueryResponse(answer="No transcripts found. Please transcribe your meetings first.", sources=[])

    # Build context from all transcripts
    meeting_map = {m.id: m.title for m in meetings}
    context_parts = []
    sources = []
    for t in transcripts:
        if t.full_text:
            title = meeting_map.get(t.meeting_id, "Unknown Meeting")
            context_parts.append(f"[{title}]:\n{t.full_text[:3000]}")
            if title not in sources:
                sources.append(title)

    if not context_parts:
        return QueryResponse(answer="No transcript content found. Please transcribe your meetings first.", sources=[])

    context = "\n\n---\n\n".join(context_parts)

    response = client.chat.completions.create(
        model="llama-3.3-70b-versatile",
        messages=[
            {"role": "system", "content": "You are a meeting assistant. Answer the user's question using ONLY the meeting transcripts provided. If the answer is not in the transcripts, say so. Always mention which meeting the information came from."},
            {"role": "user", "content": f"Meeting transcripts:\n\n{context}\n\nQuestion: {payload.question}"},
        ],
        temperature=0.2,
    )

    return QueryResponse(
        answer=response.choices[0].message.content,
        sources=sources,
    )
