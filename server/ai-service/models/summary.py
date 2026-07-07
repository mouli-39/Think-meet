import json
from datetime import datetime, timezone
from database import get_pool, _row_to_dict


TYPE_SPECIFIC_FIELDS = [
    "individual_updates", "blockers",
    "architecture_decisions",
    "skills_assessed", "questions_asked",
    "key_concepts", "definitions", "examples",
    "customer_needs", "objections", "deal_stage",
]


class SummaryModel:

    @staticmethod
    async def create(meeting_id: str, data: dict):
        pool = get_pool()
        type_specific = {}
        for field in TYPE_SPECIFIC_FIELDS:
            if field in data:
                type_specific[field] = data[field]

        async with pool.acquire() as conn:
            row = await conn.fetchrow(
                """INSERT INTO summaries
                   (meeting_id, meeting_type, executive_summary, key_discussion_points,
                    action_items, decisions, risks, questions, next_steps,
                    topics, keywords, sentiment, ai_confidence_score,
                    processing_time, word_count, speaker_count, type_specific_data, created_at)
                   VALUES ($1,$2,$3,$4::jsonb,$5::jsonb,$6::jsonb,$7::jsonb,$8::jsonb,
                           $9::jsonb,$10::jsonb,$11::jsonb,$12,$13,$14,$15,$16,$17::jsonb,$18)
                   RETURNING *""",
                meeting_id,
                data.get("meeting_type", "general"),
                data.get("executive_summary", ""),
                json.dumps(data.get("key_discussion_points", [])),
                json.dumps(data.get("action_items", [])),
                json.dumps(data.get("decisions", [])),
                json.dumps(data.get("risks", [])),
                json.dumps(data.get("questions", [])),
                json.dumps(data.get("next_steps", [])),
                json.dumps(data.get("topics", [])),
                json.dumps(data.get("keywords", [])),
                data.get("sentiment", "neutral"),
                data.get("ai_confidence_score", 0.0),
                data.get("processing_time", 0.0),
                data.get("word_count", 0),
                data.get("speaker_count", 0),
                json.dumps(type_specific),
                datetime.now(timezone.utc),
            )
        return _row_to_dict(row)

    @staticmethod
    async def get_by_meeting(meeting_id: str):
        pool = get_pool()
        async with pool.acquire() as conn:
            row = await conn.fetchrow(
                "SELECT * FROM summaries WHERE meeting_id = $1",
                meeting_id,
            )
        return _row_to_dict(row)

    @staticmethod
    async def update(meeting_id: str, updates: dict):
        pool = get_pool()
        sets = []
        values = []
        idx = 1
        jsonb_fields = {
            "key_discussion_points", "action_items", "decisions", "risks",
            "questions", "next_steps", "topics", "keywords", "type_specific_data",
        }
        for k, v in updates.items():
            if k in jsonb_fields:
                sets.append(f"{k} = ${idx}::jsonb")
                values.append(json.dumps(v))
            else:
                sets.append(f"{k} = ${idx}")
                values.append(v)
            idx += 1
        values.append(meeting_id)
        async with pool.acquire() as conn:
            await conn.execute(
                f"UPDATE summaries SET {', '.join(sets)} WHERE meeting_id = ${idx}",
                *values,
            )
