import json
from datetime import datetime, timezone
from database import get_pool, _row_to_dict


class TranscriptModel:

    @staticmethod
    async def create(meeting_id: str, data: dict):
        pool = get_pool()
        async with pool.acquire() as conn:
            row = await conn.fetchrow(
                """INSERT INTO transcripts
                   (meeting_id, full_text, segments, speakers, word_count, language, created_at)
                   VALUES ($1,$2,$3::jsonb,$4::jsonb,$5,$6,$7)
                   RETURNING *""",
                meeting_id,
                data.get("full_text", ""),
                json.dumps(data.get("segments", [])),
                json.dumps(data.get("speakers", [])),
                data.get("word_count", 0),
                data.get("language", "en"),
                datetime.now(timezone.utc),
            )
        return _row_to_dict(row)

    @staticmethod
    async def get_by_meeting(meeting_id: str):
        pool = get_pool()
        async with pool.acquire() as conn:
            row = await conn.fetchrow(
                "SELECT * FROM transcripts WHERE meeting_id = $1",
                meeting_id,
            )
        return _row_to_dict(row)

    @staticmethod
    async def update(meeting_id: str, updates: dict):
        pool = get_pool()
        sets = []
        values = []
        idx = 1
        for k, v in updates.items():
            if k in ("segments", "speakers"):
                sets.append(f"{k} = ${idx}::jsonb")
                values.append(json.dumps(v))
            else:
                sets.append(f"{k} = ${idx}")
                values.append(v)
            idx += 1
        values.append(meeting_id)
        async with pool.acquire() as conn:
            await conn.execute(
                f"UPDATE transcripts SET {', '.join(sets)} WHERE meeting_id = ${idx}",
                *values,
            )
