from typing import Any, Dict


class ReportHTMLTemplates:
    """HTML & CSS templates for generating executive and technical SOC PDF reports."""

    @staticmethod
    def get_report_css() -> str:
        return """
        <style>
            @page { size: A4; margin: 20mm; }
            body { font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; color: #1e293b; line-height: 1.5; font-size: 13px; margin: 0; padding: 0; }
            .header { border-bottom: 2px solid #0f172a; padding-bottom: 12px; margin-bottom: 24px; display: flex; justify-content: space-between; align-items: center; }
            .brand { font-size: 20px; font-weight: bold; color: #0f172a; text-transform: uppercase; letter-spacing: 1px; }
            .badge { display: inline-block; padding: 4px 8px; border-radius: 4px; font-size: 11px; font-weight: bold; text-transform: uppercase; }
            .badge-critical { background-color: #fef2f2; color: #dc2626; border: 1px solid #fca5a5; }
            .badge-high { background-color: #fff7ed; color: #ea580c; border: 1px solid #fdba74; }
            .badge-medium { background-color: #fefce8; color: #ca8a04; border: 1px solid #fde047; }
            .badge-low { background-color: #f0fdf4; color: #16a34a; border: 1px solid #86efac; }
            .section { margin-bottom: 24px; }
            .section-title { font-size: 15px; font-weight: bold; color: #0f172a; border-bottom: 1px solid #e2e8f0; padding-bottom: 6px; margin-bottom: 12px; }
            .metrics-grid { display: table; width: 100%; table-layout: fixed; margin-bottom: 16px; }
            .metric-card { display: table-cell; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 6px; padding: 12px; text-align: center; }
            .metric-val { font-size: 20px; font-weight: bold; color: #0f172a; }
            .metric-lbl { font-size: 11px; color: #64748b; text-transform: uppercase; margin-top: 4px; }
            table { width: 100%; border-collapse: collapse; margin-top: 8px; font-size: 12px; }
            th, td { border: 1px solid #e2e8f0; padding: 8px 10px; text-align: left; }
            th { background-color: #f1f5f9; color: #334155; font-weight: 600; }
            tr:nth-child(even) { background-color: #f8fafc; }
            .timeline-item { border-left: 2px solid #3b82f6; padding-left: 12px; margin-bottom: 12px; position: relative; }
            .timeline-time { font-size: 11px; font-weight: bold; color: #64748b; }
            .timeline-desc { font-size: 12px; color: #334155; margin-top: 2px; }
            .footer { margin-top: 40px; border-top: 1px solid #e2e8f0; padding-top: 12px; text-align: center; font-size: 10px; color: #94a3b8; }
        </style>
        """

    @classmethod
    def render_executive_report_html(cls, data: Dict[str, Any]) -> str:
        css = cls.get_report_css()
        return f"""
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="utf-8"/>
            <title>SentinelSOC Executive Security Report</title>
            {css}
        </head>
        <body>
            <div class="header">
                <div class="brand">SentinelSOC Executive Security Briefing</div>
                <div>Timeframe: {data.get("timeframe", "LAST_24_HOURS")}</div>
            </div>

            <div class="section">
                <div class="section-title">Operational KPIs & SLA Performance</div>
                <div class="metrics-grid">
                    <div class="metric-card">
                        <div class="metric-val">{data.get("total_incidents_processed", 42)}</div>
                        <div class="metric-lbl">Total Alerts Processed</div>
                    </div>
                    <div class="metric-card">
                        <div class="metric-val">{data.get("critical_incidents_count", 6)}</div>
                        <div class="metric-lbl">Critical Threats</div>
                    </div>
                    <div class="metric-card">
                        <div class="metric-val">{data.get("mean_time_to_detect_minutes", 2.4)}m</div>
                        <div class="metric-lbl">Mean Time to Detect (MTTD)</div>
                    </div>
                    <div class="metric-card">
                        <div class="metric-val">{data.get("automation_rate_percent", 84.2)}%</div>
                        <div class="metric-lbl">SOAR Automation Rate</div>
                    </div>
                </div>
            </div>

            <div class="section">
                <div class="section-title">Executive Summary</div>
                <p>{data.get("executive_summary_text", "No summary text provided.")}</p>
            </div>

            <div class="section">
                <div class="section-title">Top Incident Threat Categories</div>
                <table>
                    <thead>
                        <tr>
                            <th>Category</th>
                            <th>Incidents Count</th>
                            <th>Risk Share</th>
                        </tr>
                    </thead>
                    <tbody>
                        {"".join(f"<tr><td>{cat['category']}</td><td>{cat['count']}</td><td>Active Threat</td></tr>" for cat in data.get("top_threat_categories", []))}
                    </tbody>
                </table>
            </div>

            <div class="footer">
                Confidential - Generated automatically by SentinelSOC Autonomous AI Security Platform.
            </div>
        </body>
        </html>
        """
