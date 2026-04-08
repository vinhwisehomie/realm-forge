from pydantic_settings import BaseSettings, SettingsConfigDict

class Settings(BaseSettings):
    app_name: str = "Flae Agent Backend"
    environment: str = "development"
    
    # Firebase
    firebase_credentials_path: str = "credentials.json"
    firebase_storage_bucket: str = "your-project.appspot.com"
    
    # Redis / Celery
    redis_url: str = "redis://localhost:6379/0"

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore"
    )

settings = Settings()
