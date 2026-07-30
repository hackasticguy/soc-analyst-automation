from celery.signals import task_failure, task_postrun, task_prerun, task_retry
from app.core.logging import logger


@task_prerun.connect
def task_prerun_handler(sender=None, task_id=None, task=None, args=None, kwargs=None, **extra):
    """Signal fired prior to worker execution of a task."""
    logger.info("Celery Task Pre-Run", task_name=sender.name, task_id=task_id, args=args)


@task_postrun.connect
def task_postrun_handler(sender=None, task_id=None, task=None, args=None, kwargs=None, retval=None, state=None, **extra):
    """Signal fired after successful execution of a task."""
    logger.info("Celery Task Post-Run", task_name=sender.name, task_id=task_id, state=state)


@task_failure.connect
def task_failure_handler(sender=None, task_id=None, exception=None, args=None, kwargs=None, traceback=None, einfo=None, **extra):
    """Signal fired upon fatal failure of a worker task."""
    logger.error("Celery Task Failure", task_name=sender.name, task_id=task_id, error=str(exception))


@task_retry.connect
def task_retry_handler(sender=None, task_id=None, reason=None, einfo=None, **extra):
    """Signal fired when a task is re-queued for retry."""
    logger.warning("Celery Task Retrying", task_name=sender.name, task_id=task_id, reason=str(reason))
