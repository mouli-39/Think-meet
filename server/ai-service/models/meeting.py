import json
from datetime import datetime, timezone
from database import get_pool, _row_to_dict, _rows_to_dicts

PROCESSING_STATUSES = [
    "uploaded", "queued", "transcribing", "speaker_identification",
    "generating_summary", "generating_report", "completed", "failed", "cancelled",
]


def _json_default(obj):
    if isinstance(obj, datetime):
        return obj.isoformat()
    raise TypeError(f"Type {type(obj)} not serializable")


class MeetingModel:

    @staticmethod
    async def create(data: dict) -> str:
        pool = get_pool()
        uid = data.get("user_id")
        if uid and uid.lower() in ("anonymous", "null", "none", ""):
            uid = None
        async with pool.acquire() as conn:
            await conn.execute(
                """INSERT INTO ai_meetings
                   (meeting_id, user_id, title, original_filename, stored_filename,
                    local_file_path, file_extension, file_size, duration, language,
                    meeting_type, processing_status, summary_status, transcript_status,
                    email_status, retention_policy, stage_timestamps, created_at, updated_at)
                   VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19)""",
                data["meeting_id"],
                uid,
                data.get("title", "Untitled"),
                data["original_filename"],
                data["stored_filename"],
                data["local_file_path"],
                data["file_extension"],
                data.get("file_size", 0),
                data.get("duration"),
                data.get("language", ""),
                data.get("meeting_type", "general"),
                "uploaded",
                "pending",
                "pending",
                "pending",
                data.get("retention_policy", "keep"),
                '{}',
                datetime.now(timezone.utc),
                datetime.now(timezone.utc),
            )
        return data["meeting_id"]

    @staticmethod
    async def get_by_id(meeting_id: str, user_id: str = None):
        pool = get_pool()
        async with pool.acquire() as conn:
            if user_id and user_id.lower() not in ("anonymous", "none", ""):
                row = await conn.fetchrow(
                    "SELECT * FROM ai_meetings WHERE meeting_id = $1 AND user_id = $2",
                    meeting_id, user_id,
                )
            else:
                row = await conn.fetchrow(
                    "SELECT * FROM ai_meetings WHERE meeting_id = $1",
                    meeting_id,
                )
        return _row_to_dict(row)

    @staticmethod
    async def update(meeting_id: str, updates: dict):
        pool = get_pool()
        sets = []
        values = []
        idx = 1

        stage_ts = updates.pop("stage_timestamps", None)
        if stage_ts:
            existing = await MeetingModel.get_by_id(meeting_id)
            current_ts = {}
            if existing and existing.get("stage_timestamps"):
                raw = existing["stage_timestamps"]
                if isinstance(raw, str):
                    current_ts = json.loads(raw)
                elif isinstance(raw, dict):
                    current_ts = raw
            for k, v in stage_ts.items():
                if isinstance(v, datetime):
                    current_ts[k] = v.isoformat()
                else:
                    current_ts[k] = v
            sets.append(f"stage_timestamps = ${idx}::jsonb")
            values.append(json.dumps(current_ts, default=_json_default))
            idx += 1

        for k, v in updates.items():
            sets.append(f"{k} = ${idx}")
            values.append(v)
            idx += 1

        sets.append(f"updated_at = ${idx}")
        values.append(datetime.now(timezone.utc))
        idx += 1

        values.append(meeting_id)
        async with pool.acquire() as conn:
            await conn.execute(
                f"UPDATE ai_meetings SET {', '.join(sets)} WHERE meeting_id = ${idx}",
                *values,
            )

    @staticmethod
    async def list_by_user(user_id: str, skip=0, limit=20, search=None):
        pool = get_pool()
        is_anon = user_id.lower() in ("anonymous", "none", "") if user_id else True
        async with pool.acquire() as conn:
            if is_anon:
                if search:
                    rows = await conn.fetch(
                        """SELECT * FROM ai_meetings
                           WHERE user_id IS NULL AND title ILIKE $1
                           ORDER BY created_at DESC LIMIT $2 OFFSET $3""",
                        f"%{search}%", limit, skip,
                    )
                    total_row = await conn.fetchval(
                        "SELECT COUNT(*) FROM ai_meetings WHERE user_id IS NULL AND title ILIKE $1",
                        f"%{search}%",
                    )
                else:
                    rows = await conn.fetch(
                        """SELECT * FROM ai_meetings
                           WHERE user_id IS NULL
                           ORDER BY created_at DESC LIMIT $1 OFFSET $2""",
                        limit, skip,
                    )
                    total_row = await conn.fetchval(
                        "SELECT COUNT(*) FROM ai_meetings WHERE user_id IS NULL",
                    )
            else:
                if search:
                    rows = await conn.fetch(
                        """SELECT * FROM ai_meetings
                           WHERE user_id = $1 AND title ILIKE $2
                           ORDER BY created_at DESC LIMIT $3 OFFSET $4""",
                        user_id, f"%{search}%", limit, skip,
                    )
                    total_row = await conn.fetchval(
                        "SELECT COUNT(*) FROM ai_meetings WHERE user_id = $1 AND title ILIKE $2",
                        user_id, f"%{search}%",
                    )
                else:
                    rows = await conn.fetch(
                        """SELECT * FROM ai_meetings
                           WHERE user_id = $1
                           ORDER BY created_at DESC LIMIT $2 OFFSET $3""",
                        user_id, limit, skip,
                    )
                    total_row = await conn.fetchval(
                        "SELECT COUNT(*) FROM ai_meetings WHERE user_id = $1",
                        user_id,
                    )
        return _rows_to_dicts(rows), total_row or 0

    @staticmethod
    async def delete(meeting_id: str, user_id: str = None):
        pool = get_pool()
        is_anon = user_id and user_id.lower() in ("anonymous", "none", "")
        async with pool.acquire() as conn:
            if user_id and not is_anon:
                result = await conn.execute(
                    "DELETE FROM ai_meetings WHERE meeting_id = $1 AND user_id = $2",
                    meeting_id, user_id,
                )
            else:
                result = await conn.execute(
                    "DELETE FROM ai_meetings WHERE meeting_id = $1",
                    meeting_id,
                )
        return "DELETE 1" in result
