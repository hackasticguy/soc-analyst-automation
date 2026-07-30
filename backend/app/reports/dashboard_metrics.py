from typing import Any, Dict
from sqlalchemy.ext.asyncio import AsyncSession
from app.reports.charts import ChartDataEngine
from app.reports.statistics import SOCStatisticsEngine


class DashboardMetricsEngine:
    """Provides high-level formatted API metrics payloads for live SOC frontend dashboards."""

    @classmethod
    async def get_dashboard_overview(cls, db: AsyncSession) -> Dict[str, Any]:
        """Assembles operational metrics, charts, and top threats for SOC dashboard view."""
        kpis = await SOCStatisticsEngine.compute_operational_kpis(db)
        severity_chart = ChartDataEngine.get_incident_severity_chart(kpis["severity_distribution"])

        return {
            "metrics": {
                "open_incidents": kpis["open_incidents"],
                "closed_incidents": kpis["closed_incidents"],
                "critical_incidents": kpis["critical_incidents"],
                "mttd_minutes": kpis["mean_time_to_detect_minutes"],
                "mttr_minutes": kpis["mean_time_to_respond_minutes"],
                "soar_automation_rate": kpis["soar_automation_rate_percent"],
                "threat_intel_queries_today": kpis["threat_intel_queries_today"],
            },
            "charts": {
                "severity_distribution": severity_chart,
                "weekly_trends": ChartDataEngine.get_daily_incident_trend_chart(),
                "top_mitre_techniques": ChartDataEngine.get_top_mitre_techniques_chart(),
            },
            "threat_highlights": {
                "top_malicious_ips": kpis["top_malicious_ips"],
                "top_malicious_domains": kpis["top_malicious_domains"],
                "top_categories": kpis["top_categories"],
            },
        }
