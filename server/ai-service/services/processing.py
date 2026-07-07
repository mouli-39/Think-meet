import asyncio
import json
import time
from pathlib import Path
from datetime import datetime, timezone

from config import STORAGE_DIR
from models.meeting import MeetingModel
from models.transcript import TranscriptModel
from models.summary import SummaryModel
from models.analytics import AnalyticsModel
from services.storage import get_meeting_dir, save_metadata
from engines import WhisperEngine, DiarizationEngine
from pipeline.groq_summarizer import GroqSummarizer

processing_queue = asyncio.Queue()
active_jobs: dict[str, dict] = {}
_job_events: dict[str, list[asyncio.Event]] = {}


async def enqueue_meeting(meeting_id: str):
    await processing_queue.put(meeting_id)
    await MeetingModel.update(meeting_id, {
        "processing_status": "queued",
        "stage_timestamps": {"queued": datetime.now(timezone.utc)},
    })


async def processing_worker():
    while True:
        meeting_id = await processing_queue.get()
        try:
            await process_meeting(meeting_id)
        except Exception as e:
            print(f"[Processing] Error for {meeting_id}: {e}")
            await MeetingModel.update(meeting_id, {
                "processing_status": "failed",
                "stage_timestamps": {"failed": datetime.now(timezone.utc)},
            })
        finally:
            processing_queue.task_done()


def _update_progress(meeting_id: str, status: str, progress: int):
    active_jobs[meeting_id] = {"status": status, "progress": progress}
    if meeting_id in _job_events:
        for evt in _job_events[meeting_id]:
            evt.set()
    try:
        import main as app_main
        if hasattr(app_main, 'broadcast_progress'):
            asyncio.ensure_future(app_main.broadcast_progress(meeting_id, {
                "meeting_id": meeting_id,
                "status": status,
                "progress": progress,
            }))
    except Exception:
        pass


async def _update_stage(meeting_id: str, processing_status: str, stage_name: str,
                  transcript_status: str = None, summary_status: str = None):
    updates = {
        "processing_status": processing_status,
        "stage_timestamps": {stage_name: datetime.now(timezone.utc)},
    }
    if transcript_status:
        updates["transcript_status"] = transcript_status
    if summary_status:
        updates["summary_status"] = summary_status
    await MeetingModel.update(meeting_id, updates)


async def process_meeting(meeting_id: str):
    meeting = await MeetingModel.get_by_id(meeting_id)
    if not meeting:
        return

    process_start = time.time()
    output_dir = get_meeting_dir(meeting_id)
    recording_path = output_dir / meeting["stored_filename"]
    audio_path = str(recording_path)

    _update_progress(meeting_id, "transcribing", 10)
    await _update_stage(meeting_id, "transcribing", "transcribing", transcript_status="processing")

    engine = WhisperEngine(model_size="base")
    transcript_data = await asyncio.to_thread(engine.transcribe_file, audio_path)

    _update_progress(meeting_id, "speaker_identification", 35)
    await _update_stage(meeting_id, "speaker_identification", "speaker_identification")

    try:
        diarization = DiarizationEngine()
        stt_segments = transcript_data.get("segments", [])
        speaker_segments = await asyncio.to_thread(diarization.diarize, audio_path)
        matched = await asyncio.to_thread(diarization.match_speakers, stt_segments, speaker_segments)
        merged = await asyncio.to_thread(diarization.merge_consecutive, matched)
        segments = merged
        speakers = list({s.get("speaker") for s in merged if s.get("speaker")})
        full_text = "\n".join(f"[{s['speaker']}]: {s['text']}" for s in merged)
    except Exception:
        segments = transcript_data.get("segments", [])
        speakers = []
        full_text = transcript_data.get("text", "")

    word_count = len(full_text.split())
    transcript_doc = {
        "full_text": full_text,
        "segments": segments,
        "speakers": speakers,
        "word_count": word_count,
        "language": transcript_data.get("language", "en"),
    }

    await TranscriptModel.create(meeting_id, transcript_doc)

    json_path = output_dir / "transcript.json"
    json_path.write_text(json.dumps(transcript_doc, indent=2), encoding="utf-8")
    txt_path = output_dir / "transcript.txt"
    txt_path.write_text(full_text, encoding="utf-8")

    _update_progress(meeting_id, "generating_summary", 60)
    await _update_stage(meeting_id, "generating_summary", "generating_summary",
                  transcript_status="completed", summary_status="processing")

    summarizer = GroqSummarizer()
    meeting_type = meeting.get("meeting_type", "general")
    summary_data = await summarizer.summarize(full_text, meeting_type=meeting_type)
    summary_data["speaker_count"] = len(speakers)
    summary_data["word_count"] = word_count
    summary_data["meeting_type"] = meeting_type

    await SummaryModel.create(meeting_id, summary_data)

    summary_path = output_dir / "summary.json"
    summary_path.write_text(json.dumps(summary_data, indent=2), encoding="utf-8")

    _update_progress(meeting_id, "generating_report", 85)
    await _update_stage(meeting_id, "generating_report", "generating_report")

    docx_path = output_dir / "report.docx"
    await generate_report_docx(summary_data, transcript_doc, str(docx_path))
    pdf_path = output_dir / "summary.pdf"
    await generate_summary_pdf(summary_data, str(pdf_path))

    processing_seconds = round(time.time() - process_start, 2)

    await AnalyticsModel.create(meeting_id, {
        "processing_duration": processing_seconds,
        "recording_duration": meeting.get("duration", 0),
        "transcript_length": word_count,
        "summary_length": len(summary_data.get("executive_summary", "")),
        "speaker_count": len(speakers),
        "average_confidence": summary_data.get("ai_confidence_score", 0.0),
        "completion_date": datetime.now(timezone.utc),
    })

    await MeetingModel.update(meeting_id, {
        "processing_status": "completed",
        "summary_status": "completed",
        "duration": transcript_data.get("duration", 0),
        "stage_timestamps": {"completed": datetime.now(timezone.utc)},
    })

    await save_metadata(meeting_id, {
        "meeting_id": meeting_id,
        "processing_status": "completed",
        "processing_duration": processing_seconds,
        "word_count": word_count,
        "speaker_count": len(speakers),
        "ai_confidence_score": summary_data.get("ai_confidence_score", 0.0),
        "completed_at": datetime.now(timezone.utc).isoformat(),
    })

    retention = meeting.get("retention_policy", "keep")
    if retention == "delete_after_process":
        recording_path.unlink(missing_ok=True)

    active_jobs.pop(meeting_id, None)

    await _notify_n8n(meeting_id, "completed")


async def _notify_n8n(meeting_id: str, event: str):
    try:
        import httpx
        from config import N8N_WEBHOOK_URL
        if N8N_WEBHOOK_URL:
            async with httpx.AsyncClient() as client:
                await client.post(N8N_WEBHOOK_URL, json={
                    "meeting_id": meeting_id,
                    "event": event,
                    "timestamp": datetime.now(timezone.utc).isoformat(),
                })
    except Exception:
        pass


async def generate_report_docx(summary: dict, transcript: dict, output_path: str):
    try:
        from docx import Document
        doc = Document()
        doc.add_heading("Meeting Report", 0)
        doc.add_paragraph(summary.get("executive_summary", ""))
        doc.add_heading("Key Discussion Points", 1)
        for pt in summary.get("key_discussion_points", []):
            doc.add_paragraph(pt, style="List Bullet")
        doc.add_heading("Action Items", 1)
        for item in summary.get("action_items", []):
            if isinstance(item, dict):
                doc.add_paragraph(f"{item.get('task', '')} — {item.get('owner', 'Unassigned')}")
            else:
                doc.add_paragraph(str(item))
        doc.add_heading("Decisions", 1)
        for d in summary.get("decisions", []):
            doc.add_paragraph(d, style="List Bullet")
        doc.add_heading("Next Steps", 1)
        for ns in summary.get("next_steps", []):
            doc.add_paragraph(ns, style="List Bullet")
        doc.add_heading("Transcript", 1)
        doc.add_paragraph(transcript.get("full_text", ""))
        doc.save(output_path)
    except ImportError:
        Path(output_path).write_text("Report generation requires python-docx", encoding="utf-8")


async def generate_summary_pdf(summary: dict, output_path: str):
    try:
        from fpdf import FPDF
        pdf = FPDF()
        pdf.add_page()
        pdf.set_font("Arial", "B", 16)
        pdf.cell(0, 10, "Meeting Summary", ln=True, align="C")
        pdf.ln(10)
        pdf.set_font("Arial", "B", 12)
        pdf.cell(0, 8, "Executive Summary", ln=True)
        pdf.set_font("Arial", "", 10)
        pdf.multi_cell(0, 6, summary.get("executive_summary", ""))
        pdf.ln(5)
        pdf.set_font("Arial", "B", 12)
        pdf.cell(0, 8, "Key Discussion Points", ln=True)
        pdf.set_font("Arial", "", 10)
        for pt in summary.get("key_discussion_points", []):
            pdf.cell(0, 6, f"- {pt}", ln=True)
        pdf.ln(5)
        pdf.set_font("Arial", "B", 12)
        pdf.cell(0, 8, "Action Items", ln=True)
        pdf.set_font("Arial", "", 10)
        for item in summary.get("action_items", []):
            if isinstance(item, dict):
                pdf.cell(0, 6, f"- {item.get('task', '')} ({item.get('owner', 'Unassigned')})", ln=True)
            else:
                pdf.cell(0, 6, f"- {item}", ln=True)
        pdf.ln(5)
        pdf.set_font("Arial", "B", 12)
        pdf.cell(0, 8, "Decisions", ln=True)
        pdf.set_font("Arial", "", 10)
        for d in summary.get("decisions", []):
            pdf.cell(0, 6, f"- {d}", ln=True)
        pdf.output(output_path)
    except ImportError:
        Path(output_path).write_text("PDF generation requires fpdf2", encoding="utf-8")


def get_job_status(meeting_id: str) -> dict | None:
    return active_jobs.get(meeting_id)


async def wait_for_update(meeting_id: str, timeout: float = 30.0):
    event = asyncio.Event()
    if meeting_id not in _job_events:
        _job_events[meeting_id] = []
    _job_events[meeting_id].append(event)
    try:
        await asyncio.wait_for(event.wait(), timeout=timeout)
    except asyncio.TimeoutError:
        pass
    finally:
        if meeting_id in _job_events and event in _job_events[meeting_id]:
            _job_events[meeting_id].remove(event)
    return get_job_status(meeting_id)
