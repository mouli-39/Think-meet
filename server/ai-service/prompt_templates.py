"""
Meeting type specific prompt templates.

These templates are used by pipeline/groq_summarizer.py to generate
structured, type-aware summaries. Each template produces JSON output
with fields tailored to the meeting context.

Supported types:
  - general:    Default, balanced meeting summary
  - technical:  Architecture, code, engineering discussions
  - standup:    Daily standup with per-person updates
  - interview:  Candidate/guest interviews
  - lecture:    Educational content, classes, talks
  - sales:      Sales calls, customer discoveries
  - legal:      Legal consultations, contract discussions
"""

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


def get_prompt_for_type(meeting_type: str) -> str:
    """Get the prompt template for a given meeting type."""
    mt = (meeting_type or "general").lower().strip()
    return MEETING_TYPE_PROMPTS.get(mt, MEETING_TYPE_PROMPTS["general"])
