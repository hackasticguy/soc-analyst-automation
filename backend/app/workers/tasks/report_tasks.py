import asyncio
from typing import Any, Dict
from celery import shared_task

from app.core.database import AsyncSessionLocal
from app.core.logging import logger
from app.schemas.report import ReportGenerateRequest
from app.services.report_service import ReportService


@shared_task(bind=True, max_retries=2, default_retry_delay=10)
def generate_pdf_report_task(self, time_frame: str = "LAST_24_HOURS") -> Dict[str, Any]:
    """Asynchronously generates Executive Security PDF Performance Report."""
    logger.info("Executing background task: generate_pdf_report_task", timeframe=time_frame)

    async def _async_report():
        async with AsyncSessionLocal() as db:
            req = ReportGenerateRequest(time_frame=time_frame, include_mitre_breakdown=True)
            report = await ReportService.generate_executive_report(db, req)
            return {
                "report_id": report.report_id,
                "generated_at": report.generated_at.isoformat(),
                "total_incidents": report.total_incidents_processed,
                "automation_rate": report.automation_rate_percent,
                "pdf_file_url": f"/reports/download/{report.report_id}.pdf",
            }

    try:
        return asyncio.run(_async_report())
    except Exception as exc:
        logger.error("PDF report generation task failed", error=str(exc))
        raise self.retry(exc=exc)
