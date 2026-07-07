from fastapi import APIRouter, HTTPException, Query
from database import get_pool
from models.meeting import MeetingModel
from services.storage import delete_meeting_files

router = APIRouter(prefix="/api/v1/meetings")


@router.get("")
async def list_meetings(
    user_id: str = Query(...),
    page: int = Query(1, ge=1),
    limit: int = Query(20, ge=1, le=100),
    search: str = Query(""),
):
    skip = (page - 1) * limit
    items, total = await MeetingModel.list_by_user(user_id, skip, limit, search)
    return {
        "success": True,
        "data": items,
        "total": total,
        "page": page,
        "limit": limit,
    }


@router.get("/{meeting_id}")
async def get_meeting(meeting_id: str, user_id: str = Query(...)):
    meeting = await MeetingModel.get_by_id(meeting_id, user_id)
    if not meeting:
        raise HTTPException(404, "Meeting not found")
    return {"success": True, "data": meeting}


@router.delete("/{meeting_id}")
async def delete_meeting(meeting_id: str, user_id: str = Query(...)):
    meeting = await MeetingModel.get_by_id(meeting_id, user_id)
    if not meeting:
        raise HTTPException(404, "Meeting not found")

    pool = get_pool()
    async with pool.acquire() as conn:
        async with conn.transaction():
            await conn.execute("DELETE FROM transcripts WHERE meeting_id = $1", meeting_id)
            await conn.execute("DELETE FROM summaries WHERE meeting_id = $1", meeting_id)
            await conn.execute("DELETE FROM analytics WHERE meeting_id = $1", meeting_id)
            await conn.execute("DELETE FROM notifications WHERE meeting_id = $1", meeting_id)
            await MeetingModel.delete(meeting_id, user_id)

    await delete_meeting_files(meeting_id)

    return {"success": True, "message": "Meeting deleted"}
