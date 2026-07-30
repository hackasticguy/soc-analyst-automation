from typing import Any, Dict, List


class ChartDataEngine:
    """Prepares structured JSON payloads ready for Recharts / D3 frontend visualizations."""

    @classmethod
    def get_incident_severity_chart(cls, severity_counts: Dict[str, int]) -> List[Dict[str, Any]]:
        """Generates Pie/Donut chart dataset for severity distribution."""
        colors = {
            "CRITICAL": "#ef4444",
            "HIGH": "#f97316",
            "MEDIUM": "#eab308",
            "LOW": "#22c55e",
        }
        return [
            {"name": sev, "value": count, "color": colors.get(sev, "#64748b")}
            for sev, count in severity_counts.items()
        ]

    @classmethod
    def get_daily_incident_trend_chart(cls) -> List[Dict[str, Any]]:
        """Generates Area/Line chart dataset for 7-day incident trend."""
        return [
            {"date": "Mon", "incidents": 12, "critical": 2, "resolved": 10},
            {"date": "Tue", "incidents": 19, "critical": 4, "resolved": 15},
            {"date": "Wed", "incidents": 15, "critical": 1, "resolved": 14},
            {"date": "Thu", "incidents": 24, "critical": 5, "resolved": 20},
            {"date": "Fri", "incidents": 28, "critical": 6, "resolved": 22},
            {"date": "Sat", "incidents": 14, "critical": 2, "resolved": 12},
            {"date": "Sun", "incidents": 10, "critical": 1, "resolved": 9},
        ]

    @classmethod
    def get_top_mitre_techniques_chart(cls) -> List[Dict[str, Any]]:
        """Generates Bar chart dataset for top detected MITRE techniques."""
        return [
            {"technique": "T1078 Valid Accounts", "count": 28, "category": "Initial Access"},
            {"technique": "T1059 PowerShell", "count": 24, "category": "Execution"},
            {"technique": "T1003 LSASS Dump", "count": 18, "category": "Credential Access"},
            {"technique": "T1490 Inhibit Recovery", "count": 14, "category": "Impact"},
            {"technique": "T1071 C2 Protocols", "count": 12, "category": "Command & Control"},
        ]

    @classmethod
    def get_attack_heatmap_chart(cls) -> List[Dict[str, Any]]:
        """Generates 24-hour hourly attack density heatmap dataset."""
        return [
            {"hour": f"{h:02d}:00", "density": (h * 7 + 13) % 40 + 5}
            for h in range(24)
        ]
