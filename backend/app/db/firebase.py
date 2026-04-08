import os
import firebase_admin
from firebase_admin import credentials, firestore
import firedantic

from app.core.config import settings

def init_firebase():
    """
    Initializes the Firebase Admin SDK and configures Firedantic.
    """
    # Prefer Application Default Credentials if file doesn't exist
    if os.path.exists(settings.firebase_credentials_path):
        cred = credentials.Certificate(settings.firebase_credentials_path)
    else:
        # Fallback to default credentials (useful for Cloud Run / GCP)
        cred = credentials.ApplicationDefault()
    
    # Initialize the app if it hasn't been initialized yet
    try:
        firebase_app = firebase_admin.get_app()
    except ValueError:
        firebase_app = firebase_admin.initialize_app(cred, {
            'storageBucket': settings.firebase_storage_bucket
        })

    # Initialize Firestore client
    db = firestore.client(app=firebase_app)
    
    # Configure Firedantic to use the db client
    firedantic.configure(db)
    
    return db
