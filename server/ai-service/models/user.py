from datetime import datetime, timezone
from database import get_pool, _row_to_dict


class UserModel:

    @staticmethod
    async def create(data: dict):
        pool = get_pool()
        async with pool.acquire() as conn:
            row = await conn.fetchrow(
                """INSERT INTO users (id, name, email, created_at, updated_at)
                   VALUES ($1,$2,$3,$4,$5) RETURNING *""",
                data["user_id"],
                data.get("name", ""),
                data.get("email", ""),
                datetime.now(timezone.utc),
                datetime.now(timezone.utc),
            )
        return _row_to_dict(row)

    @staticmethod
    async def get_by_id(user_id: str):
        pool = get_pool()
        async with pool.acquire() as conn:
            row = await conn.fetchrow(
                "SELECT * FROM users WHERE id = $1",
                user_id,
            )
        return _row_to_dict(row)

    @staticmethod
    async def update(user_id: str, updates: dict):
        pool = get_pool()
        sets = []
        values = []
        idx = 1
        for k, v in updates.items():
            sets.append(f"{k} = ${idx}")
            values.append(v)
            idx += 1
        sets.append(f"updated_at = ${idx}")
        values.append(datetime.now(timezone.utc))
        idx += 1
        values.append(user_id)
        async with pool.acquire() as conn:
            await conn.execute(
                f"UPDATE users SET {', '.join(sets)} WHERE id = ${idx}",
                *values,
            )
