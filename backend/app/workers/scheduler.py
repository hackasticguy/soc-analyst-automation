from celery.schedules import crontab
from app.workers.celery_app import celery_app

celery_app.conf.beat_schedule = {
    # Periodically update CISA KEV catalog feed every 12 hours
    "sync-cisa-kev-catalog": {
        "task": "app.workers.tasks.threat_tasks.query_threat_intelligence_task",
        "schedule": crontab(hour="*/12", minute="0"),
        "args": ("CVE", "CVE-2024-3094"),
    },
    # Periodically generate daily executive metrics report at midnight
    "generate-daily-executive-report": {
        "task": "app.workers.tasks.report_tasks.generate_pdf_report_task",
        "schedule": crontab(hour="0", minute="0"),
        "args": ("LAST_24_HOURS",),
    },
}
