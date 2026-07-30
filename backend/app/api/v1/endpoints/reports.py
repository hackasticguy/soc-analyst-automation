import uuid
from typing import Any
from fastapi import APIRouter, Depends, HTTPException, Query, Response, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select

from app.api import deps
from app.models.incident import Incident
from app.models.user import User
from app.reports import (
    AnalyticsEngine,
    ComplianceFrameworkMapper,
    DashboardMetricsEngine,
    PDFReportGenerator,
    ReportExporter,
    TimelineBuilder,
)
from app.schemas.report import ExecutiveReportResponse, ReportGenerateRequest
from app.services import ReportService

router = APIRouter()


@router.post("/generate", response_model=ExecutiveReportResponse)
async def generate_executive_report(
    req: ReportGenerateRequest,
    db: AsyncSession = Depends(deps.get_db),
    current_user: User = Depends(deps.get_current_user),
) -> Any:
    """Generate executive SOC performance report via ReportService."""
    return await ReportService.generate_executive_report(db, req)


@router.get("/metrics")
async def get_soc_metrics(
    db: AsyncSession = Depends(deps.get_db),
    current_user: User = Depends(deps.get_current_user),
) -> Any:
    """Get real-time SOC KPI metrics via ReportService."""
    return await ReportService.get_soc_kpi_metrics(db)


@router.get("/dashboard")
async def get_dashboard_metrics(
    db: AsyncSession = Depends(deps.get_db),
    current_user: User = Depends(deps.get_current_user),
) -> Any:
    """Get comprehensive dashboard metrics, KPIs, and chart data."""
    return await DashboardMetricsEngine.get_dashboard_overview(db)


@router.get("/analytics")
async def get_analytics_summary(
    current_user: User = Depends(deps.get_current_user),
) -> Any:
    """Get historical analytics trends, risk distribution, and AI success rates."""
    return AnalyticsEngine.get_full_analytics_summary()


@router.get("/timeline/{incident_id}")
async def get_incident_timeline(
    incident_id: str,
    db: AsyncSession = Depends(deps.get_db),
    current_user: User = Depends(deps.get_current_user),
) -> Any:
    """Get chronological investigation timeline events for an incident."""
    res = await db.execute(select(Incident).where(Incident.id == uuid.UUID(incident_id)))
    incident = res.scalars().first()
    if not incident:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Incident not found")

    events = TimelineBuilder.build_incident_timeline(incident)
    return [e.model_dump(mode="json") for e in events]


@router.get("/compliance")
async def get_compliance_report(
    current_user: User = Depends(deps.get_current_user),
) -> Any:
    """Get cross-walk compliance report for NIST CSF, ISO 27001, SOC 2, and CIS Controls."""
    return ComplianceFrameworkMapper.generate_compliance_report()


@router.get("/export/csv")
async def export_incidents_csv(
    db: AsyncSession = Depends(deps.get_db),
    current_user: User = Depends(deps.get_current_user),
) -> Any:
    """Export all incidents as CSV download."""
    res = await db.execute(select(Incident))
    incidents = res.scalars().all()
    csv_str = ReportExporter.export_incidents_to_csv(incidents)

    return Response(
        content=csv_str,
        media_type="text/csv",
        headers={"Content-Disposition": "attachment; filename=sentinelsoc_incidents_export.csv"},
    )


@router.get("/export/pdf/executive")
async def export_executive_pdf(
    db: AsyncSession = Depends(deps.get_db),
    current_user: User = Depends(deps.get_current_user),
) -> Any:
    """Generate and stream printable Executive Security PDF/HTML Report."""
    report = await ReportService.generate_executive_report(
        db, ReportGenerateRequest(time_frame="LAST_24_HOURS")
    )
    pdf_bytes = PDFReportGenerator.generate_executive_pdf_bytes(report.model_dump(mode="json"))

    return Response(
        content=pdf_bytes,
        media_type="text/html",
        headers={"Content-Disposition": "inline; filename=sentinelsoc_executive_report.html"},
    )

