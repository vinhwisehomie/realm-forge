import firebase_admin
from firebase_admin import credentials
from firedantic import configure
from app.core.config import get_settings
import os

settings = get_settings()

def init_firebase():
    """Initialize Firebase Admin SDK and configure Firedantic."""
    # Tránh khởi tạo nhiều lần khi dùng hot-reload
    if not firebase_admin._apps:
        # Nếu đang chạy test hoặc k có cấu hình thì dùng ứng dụng mock hoặc bỏ qua init để ko bị crash khi import
        cred_path = settings.FIREBASE_CREDENTIALS_PATH
        if cred_path and os.path.exists(cred_path):
            cred = credentials.Certificate(cred_path)
            
            # Cấu hình tuỳ chọn storage_bucket nếu cần Storage
            options = {}
            if settings.FIREBASE_STORAGE_BUCKET:
                options["storageBucket"] = settings.FIREBASE_STORAGE_BUCKET
                
            firebase_app = firebase_admin.initialize_app(cred, options)
            db = firebase_admin.firestore.client()
            configure(db, prefix="") # prefix="" có thể tùy chỉnh
        else:
            print("WARNING: FIREBASE_CREDENTIALS_PATH không tồn tại hoặc không hợp lệ. Khởi tạo Database sẽ bị lỗi ở môi trường thực tế.")
