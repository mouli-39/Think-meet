import json
from fastapi import APIRouter, HTTPException
from models.meeting import MeetingModel
from models.transcript import TranscriptModel
from models.summary import SummaryModel
from config import N8N_WEBHOOK_URL

router = APIRouter(prefix="/api/v1/n8n")


@router.post("/webhook/meeting-complete")
async def n8n_meeting_complete(data: dict):
    meeting_id = data.get("meeting_id")
    if not meeting_id:
        raise HTTPException(400, "meeting_id required")

    meeting = await MeetingModel.get_by_id(meeting_id)
    transcript = await TranscriptModel.get_by_meeting(meeting_id)
    summary = await SummaryModel.get_by_meeting(meeting_id)

    return {
        "success": True,
        "data": {
            "meeting": meeting,
            "transcript": transcript,
            "summary": summary,
        }
    }


@router.get("/webhook-url")
async def get_webhook_url():
    return {
        "success": True,
        "data": {
            "webhook_url": N8N_WEBHOOK_URL or "http://localhost:5678/webhook/thinkmeet",
            "events": ["meeting.completed", "meeting.failed", "transcript.ready", "summary.ready"],
        }
    }
