from fastapi import APIRouter, HTTPException, Query
from database import get_pool
from models.analytics import AnalyticsModel
from models.meeting import MeetingModel


def _user_condition(user_id: str):
    is_anon = user_id.lower() in ("anonymous", "none", "") if user_id else True
    if is_anon:
        return "m.user_id IS NULL", []
    return "m.user_id = $1", [user_id]


router = APIRouter(prefix="/api/v1/analytics")


@router.get("/{meeting_id}")
async def get_analytics(meeting_id: str, user_id: str = Query(...)):
    meeting = await MeetingModel.get_by_id(meeting_id, user_id)
    if not meeting:
        raise HTTPException(404, "Meeting not found")
    analytics = await AnalyticsModel.get_by_meeting(meeting_id)
    if not analytics:
        raise HTTPException(404, "Analytics not found")
    return {"success": True, "data": analytics}


@router.get("")
async def list_analytics(user_id: str = Query(...)):
    cond, params = _user_condition(user_id)
    pool = get_pool()
    async with pool.acquire() as conn:
        rows = await conn.fetch(
            f"""SELECT a.* FROM analytics a
                JOIN ai_meetings m ON m.meeting_id = a.meeting_id
                WHERE {cond}
                ORDER BY m.created_at DESC LIMIT 100""",
            *params,
        )
    items = [dict(r) for r in rows]
    return {"success": True, "data": items}


@router.get("/dashboard/summary")
async def get_dashboard_summary(user_id: str = Query(...)):
    cond, params = _user_condition(user_id)
    pool = get_pool()
    async with pool.acquire() as conn:
        total = await conn.fetchval(
            f"SELECT COUNT(*) FROM ai_meetings m WHERE {cond}", *params,
        )
        completed = await conn.fetchval(
            f"SELECT COUNT(*) FROM ai_meetings m WHERE {cond} AND m.processing_status = 'completed'",
            *params,
        )
        failed = await conn.fetchval(
            f"SELECT COUNT(*) FROM ai_meetings m WHERE {cond} AND m.processing_status = 'failed'",
            *params,
        )
        agg = await conn.fetchrow(
            f"""SELECT
                   AVG(a.processing_duration) as avg_duration,
                   AVG(a.average_confidence) as avg_confidence,
                   SUM(a.speaker_count) as total_speakers
               FROM analytics a
               JOIN ai_meetings m ON m.meeting_id = a.meeting_id
               WHERE {cond} AND m.processing_status = 'completed'""",
            *params,
        )

    return {
        "success": True,
        "data": {
            "total_meetings": total or 0,
            "completed_meetings": completed or 0,
            "failed_meetings": failed or 0,
            "avg_processing_duration": round(float(agg["avg_duration"] or 0), 2) if agg else 0,
            "avg_confidence": round(float(agg["avg_confidence"] or 0), 2) if agg else 0,
            "total_speakers_identified": int(agg["total_speakers"] or 0) if agg else 0,
        },
    }
