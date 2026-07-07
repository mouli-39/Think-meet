from datetime import datetime, timezone
from database import get_pool, _row_to_dict


class AnalyticsModel:

    @staticmethod
    async def create(meeting_id: str, data: dict):
        pool = get_pool()
        async with pool.acquire() as conn:
            row = await conn.fetchrow(
                """INSERT INTO analytics
                   (meeting_id, processing_duration, recording_duration,
                    transcript_length, summary_length, speaker_count,
                    average_confidence, upload_date, completion_date)
                   VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
                   RETURNING *""",
                meeting_id,
                data.get("processing_duration", 0.0),
                data.get("recording_duration", 0.0),
                data.get("transcript_length", 0),
                data.get("summary_length", 0),
                data.get("speaker_count", 0),
                data.get("average_confidence", 0.0),
                datetime.now(timezone.utc),
                data.get("completion_date"),
            )
        return _row_to_dict(row)

    @staticmethod
    async def get_by_meeting(meeting_id: str):
        pool = get_pool()
        async with pool.acquire() as conn:
            row = await conn.fetchrow(
                "SELECT * FROM analytics WHERE meeting_id = $1",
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
            sets.append(f"{k} = ${idx}")
            values.append(v)
            idx += 1
        values.append(meeting_id)
        async with pool.acquire() as conn:
            await conn.execute(
                f"UPDATE analytics SET {', '.join(sets)} WHERE meeting_id = ${idx}",
                *values,
            )
