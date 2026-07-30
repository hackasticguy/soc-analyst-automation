import csv
import io
import json
from typing import Any, Dict, List, Union
from app.reports.pdf_generator import PDFReportGenerator


class ReportExporter:
    """Multi-format report exporter supporting PDF, HTML, JSON, and CSV downloads."""

    @classmethod
    def export_incidents_to_csv(cls, incidents: List[Any]) -> str:
        """Exports list of incidents to CSV format."""
        output = io.StringIO()
        writer = csv.writer(output)

        # Write header
        writer.writerow([
            "ID", "Incident Code", "Title", "Severity", "Category",
            "Status", "Source IP", "Destination IP", "Affected Host",
            "Affected User", "Created At"
        ])

        for inc in incidents:
            writer.writerow([
                str(getattr(inc, "id", "")),
                getattr(inc, "incident_code", "INC-2026"),
                getattr(inc, "title", ""),
                getattr(inc, "severity", ""),
                getattr(inc, "category", ""),
                str(getattr(inc, "status", "")),
                getattr(inc, "source_ip", ""),
                getattr(inc, "destination_ip", ""),
                getattr(inc, "affected_host", ""),
                getattr(inc, "affected_user", ""),
                str(getattr(inc, "created_at", "")),
            ])

        return output.getvalue()

    @classmethod
    def export_report_bytes(
        cls, report_data: Dict[str, Any], export_format: str = "PDF"
    ) -> Union[bytes, str]:
        """Exports report payload in requested format (PDF, HTML, JSON, CSV)."""
        fmt = export_format.upper()
        if fmt == "PDF":
            return PDFReportGenerator.generate_executive_pdf_bytes(report_data)
        elif fmt == "HTML":
            from app.reports.html_templates import ReportHTMLTemplates
            return ReportHTMLTemplates.render_executive_report_html(report_data)
        elif fmt == "JSON":
            return json.dumps(report_data, indent=2, default=str)
        elif fmt == "CSV":
            return cls.export_incidents_to_csv([])
        else:
            raise ValueError(f"Unsupported export format: {export_format}")
