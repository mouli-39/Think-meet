from datetime import datetime, timezone
from database import get_pool, _row_to_dict, _rows_to_dicts


class NotificationModel:

    @staticmethod
    async def create(data: dict):
        pool = get_pool()
        async with pool.acquire() as conn:
            row = await conn.fetchrow(
                """INSERT INTO notifications
                   (meeting_id, user_id, type, title, body, read, created_at)
                   VALUES ($1,$2,$3,$4,$5,$6,$7)
                   RETURNING *""",
                data.get("meeting_id"),
                data.get("user_id"),
                data.get("type", "info"),
                data.get("title", ""),
                data.get("message", ""),
                False,
                datetime.now(timezone.utc),
            )
        rec = _row_to_dict(row)
        return rec["id"] if rec else None

    @staticmethod
    async def list_by_user(user_id: str, limit=50):
        pool = get_pool()
        async with pool.acquire() as conn:
            rows = await conn.fetch(
                "SELECT * FROM notifications WHERE user_id = $1 ORDER BY created_at DESC LIMIT $2",
                user_id, limit,
            )
        return _rows_to_dicts(rows)

    @staticmethod
    async def mark_read(notification_id: str):
        pool = get_pool()
        async with pool.acquire() as conn:
            await conn.execute(
                "UPDATE notifications SET read = true WHERE id = $1",
                notification_id,
            )
