from fastapi import APIRouter
from app.api.routes import users
# Khi có thêm routes:
# from app.api.routes import agents, knowledge, world_sources

api_router = APIRouter()

api_router.include_router(users.router, prefix="/users", tags=["users"])
# api_router.include_router(agents.router, prefix="/agents", tags=["agents"])
# api_router.include_router(knowledge.router, prefix="/knowledge", tags=["knowledge"])
# api_router.include_router(world_sources.router, prefix="/world-sources", tags=["world_sources"])
