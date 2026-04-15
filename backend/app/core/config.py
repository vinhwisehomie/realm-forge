from pydantic_settings import BaseSettings
from functools import lru_cache

class Settings(BaseSettings):
    """Application settings."""
    APP_NAME: str = "RealmForge API"
    ENVIRONMENT: str = "development"
    
    # Firebase
    FIREBASE_CREDENTIALS_PATH: str
    FIREBASE_STORAGE_BUCKET: str = ""
    
    # Redis & Celery
    REDIS_URL: str = "redis://localhost:6379/0"
    
    # LLM
    GOOGLE_API_KEY: str = ""
    
    API_V1_STR: str = "/api/v1"

    class Config:
        env_file = ".env"
        extra = "ignore"

@lru_cache()
def get_settings() -> Settings:
    return Settings()
