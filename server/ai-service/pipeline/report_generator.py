from pathlib import Path


class ReportGenerator:
    @staticmethod
    async def generate_docx(summary: dict, transcript: dict, output_path: str) -> str:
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
                    doc.add_paragraph(f"{item.get('task', '')} — {item.get('owner', 'Unassigned')} (Due: {item.get('deadline', 'N/A')})")
                else:
                    doc.add_paragraph(str(item))

            doc.add_heading("Decisions", 1)
            for d in summary.get("decisions", []):
                doc.add_paragraph(d, style="List Bullet")

            doc.add_heading("Next Steps", 1)
            for ns in summary.get("next_steps", []):
                doc.add_paragraph(ns, style="List Bullet")

            doc.add_heading("Risks", 1)
            for risk in summary.get("risks", []):
                doc.add_paragraph(risk, style="List Bullet")

            doc.add_heading("Transcript", 1)
            doc.add_paragraph(transcript.get("full_text", ""))

            doc.save(output_path)
            return output_path
        except ImportError:
            Path(output_path).write_text("Report generation requires python-docx", encoding="utf-8")
            return output_path

    @staticmethod
    async def generate_pdf(summary: dict, output_path: str) -> str:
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
                pdf.multi_cell(0, 6, f"- {pt}")

            pdf.ln(5)
            pdf.set_font("Arial", "B", 12)
            pdf.cell(0, 8, "Action Items", ln=True)
            pdf.set_font("Arial", "", 10)
            for item in summary.get("action_items", []):
                if isinstance(item, dict):
                    pdf.multi_cell(0, 6, f"- {item.get('task', '')} (Owner: {item.get('owner', 'Unassigned')})")
                else:
                    pdf.multi_cell(0, 6, f"- {item}")

            pdf.ln(5)
            pdf.set_font("Arial", "B", 12)
            pdf.cell(0, 8, "Decisions", ln=True)
            pdf.set_font("Arial", "", 10)
            for d in summary.get("decisions", []):
                pdf.multi_cell(0, 6, f"- {d}")

            pdf.ln(5)
            pdf.set_font("Arial", "B", 12)
            pdf.cell(0, 8, "Next Steps", ln=True)
            pdf.set_font("Arial", "", 10)
            for ns in summary.get("next_steps", []):
                pdf.multi_cell(0, 6, f"- {ns}")

            pdf.ln(10)
            pdf.set_font("Arial", "I", 8)
            pdf.cell(0, 6, f"AI Confidence: {summary.get('ai_confidence_score', 0.0)*100:.0f}%  |  Speakers: {summary.get('speaker_count', 0)}  |  Words: {summary.get('word_count', 0)}", ln=True)

            pdf.output(output_path)
            return output_path
        except ImportError:
            Path(output_path).write_text("PDF generation requires fpdf2", encoding="utf-8")
            return output_path
