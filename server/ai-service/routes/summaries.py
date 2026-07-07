from fastapi import APIRouter, HTTPException, Query
from models.summary import SummaryModel
from models.meeting import MeetingModel

router = APIRouter(prefix="/api/v1/summaries")


@router.get("/{meeting_id}")
async def get_summary(meeting_id: str, user_id: str = Query(...)):
    meeting = await MeetingModel.get_by_id(meeting_id, user_id)
    if not meeting:
        raise HTTPException(404, "Meeting not found")
    summary = await SummaryModel.get_by_meeting(meeting_id)
    if not summary:
        raise HTTPException(404, "Summary not found")
    return {"success": True, "data": summary}
