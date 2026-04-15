from celery import Celery
from app.core.config import get_settings

settings = get_settings()

celery_app = Celery(
    "realm_forge_worker",
    broker=settings.REDIS_URL,
    backend=settings.REDIS_URL,
    include=["app.worker.tasks"]
)

# Cấu hình worker
celery_app.conf.update(
    task_serializer="json",
    accept_content=["json"],
    result_serializer="json",
    timezone="Asia/Ho_Chi_Minh",
    enable_utc=True,
    task_routes={
        "app.worker.tasks.*": {"queue": "main-queue"},
        # "app.worker.world_source_tasks.*": {"queue": "world-source-queue"} 
    }
)
