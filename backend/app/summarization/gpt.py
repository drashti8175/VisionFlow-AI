import json
import tiktoken
from groq import Groq
from app.config import settings

client = Groq(api_key=settings.GROQ_API_KEY)
ENCODING = tiktoken.get_encoding("cl100k_base")
MAX_TOKENS = 12000

SYSTEM_PROMPT = """You are an expert meeting analyst.
Given a meeting transcript, return a JSON object with exactly these keys:
- summary: string (3-5 sentences overview)
- key_points: string[] (main discussion points)
- decisions: string[] (decisions made during the meeting)
- risks: string[] (identified risks or concerns)
- next_steps: string[] (action items and follow-ups)

Return only valid JSON. No markdown. No explanation."""


def _chunk_transcript(text: str) -> list[str]:
    tokens = ENCODING.encode(text)
    chunks = []
    for i in range(0, len(tokens), MAX_TOKENS):
        chunk_tokens = tokens[i : i + MAX_TOKENS]
        chunks.append(ENCODING.decode(chunk_tokens))
    return chunks


def _summarize_chunk(chunk: str) -> dict:
    response = client.chat.completions.create(
        model="llama-3.3-70b-versatile",
        messages=[
            {"role": "system", "content": SYSTEM_PROMPT},
            {"role": "user", "content": f"Transcript:\n{chunk}"},
        ],
        temperature=0.3,
        response_format={"type": "json_object"},
    )
    return json.loads(response.choices[0].message.content)


def generate_summary(transcript: str) -> dict:
    """Generate structured summary, handling long transcripts via chunking."""
    chunks = _chunk_transcript(transcript)

    if len(chunks) == 1:
        return _summarize_chunk(chunks[0])

    # Map: summarize each chunk
    partial_summaries = [_summarize_chunk(c) for c in chunks]

    # Reduce: merge all partial summaries
    combined = "\n\n".join(
        f"Part {i+1} Summary: {s.get('summary', '')}" for i, s in enumerate(partial_summaries)
    )
    merged = _summarize_chunk(combined)

    # Merge arrays from all partials
    for key in ("key_points", "decisions", "risks", "next_steps"):
        all_items = []
        for s in partial_summaries:
            all_items.extend(s.get(key, []))
        merged[key] = list(dict.fromkeys(all_items))  # deduplicate, preserve order

    return merged
