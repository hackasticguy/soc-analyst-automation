from datetime import datetime
from typing import Any, Dict, List, Optional
from pydantic import BaseModel, Field


class ReportGenerateRequest(BaseModel):
    """Schema for requesting automated executive SOC PDF/JSON report generation."""
    time_frame: str = Field(default="24H", example="24H", description="Report timeframe: 24H, 7D, 30D")
    include_ai_summaries: bool = Field(default=True)
    format: str = Field(default="JSON", example="JSON", description="JSON or PDF")


class ExecutiveReportResponse(BaseModel):
    """Generated Executive SOC Summary Report schema."""
    report_id: str
    generated_at: datetime
    timeframe: str
    total_incidents_processed: int
    critical_incidents_count: int
    high_incidents_count: int
    mean_time_to_detect_minutes: float
    mean_time_to_respond_minutes: float
    automation_rate_percent: float
    top_threat_categories: List[Dict[str, Any]]
    executive_summary_text: str


class NotificationChannel(BaseModel):
    """Configured alert dispatch channel."""
    channel_type: str = Field(..., example="SLACK", description="SLACK, EMAIL, WEBHOOK, PAGERDUTY")
    target: str = Field(..., example="#soc-alerts-channel")
    is_enabled: bool = True


class NotificationPayload(BaseModel):
    """Payload dispatched to external notification webhooks upon critical incident events."""
    incident_code: str
    title: str
    severity: str
    summary: str
    timestamp: datetime
    action_url: Optional[str] = None
