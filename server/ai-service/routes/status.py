from fastapi import APIRouter, HTTPException, Query
from models.meeting import MeetingModel
from services.processing import get_job_status, wait_for_update

router = APIRouter(prefix="/api/v1/status")


@router.get("/{meeting_id}")
async def get_status(
    meeting_id: str,
    user_id: str = Query(...),
    poll: bool = Query(False),
):
    meeting = await MeetingModel.get_by_id(meeting_id, user_id)
    if not meeting:
        raise HTTPException(404, "Meeting not found")

    if poll and meeting.get("processing_status") not in ("completed", "failed", "cancelled"):
        job = await wait_for_update(meeting_id)
    else:
        job = get_job_status(meeting_id)

    return {
        "success": True,
        "data": {
            "meeting_id": meeting_id,
            "processing_status": meeting.get("processing_status"),
            "transcript_status": meeting.get("transcript_status"),
            "summary_status": meeting.get("summary_status"),
            "stage_timestamps": meeting.get("stage_timestamps", {}),
            "progress": job.get("progress", 0) if job else None,
            "current_stage": job.get("status") if job else None,
        }
    }
