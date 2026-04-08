import os
from contextlib import asynccontextmanager
from fastapi import FastAPI

from app.core.config import settings
from app.db.firebase import init_firebase
from app.api.router import router as api_router


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Initialize Firebase & Firedantic on startup
    # Note: Requires correct credentials configured in .env
    try:
        init_firebase()
        print("Firebase & Firedantic initialized successfully.")
    except Exception as e:
        print(f"Warning: Could not initialize Firebase automatically. Ensure credentials are set: {e}")

    yield

    # Cleanup on shutdown (if necessary)
    print("Shutting down Application...")


app = FastAPI(title=settings.app_name, version="1.0.0", lifespan=lifespan)

app.include_router(api_router, prefix="/api/v1")


@app.get("/health")
def health_check():
    return {"status": "ok", "environment": settings.environment}
