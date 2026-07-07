import os
import uuid
import asyncio
from fastapi import APIRouter, UploadFile, File, Form, HTTPException, Depends
from models.meeting import MeetingModel
from services.storage import save_upload_stream, save_upload_bytes, save_metadata
from services.processing import enqueue_meeting
from utils.file_validator import validate_file_stream, validate_extension, sanitize_path_component

router = APIRouter(prefix="/api/v1")


@router.post("/upload")
async def upload_meeting(
    file: UploadFile = File(...),
    title: str = Form(""),
    meeting_type: str = Form("general"),
    language: str = Form(""),
    retention_policy: str = Form("keep"),
    user_id: str = Form("anonymous"),
):
    valid, msg = await validate_file_stream(file)
    if not valid:
        raise HTTPException(400, msg)

    meeting_id = f"meeting_{uuid.uuid4().hex[:12]}"
    ext = os.path.splitext(file.filename)[1].lower()
    stored_name = f"recording{ext}"

    filepath = await save_upload_stream(meeting_id, stored_name, file)
    file_size = filepath.stat().st_size

    await MeetingModel.create({
        "meeting_id": meeting_id,
        "user_id": user_id,
        "title": title or file.filename,
        "original_filename": file.filename,
        "stored_filename": stored_name,
        "local_file_path": str(filepath),
        "file_extension": ext,
        "file_size": file_size,
        "language": language,
        "meeting_type": meeting_type,
        "retention_policy": retention_policy,
    })

    await save_metadata(meeting_id, {
        "meeting_id": meeting_id,
        "original_filename": file.filename,
        "stored_filename": stored_name,
        "file_extension": ext,
        "file_size": file_size,
        "meeting_type": meeting_type,
        "retention_policy": retention_policy,
    })

    await enqueue_meeting(meeting_id)

    return {
        "success": True,
        "data": {
            "meeting_id": meeting_id,
            "filename": file.filename,
            "size": file_size,
            "status": "queued",
        }
    }


@router.post("/upload/chunk")
async def upload_meeting_chunked(
    file: UploadFile = File(...),
    title: str = Form(""),
    meeting_type: str = Form("general"),
    language: str = Form(""),
    retention_policy: str = Form("keep"),
    user_id: str = Form("anonymous"),
    total_chunks: int = Form(1),
    chunk_index: int = Form(0),
    meeting_id: str = Form(""),
):
    if total_chunks == 1:
        return await upload_meeting(file, title, meeting_type, language, retention_policy, user_id)

    if not meeting_id:
        meeting_id = f"meeting_{uuid.uuid4().hex[:12]}"

    tmp_dir = __import__("config").TEMP_DIR
    tmp_dir.mkdir(parents=True, exist_ok=True)
    chunk_path = tmp_dir / f"{meeting_id}_chunk_{chunk_index}"

    async with __import__("aiofiles").open(chunk_path, "wb") as f:
        while True:
            chunk = await file.read(8 * 1024 ** 2)
            if not chunk:
                break
            await f.write(chunk)

    if chunk_index < total_chunks - 1:
        return {
            "success": True,
            "data": {
                "meeting_id": meeting_id,
                "chunk_index": chunk_index,
                "total_chunks": total_chunks,
                "status": "chunk_received",
            }
        }

    ext = os.path.splitext(file.filename)[1].lower()
    stored_name = f"recording{ext}"
    meeting_dir = __import__("services.storage").ensure_meeting_dir(meeting_id)
    final_path = meeting_dir / stored_name

    async with __import__("aiofiles").open(final_path, "wb") as out_f:
        for i in range(total_chunks):
            cp = tmp_dir / f"{meeting_id}_chunk_{i}"
            if cp.exists():
                async with __import__("aiofiles").open(cp, "rb") as in_f:
                    while True:
                        data = await in_f.read(8 * 1024 ** 2)
                        if not data:
                            break
                        await out_f.write(data)
                cp.unlink()

    file_size = final_path.stat().st_size

    valid, msg = validate_extension(file.filename)
    if not valid:
        raise HTTPException(400, msg)

    await MeetingModel.create({
        "meeting_id": meeting_id,
        "user_id": user_id,
        "title": title or file.filename,
        "original_filename": file.filename,
        "stored_filename": stored_name,
        "local_file_path": str(final_path),
        "file_extension": ext,
        "file_size": file_size,
        "language": language,
        "meeting_type": meeting_type,
        "retention_policy": retention_policy,
    })

    await save_metadata(meeting_id, {
        "meeting_id": meeting_id,
        "original_filename": file.filename,
        "stored_filename": stored_name,
        "file_extension": ext,
        "file_size": file_size,
        "meeting_type": meeting_type,
        "retention_policy": retention_policy,
    })

    await enqueue_meeting(meeting_id)

    return {
        "success": True,
        "data": {
            "meeting_id": meeting_id,
            "filename": file.filename,
            "size": file_size,
            "total_chunks": total_chunks,
            "status": "queued",
        }
    }
