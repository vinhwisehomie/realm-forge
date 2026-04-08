"""
app/api/router.py

Main APIRouter aggregator.
This file ONLY imports and registers per-domain route modules.
No route handlers, no business logic, no schemas defined here.

Mount order matters for OpenAPI tag ordering in /docs.
"""

from fastapi import APIRouter

from app.api.routes import agents, knowledge, users

router = APIRouter()

router.include_router(users.router)
router.include_router(agents.router)
router.include_router(knowledge.router)
