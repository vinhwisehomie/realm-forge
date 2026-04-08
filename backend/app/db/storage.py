from firebase_admin import storage
from datetime import timedelta

def upload_file(local_file_path: str, destination_blob_name: str) -> str:
    """
    Uploads a file to the bucket.
    """
    bucket = storage.bucket()
    blob = bucket.blob(destination_blob_name)
    blob.upload_from_filename(local_file_path)
    
    return blob.public_url

def get_signed_url(blob_name: str, expiration_minutes: int = 60) -> str:
    """
    Generates a signed URL for a blob.
    """
    bucket = storage.bucket()
    blob = bucket.blob(blob_name)
    return blob.generate_signed_url(expiration=timedelta(minutes=expiration_minutes))
