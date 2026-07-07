from fastapi import APIRouter, HTTPException, Query
from models.transcript import TranscriptModel
from models.meeting import MeetingModel

router = APIRouter(prefix="/api/v1/transcripts")


@router.get("/{meeting_id}")
async def get_transcript(meeting_id: str, user_id: str = Query(...)):
    meeting = await MeetingModel.get_by_id(meeting_id, user_id)
    if not meeting:
        raise HTTPException(404, "Meeting not found")
    transcript = await TranscriptModel.get_by_meeting(meeting_id)
    if not transcript:
        raise HTTPException(404, "Transcript not found")
    return {"success": True, "data": transcript}
