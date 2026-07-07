import os
import json
import shutil
import aiofiles
from pathlib import Path
from datetime import datetime, timezone
from fastapi import UploadFile
from config import STORAGE_DIR, CHUNK_SIZE


def get_meeting_dir(meeting_id: str) -> Path:
    safe_id = Path(meeting_id).name
    return STORAGE_DIR / "uploads" / safe_id


def ensure_meeting_dir(meeting_id: str) -> Path:
    path = get_meeting_dir(meeting_id)
    path.mkdir(parents=True, exist_ok=True)
    return path


async def save_upload_stream(meeting_id: str, filename: str, file: UploadFile) -> Path:
    meeting_dir = ensure_meeting_dir(meeting_id)
    filepath = meeting_dir / filename

    async with aiofiles.open(filepath, "wb") as f:
        while True:
            chunk = await file.read(CHUNK_SIZE)
            if not chunk:
                break
            await f.write(chunk)

    return filepath


async def save_upload_bytes(meeting_id: str, filename: str, content: bytes) -> Path:
    meeting_dir = ensure_meeting_dir(meeting_id)
    filepath = meeting_dir / filename
    async with aiofiles.open(filepath, "wb") as f:
        await f.write(content)
    return filepath


def get_file_path(meeting_id: str, filename: str) -> Path:
    return get_meeting_dir(meeting_id) / filename


async def delete_meeting_files(meeting_id: str):
    path = get_meeting_dir(meeting_id)
    if path.exists():
        shutil.rmtree(path)


def list_meeting_files(meeting_id: str) -> list[Path]:
    path = get_meeting_dir(meeting_id)
    if not path.exists():
        return []
    return [f for f in path.iterdir() if f.is_file()]


async def stream_file(filepath: Path, chunk_size=CHUNK_SIZE):
    async with aiofiles.open(filepath, "rb") as f:
        while True:
            chunk = await f.read(chunk_size)
            if not chunk:
                break
            yield chunk


async def save_metadata(meeting_id: str, metadata: dict):
    meeting_dir = get_meeting_dir(meeting_id)
    meeting_dir.mkdir(parents=True, exist_ok=True)
    meta_path = meeting_dir / "metadata.json"
    async with aiofiles.open(meta_path, "w", encoding="utf-8") as f:
        await f.write(json.dumps(metadata, indent=2, default=str))


async def get_file_size(filepath: Path) -> int:
    return filepath.stat().st_size


def sanitize_filename(filename: str) -> str:
    safe = Path(filename).name
    safe = "".join(c for c in safe if c.isalnum() or c in "._- ")
    return safe or "recording"
