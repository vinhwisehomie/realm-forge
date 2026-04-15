from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
import uvicorn

from app.core.config import get_settings
from app.db.firebase import init_firebase
from app.api.router import api_router

settings = get_settings()

@asynccontextmanager
async def lifespan(app: FastAPI):
    """Lifespan event cho startup và shutdown ứng dụng"""
    # Khởi tạo firebase và database (Firedantic)
    init_firebase()
    yield
    # Cleanup logic (if any) here
    pass

app = FastAPI(
    title=settings.APP_NAME,
    version="0.1.0",
    description="FLAE Agent / RealmForge Backend",
    lifespan=lifespan
)

# Cấu hình CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Setup app routes - Tự động có url dạng /api/v1/...
app.include_router(api_router, prefix=settings.API_V1_STR)

@app.get("/health")
async def health_check():
    return {"status": "ok", "environment": settings.ENVIRONMENT}

if __name__ == "__main__":
    # Để có thể gọi bằng 'uv run main.py' từ thư mục chứa pyproject.toml khi cd vào backend
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
