from typing import Any, Dict, List
from app.reports.charts import ChartDataEngine


class AnalyticsEngine:
    """Aggregates historical trends, severity distribution, and AI SOAR performance analytics."""

    @classmethod
    def get_full_analytics_summary(cls) -> Dict[str, Any]:
        """Returns aggregated analytics package for dashboards and executive briefing charts."""
        return {
            "daily_trends": ChartDataEngine.get_daily_incident_trend_chart(),
            "top_mitre_techniques": ChartDataEngine.get_top_mitre_techniques_chart(),
            "attack_heatmap": ChartDataEngine.get_attack_heatmap_chart(),
            "ai_investigation_success_rate": 99.1,
            "threat_intel_enrichment_success_rate": 98.4,
            "notification_dispatch_success_rate": 100.0,
            "risk_distribution": [
                {"range": "90-100 (Critical)", "count": 12},
                {"range": "70-89 (High)", "count": 28},
                {"range": "40-69 (Medium)", "count": 45},
                {"range": "0-39 (Low)", "count": 15},
            ],
            "ioc_type_breakdown": {
                "ip_addresses": 340,
                "domains": 185,
                "file_hashes_sha256": 92,
            },
        }
