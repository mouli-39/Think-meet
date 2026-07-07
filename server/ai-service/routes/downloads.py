import os
from fastapi import APIRouter, HTTPException, Query
from fastapi.responses import FileResponse, StreamingResponse
from models.meeting import MeetingModel
from services.storage import get_meeting_dir, stream_file, delete_meeting_files

router = APIRouter(prefix="/api/v1/downloads")

FILE_MAP = {
    "recording":        ("stored_filename", "application/octet-stream"),
    "transcript":       ("transcript.json", "application/json"),
    "transcript_txt":   ("transcript.txt", "text/plain"),
    "summary":          ("summary.json", "application/json"),
    "summary_pdf":      ("summary.pdf", "application/pdf"),
    "report":           ("report.docx", "application/vnd.openxmlformats-officedocument.wordprocessingml.document"),
}


@router.get("/{meeting_id}/{file_type}")
async def download_file(
    meeting_id: str,
    file_type: str,
    user_id: str = Query(...),
):
    meeting = await MeetingModel.get_by_id(meeting_id, user_id)
    if not meeting:
        raise HTTPException(404, "Meeting not found")

    aliases = {
        "pdf": "summary_pdf",
        "docx": "report",
        "txt": "transcript_txt",
        "json": "summary",
    }
    resolved_type = aliases.get(file_type, file_type)

    if resolved_type not in FILE_MAP:
        raise HTTPException(400, f"Invalid file type. Choose from: {', '.join(FILE_MAP.keys())}")

    key, media_type = FILE_MAP[resolved_type]
    if key == "stored_filename":
        filename = meeting.get(key)
    else:
        filename = key

    meeting_dir = get_meeting_dir(meeting_id)
    filepath = meeting_dir / filename

    if not filepath.exists():
        raise HTTPException(404, f"File not found: {filename}")

    if file_type == "recording":
        response = StreamingResponse(
            stream_file(filepath),
            media_type=media_type,
            headers={"Content-Disposition": f'attachment; filename="{meeting.get("original_filename", filename)}"'},
        )
    else:
        response = FileResponse(
            str(filepath),
            media_type=media_type,
            filename=filename,
        )

    retention = meeting.get("retention_policy", "keep")
    if retention == "delete_after_download" and file_type == "recording":
        import asyncio
        asyncio.create_task(_delete_recording_after_download(meeting_id, meeting_dir / filename))

    return response


async def _delete_recording_after_download(meeting_id: str, recording_path):
    import asyncio
    await asyncio.sleep(2)
    if recording_path.exists():
        recording_path.unlink(missing_ok=True)
