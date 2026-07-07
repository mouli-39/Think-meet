import asyncio
import time
import logging
import subprocess
from pathlib import Path
from fastapi import APIRouter, Request
from engines.whisper_engine import WhisperEngine
from config import TEMP_DIR, WHISPER_MODEL

logger = logging.getLogger("uvicorn.transcribe")

router = APIRouter()

_engine: WhisperEngine | None = None


def init_engine(model_size: str = "base"):
    global _engine
    if _engine is None:
        logger.info(f"Loading Whisper model '{model_size}' (this may take a moment on first run)...")
        _engine = WhisperEngine(model_size=model_size)
        logger.info("Whisper model loaded")
    return _engine


def get_engine():
    if _engine is None:
        raise RuntimeError("Whisper engine not initialized. Call init_engine() first.")
    return _engine


def _probe_audio(filepath: str) -> dict | None:
    """Run ffprobe to verify the audio file is valid. Returns metadata dict or None."""
    try:
        result = subprocess.run(
            ["ffprobe", "-v", "quiet", "-print_format", "json",
             "-show_format", "-show_streams", filepath],
            capture_output=True, text=True, timeout=15,
        )
        if result.returncode != 0:
            logger.warning("ffprobe failed: %s", result.stderr.strip())
            return None
        import json
        return json.loads(result.stdout)
    except Exception as e:
        logger.warning("ffprobe error: %s", e)
        return None


@router.post("/transcribe")
async def transcribe_audio(request: Request):
    temp_file: Path | None = None
    try:
        body = await request.body()
        body_size = len(body)
        logger.info("Transcribe request: body_size=%d content_type=%s",
                     body_size, request.headers.get("content-type", ""))

        if not body:
            return {"success": False, "error": "Empty audio data"}

        ext = ".webm"
        content_type = request.headers.get("content-type", "")
        if "wav" in content_type:
            ext = ".wav"
        elif "ogg" in content_type:
            ext = ".ogg"
        elif "mp3" in content_type:
            ext = ".mp3"
        elif "mp4" in content_type:
            ext = ".mp4"

        TEMP_DIR.mkdir(parents=True, exist_ok=True)

        timestamp = int(time.time() * 1000)
        temp_file = TEMP_DIR / f"live_{timestamp}{ext}"
        temp_file.write_bytes(body)

        # Validate: file exists and non-empty
        if not temp_file.exists():
            return {"success": False, "error": "Temp file was not written"}
        file_size = temp_file.stat().st_size
        if file_size == 0:
            return {"success": False, "error": "Temp file is empty"}

        logger.info("Written temp_file=%s size=%d", temp_file.name, file_size)

        # Probe with ffprobe to verify it's a valid audio container
        probe = _probe_audio(str(temp_file))
        if probe is None:
            return {"success": False, "error": "FFprobe could not decode the audio file (invalid or corrupted WebM)"}

        streams = probe.get("streams", [])
        audio_streams = [s for s in streams if s.get("codec_type") == "audio"]
        fmt = probe.get("format", {})
        logger.info("ffprobe: format=%s duration=%s streams=%d audio_streams=%d",
                     fmt.get("format_name"), fmt.get("duration"),
                     len(streams), len(audio_streams))

        if not audio_streams:
            return {"success": False, "error": "No audio stream found in the recording"}

        engine = get_engine()
        loop = asyncio.get_event_loop()
        result = await loop.run_in_executor(None, engine.transcribe_file, str(temp_file))

        text = result.get("text", "")
        logger.info("Transcription result: text_len=%d language=%s", len(text), result.get("language", "en"))

        return {
            "success": True,
            "data": {
                "text": text,
                "segments": result.get("segments", []),
                "language": result.get("language", "en"),
            },
        }
    except Exception as e:
        logger.exception("Transcription failed")
        return {"success": False, "error": str(e)}
    finally:
        if temp_file and temp_file.exists():
            try:
                temp_file.unlink()
            except Exception:
                pass
