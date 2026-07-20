import os
import subprocess
from groq import Groq
from app.config import settings

client = Groq(api_key=settings.GROQ_API_KEY)


def get_absolute_path(file_path: str) -> str:
    if os.path.isabs(file_path) and os.path.exists(file_path):
        return file_path
    # Try resolving relative to backend directory
    base_dir = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
    candidate = os.path.join(base_dir, file_path.replace("\\", os.sep).replace("/", os.sep))
    if os.path.exists(candidate):
        return candidate
    # Try resolving relative to cwd
    candidate2 = os.path.abspath(file_path)
    if os.path.exists(candidate2):
        return candidate2
    return candidate  # return best guess so error message is meaningful


def extract_audio(video_path: str) -> str:
    """Convert video to mp3 if needed, return audio path."""
    if video_path.lower().endswith((".mp3", ".wav", ".m4a")):
        return video_path
    audio_path = video_path.rsplit(".", 1)[0] + ".mp3"
    try:
        subprocess.run(
            ["ffmpeg", "-i", video_path, "-vn", "-acodec", "libmp3lame", audio_path, "-y"],
            check=True, capture_output=True
        )
    except Exception:
        # ffmpeg not available — return original file and let Whisper handle it
        return video_path
    return audio_path


def transcribe_audio(file_path: str) -> dict:
    """Send audio to OpenAI Whisper API and return transcript with metadata."""
    file_path = get_absolute_path(file_path)

    if not os.path.exists(file_path):
        raise FileNotFoundError(f"Audio file not found: {file_path}")

    audio_file = extract_audio(file_path)

    with open(audio_file, "rb") as f:
        response = client.audio.transcriptions.create(
            model="whisper-large-v3",
            file=f,
            response_format="verbose_json",
        )

    segments = [
        {"start": s["start"], "end": s["end"], "text": s["text"].strip()}
        for s in (response.segments or [])
    ]

    return {
        "text": response.text,
        "language": response.language,
        "duration": segments[-1]["end"] if segments else 0,
        "segments": segments,
    }
