from typing import Any, Dict
from app.reports.html_templates import ReportHTMLTemplates


class PDFReportGenerator:
    """Generates PDF / Printable HTML report byte streams for executive and technical incident briefs."""

    @classmethod
    def generate_executive_pdf_bytes(cls, data: Dict[str, Any]) -> bytes:
        """Renders printable HTML executive report as byte stream."""
        html_str = ReportHTMLTemplates.render_executive_report_html(data)
        return html_str.encode("utf-8")

    @classmethod
    def generate_technical_pdf_bytes(cls, incident_data: Dict[str, Any]) -> bytes:
        """Renders technical incident report as byte stream."""
        html_str = f"""
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="utf-8"/>
            <title>Technical Incident Report - {incident_data.get("incident_code", "INC-2026")}</title>
            {ReportHTMLTemplates.get_report_css()}
        </head>
        <body>
            <div class="header">
                <div class="brand">SentinelSOC Technical Investigation Report</div>
                <div>Code: {incident_data.get("incident_code", "INC-2026")}</div>
            </div>

            <div class="section">
                <div class="section-title">Incident Details</div>
                <table>
                    <tr><th>Title</th><td>{incident_data.get("title")}</td></tr>
                    <tr><th>Severity</th><td><span class="badge badge-critical">{incident_data.get("severity")}</span></td></tr>
                    <tr><th>Category</th><td>{incident_data.get("category")}</td></tr>
                    <tr><th>Source IP</th><td>{incident_data.get("source_ip")}</td></tr>
                    <tr><th>Affected Host</th><td>{incident_data.get("affected_host")}</td></tr>
                </table>
            </div>

            <div class="section">
                <div class="section-title">AI Investigation & Technical Root Cause</div>
                <p>{incident_data.get("ai_summary", "Detailed investigation executed by Google Gemini AI Copilot.")}</p>
            </div>

            <div class="footer">
                SentinelSOC Autonomous Incident Forensics - Confidential
            </div>
        </body>
        </html>
        """
        return html_str.encode("utf-8")
