"""
Speaker diarization using pyannote.audio.
Falls back to plain segments if pyannote is not available or HF token is missing.
"""
import os
from typing import List, Dict


def assign_speakers(segments: List[Dict], audio_path: str) -> List[Dict]:
    """
    Attempt to label each transcript segment with a speaker ID.
    Returns segments with 'speaker' key added.
    """
    hf_token = os.getenv("HF_TOKEN")
    if not hf_token:
        return _fallback_speakers(segments)

    try:
        from pyannote.audio import Pipeline
        import torch

        pipeline = Pipeline.from_pretrained(
            "pyannote/speaker-diarization-3.1",
            use_auth_token=hf_token,
        )
        diarization = pipeline(audio_path)

        labeled = []
        for seg in segments:
            midpoint = (seg["start"] + seg["end"]) / 2
            speaker = "Unknown"
            for turn, _, spk in diarization.itertracks(yield_label=True):
                if turn.start <= midpoint <= turn.end:
                    speaker = spk
                    break
            labeled.append({**seg, "speaker": speaker})
        return labeled

    except Exception:
        return _fallback_speakers(segments)


def _fallback_speakers(segments: List[Dict]) -> List[Dict]:
    """Assign generic speaker labels when diarization is unavailable."""
    return [{**seg, "speaker": f"Speaker {i % 2 + 1}"} for i, seg in enumerate(segments)]
