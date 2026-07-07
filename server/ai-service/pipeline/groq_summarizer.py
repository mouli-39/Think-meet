import json
import re
from config import GROQ_API_KEY, GROQ_MODEL

MEETING_TYPE_PROMPTS = {
    "general": """You are an expert meeting summarizer. Analyze the transcript and produce a clear, structured summary.

Focus on:
- What was discussed (key topics, themes)
- What was decided (decisions made)
- What needs to happen next (action items, owners, deadlines)
- Key questions raised
- Risks or blockers identified

Return valid JSON only with these fields:
- executive_summary (2-3 concise sentences capturing the essence)
- key_discussion_points (array of strings, 3-8 items, each a clear standalone point)
- action_items (array of {"task": str, "owner": str, "deadline": str, "priority": "high"|"medium"|"low"})
- decisions (array of strings)
- risks (array of strings)
- questions (array of strings)
- next_steps (array of strings)
- topics (array of strings, 2-5 main topics)
- keywords (array of strings, 3-10 key terms)
- sentiment (one of: "positive", "neutral", "negative", "mixed")
- ai_confidence_score (float 0.0-1.0 based on how clearly the transcript supports each finding)""",

    "technical": """You are a technical meeting summarizer. Analyze the transcript and produce a clear, structured summary.

Focus on:
- Technical topics and architecture decisions
- System design discussions and trade-offs
- Code review findings or implementation details
- Bugs, issues, or technical debt identified
- Technical action items with specific owners

Return valid JSON only with these fields:
- executive_summary (2-3 sentences summarizing technical outcomes)
- key_discussion_points (array of technical discussion items)
- architecture_decisions (array of {"decision": str, "rationale": str, "status": "accepted"|"proposed"|"deferred"})
- action_items (array of {"task": str, "owner": str, "deadline": str, "priority": "high"|"medium"|"low"})
- risks (array of technical risks identified)
- questions (array of open technical questions)
- next_steps (array of implementation steps)
- topics (array of technical domains discussed)
- keywords (array of technical terms/technologies mentioned)
- sentiment (one of: "positive", "neutral", "negative", "mixed")
- ai_confidence_score (float 0.0-1.0)""",

    "standup": """You are a standup meeting summarizer. Extract clear daily updates per person.

Focus on:
- What each person accomplished yesterday
- What each person is working on today
- Any blockers or needs help with

Return valid JSON only with these fields:
- executive_summary (1-2 sentences on overall team progress)
- individual_updates (array of {"name": str, "yesterday": str, "today": str, "blockers": str})
- blockers (array of strings, overall blocking items)
- key_discussion_points (array of strings)
- action_items (array of {"task": str, "owner": str, "deadline": str, "priority": "high"|"medium"|"low"})
- risks (array of strings)
- topics (array of strings)
- keywords (array of strings)
- sentiment (one of: "positive", "neutral", "negative", "mixed")
- ai_confidence_score (float 0.0-1.0)""",

    "interview": """You are an interview summarizer. Extract key information from the conversation clearly.

Focus on:
- Candidate/guest background and experience
- Key questions and responses
- Skills demonstrated
- Overall assessment signals

Return valid JSON only with these fields:
- executive_summary (2-3 sentences summarizing the interview)
- key_discussion_points (array of strings)
- skills_assessed (array of {"skill": str, "level": "beginner"|"intermediate"|"advanced"|"expert", "notes": str})
- decisions (array of strings, any hiring/selection decisions or recommendations)
- action_items (array of {"task": str, "owner": str, "deadline": str, "priority": "high"|"medium"|"low"})
- questions_asked (array of notable questions)
- topics (array of strings)
- keywords (array of strings)
- sentiment (one of: "positive", "neutral", "negative", "mixed")
- ai_confidence_score (float 0.0-1.0)""",

    "lecture": """You are a lecture summarizer. Extract educational content clearly and concisely.

Focus on:
- Main concepts and theories presented
- Key definitions and terminology
- Examples and case studies
- Important takeaways

Return valid JSON only with these fields:
- executive_summary (2-3 sentences summarizing the lecture)
- key_concepts (array of {"concept": str, "explanation": str})
- key_discussion_points (array of strings)
- definitions (array of {"term": str, "definition": str})
- examples (array of strings)
- action_items (array of {"task": str, "owner": str, "deadline": str, "priority": "high"|"medium"|"low"})
- questions (array of strings)
- topics (array of strings)
- keywords (array of strings)
- sentiment (one of: "positive", "neutral", "negative", "mixed")
- ai_confidence_score (float 0.0-1.0)""",

    "sales": """You are a sales call summarizer. Extract key business information clearly.

Focus on:
- Customer needs and pain points identified
- Product/service discussed and fit
- Objections raised and how addressed
- Next steps in the sales process
- Decision makers and stakeholders

Return valid JSON only with these fields:
- executive_summary (2-3 sentences on call outcome)
- key_discussion_points (array of strings)
- customer_needs (array of strings)
- objections (array of {"objection": str, "response": str, "resolved": bool})
- action_items (array of {"task": str, "owner": str, "deadline": str, "priority": "high"|"medium"|"low"})
- next_steps (array of strings)
- deal_stage (one of: "discovery", "demo", "proposal", "negotiation", "closed_won", "closed_lost")
- topics (array of strings)
- keywords (array of strings)
- sentiment (one of: "positive", "neutral", "negative", "mixed")
- ai_confidence_score (float 0.0-1.0)""",

    "legal": """You are a legal meeting summarizer. Extract key legal information clearly and precisely.

Focus on:
- Legal issues discussed
- Agreements or disagreements
- Deadlines and filing dates
- Parties involved and their positions

Return valid JSON only with these fields:
- executive_summary (2-3 sentences on legal matters discussed)
- key_discussion_points (array of strings)
- decisions (array of strings, legal decisions or agreements)
- action_items (array of {"task": str, "owner": str, "deadline": str, "priority": "high"|"medium"|"low"})
- risks (array of legal risks identified)
- questions (array of open legal questions)
- next_steps (array of strings)
- topics (array of strings)
- keywords (array of strings)
- sentiment (one of: "positive", "neutral", "negative", "mixed")
- ai_confidence_score (float 0.0-1.0)""",
}

DEFAULT_PROMPT = MEETING_TYPE_PROMPTS["general"]


class GroqSummarizer:
    def __init__(self):
        self.client = None
        if GROQ_API_KEY:
            from groq import AsyncGroq
            self.client = AsyncGroq(api_key=GROQ_API_KEY)

    PROMPT_TEMPLATE = """{type_prompt}

Transcript:
{text}

Remember: Return ONLY valid JSON. No markdown, no code fences, no extra text."""

    def _get_type_prompt(self, meeting_type: str) -> str:
        mt = (meeting_type or "general").lower().strip()
        return MEETING_TYPE_PROMPTS.get(mt, DEFAULT_PROMPT)

    async def summarize(self, text: str, meeting_type: str = "general") -> dict:
        if not self.client:
            return self._fallback(text, meeting_type)

        type_prompt = self._get_type_prompt(meeting_type)
        max_chars = 12000
        truncated = text[:max_chars]
        if len(text) > max_chars:
            truncated += "\n\n[Note: Transcript was truncated due to length.]"

        prompt = self.PROMPT_TEMPLATE.format(type_prompt=type_prompt, text=truncated)

        try:
            response = await self.client.chat.completions.create(
                model=GROQ_MODEL,
                messages=[{"role": "user", "content": prompt}],
                response_format={"type": "json_object"},
                temperature=0.2,
                max_tokens=2048,
            )
            content = response.choices[0].message.content.strip()
            return self._parse_response(content, meeting_type)
        except Exception as e:
            print(f"[GroqSummarizer] API error: {e}")
            return self._fallback(text, meeting_type)

    def _parse_response(self, content: str, meeting_type: str) -> dict:
        cleaned = re.sub(r"^```(?:json)?\s*", "", content)
        cleaned = re.sub(r"\s*```$", "", cleaned)
        try:
            parsed = json.loads(cleaned)
            if not isinstance(parsed, dict):
                raise ValueError("Response is not a dict")
            return self._normalize(parsed, meeting_type)
        except (json.JSONDecodeError, ValueError) as e:
            print(f"[GroqSummarizer] Parse error: {e}")
            return self._fallback(content, meeting_type)

    def _normalize(self, data: dict, meeting_type: str) -> dict:
        base = {
            "executive_summary": "",
            "key_discussion_points": [],
            "action_items": [],
            "decisions": [],
            "risks": [],
            "questions": [],
            "next_steps": [],
            "topics": [],
            "keywords": [],
            "sentiment": "neutral",
            "ai_confidence_score": 0.5,
        }
        result = {**base, **{k: v for k, v in data.items() if k in base or k.startswith(("individual_", "architecture_", "skills_", "customer_", "key_", "definitions", "examples", "deal_"))}}

        if isinstance(result.get("action_items"), list):
            normalized = []
            for item in result["action_items"]:
                if isinstance(item, str):
                    normalized.append({"task": item, "owner": "", "deadline": "", "priority": "medium"})
                elif isinstance(item, dict):
                    normalized.append({
                        "task": item.get("task", item.get("description", "")),
                        "owner": item.get("owner", item.get("assignee", "")),
                        "deadline": item.get("deadline", item.get("due_date", "")),
                        "priority": item.get("priority", "medium") if item.get("priority") in ("high", "medium", "low") else "medium",
                    })
            result["action_items"] = normalized

        for arr_field in ["key_discussion_points", "decisions", "risks", "questions", "next_steps", "topics", "keywords"]:
            if isinstance(result.get(arr_field), list):
                result[arr_field] = [str(x) for x in result[arr_field] if x]

        confidence = result.get("ai_confidence_score")
        if isinstance(confidence, (int, float)):
            result["ai_confidence_score"] = max(0.0, min(1.0, float(confidence)))
        else:
            result["ai_confidence_score"] = 0.5

        sentiment = result.get("sentiment", "neutral")
        if sentiment not in ("positive", "neutral", "negative", "mixed"):
            result["sentiment"] = "neutral"

        return result

    def _fallback(self, text: str, meeting_type: str = "general") -> dict:
        sentences = [s.strip() for s in re.split(r'[.!?]+', text) if len(s.strip()) > 30]
        word_count = len(text.split())

        if len(sentences) < 2:
            return {
                "executive_summary": text[:300] + "..." if len(text) > 300 else text,
                "key_discussion_points": [],
                "action_items": [],
                "decisions": [],
                "risks": [],
                "questions": [],
                "next_steps": [],
                "topics": [],
                "keywords": [],
                "sentiment": "neutral",
                "ai_confidence_score": 0.3,
                "_fallback": True,
                "_reason": "insufficient_content",
            }

        estimated_reading_time = max(1, word_count // 200)
        extracted_points = sentences[:6] if len(sentences) >= 6 else sentences

        base = {
            "executive_summary": " ".join(sentences[:3]),
            "key_discussion_points": extracted_points,
            "action_items": [],
            "decisions": [],
            "risks": [],
            "questions": [],
            "next_steps": [],
            "topics": [],
            "keywords": [],
            "sentiment": "neutral",
            "ai_confidence_score": 0.4,
            "_fallback": True,
            "_reason": "ai_unavailable",
            "_word_count": word_count,
            "_estimated_reading_time_min": estimated_reading_time,
        }

        if meeting_type == "technical":
            tech_keywords = [w for w in text.split() if w.lower() in (
                "api", "database", "server", "frontend", "backend", "deploy",
                "docker", "kubernetes", "cloud", "migration", "bug", "release"
            )]
            base["keywords"] = list(set(tech_keywords))[:10]
            base["topics"] = ["Technical Discussion"]

        return base
