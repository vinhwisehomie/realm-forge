from firebase_admin import storage
from typing import Optional

def upload_file(local_path: str, destination_blob_name: str) -> Optional[str]:
    """Uploads a file to the bucket."""
    try:
        bucket = storage.bucket()
        blob = bucket.blob(destination_blob_name)
        blob.upload_from_filename(local_path)
        # Sinh URL truy cập qua API
        blob.make_public()
        return blob.public_url
    except Exception as e:
        print(f"Lỗi upload storage: {e}")
        return None
