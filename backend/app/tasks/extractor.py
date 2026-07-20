import json
from datetime import date
from groq import Groq
from app.config import settings

client = Groq(api_key=settings.GROQ_API_KEY)

SYSTEM_PROMPT = """You extract action items from meeting transcripts.
Return ONLY a JSON array. No markdown. No explanation.
Format:
[{"person":"name or Unknown","task":"action item","deadline":"YYYY-MM-DD or null","priority":"high|medium|low"}]
Rules:
- Convert relative dates to absolute using today's date.
- If no deadline, use null.
- Priority: high = urgent/critical, medium = normal, low = nice-to-have."""


def extract_tasks(transcript: str) -> list:
    today = date.today().isoformat()
    response = client.chat.completions.create(
        model="llama-3.3-70b-versatile",
        messages=[
            {"role": "system", "content": SYSTEM_PROMPT},
            {"role": "user", "content": f"Today: {today}\n\nTranscript:\n{transcript}"},
        ],
        temperature=0.2,
        response_format={"type": "json_object"},
    )
    content = response.choices[0].message.content
    parsed = json.loads(content)
    if isinstance(parsed, list):
        return parsed
    for v in parsed.values():
        if isinstance(v, list):
            return v
    return []
