from celery import Celery
from app.core.config import settings

celery_app = Celery(
    "sentinelsoc_workers",
    broker=settings.REDIS_URL,
    backend=settings.REDIS_URL,
    include=[
        "app.workers.tasks.incident_tasks",
        "app.workers.tasks.threat_tasks",
        "app.workers.tasks.ai_tasks",
        "app.workers.tasks.report_tasks",
        "app.workers.tasks.notification_tasks",
        "app.workers.signals",
    ],
)

celery_app.conf.update(
    task_serializer="json",
    accept_content=["json"],
    result_serializer="json",
    timezone="UTC",
    enable_utc=True,
    task_track_started=True,
    task_time_limit=300,  # 5 minutes max per task
    task_soft_time_limit=240,  # 4 minutes soft timeout warning
    worker_concurrency=4,  # Parallel task execution threads
    worker_prefetch_multiplier=1,  # Fair task distribution
    task_routes={
        "app.workers.tasks.incident_tasks.*": {"queue": "incidents"},
        "app.workers.tasks.threat_tasks.*": {"queue": "threat_intel"},
        "app.workers.tasks.ai_tasks.*": {"queue": "ai_triage"},
        "app.workers.tasks.report_tasks.*": {"queue": "reports"},
        "app.workers.tasks.notification_tasks.*": {"queue": "notifications"},
    },
    task_annotations={
        "*": {
            "rate_limit": "50/m",  # Global rate limit
            "max_retries": 3,
            "default_retry_delay": 10,
        }
    },
)

if __name__ == "__main__":
    celery_app.start()
