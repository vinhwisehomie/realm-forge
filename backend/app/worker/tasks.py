from app.worker.celery_app import celery_app
import time

@celery_app.task(bind=True, name="app.worker.tasks.example_task")
def example_task(self, param: str):
    """Một task Celery minh hoạ"""
    print(f"Bắt đầu xử lý: {param}")
    time.sleep(2)  # giả lập chạy nền
    print("Xử lý thành công.")
    return {"status": "completed", "result": f"Mô phỏng xong với param={param}"}
