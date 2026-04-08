import time
from app.worker.celery_app import celery_app

@celery_app.task(name="app.worker.tasks.example_background_task")
def example_background_task(data: dict) -> dict:
    """
    A simple background task example.
    """
    # Simulate a long-running process
    time.sleep(5)
    
    # Do some processing with data...
    result = {"status": "success", "processed_data": data.get("input", "").upper()}
    return result
