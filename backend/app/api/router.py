from fastapi import APIRouter
from app.api.routes import users, world_extraction, worlds

api_router = APIRouter()

api_router.include_router(users.router, prefix="/users", tags=["users"])
api_router.include_router(
    world_extraction.router,
    prefix="/extract",
    tags=["extraction"],
)
api_router.include_router(
    worlds.router,
    prefix="/worlds",
    tags=["worlds"],
)
