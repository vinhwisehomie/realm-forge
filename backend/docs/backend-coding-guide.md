# FLAE Agent Backend — Coding Guidelines

FastAPI application powering the AI virtual employee ecosystem for Vietnamese SMBs. Product context: `docs/Design_prd.md`

## ⚠️ Core Architecture Principle: No GET APIs

**The frontend reads data directly from Firestore** using real-time listeners (`onSnapshot`). The backend **DOES NOT implement GET endpoints** for data retrieval.

The backend is only responsible for:
- **Write operations** — `POST` (create), `PATCH` (update), `DELETE` (soft-delete)
- **Business logic & validation** — ownership checks, quota limits, input validation
- **Side effects** — triggering Celery tasks, sending notifications, handling file uploads
- **Complex operations** — aggregate writes, transactions, batch operations

> **IMPORTANT:** If an endpoint only reads data from Firestore and returns it → **DO NOT create that endpoint**. The frontend will use the Firestore SDK directly.

## Tech Stack

- **Framework:** FastAPI (async, lifespan-based startup)
- **ORM / ODM:** Firedantic (Pydantic models → Firestore)
- **Database:** Firebase Firestore (primary) + Cloud Storage (file uploads)
- **Auth:** Firebase Auth (JWT via `firebase-admin`)
- **Background Tasks:** Celery + Redis
- **Config:** `pydantic-settings` with `.env`
- **Package Manager:** `uv` · **Runtime:** Python ≥ 3.11

## Project Structure

```
backend/
├── main.py                  # FastAPI app factory, lifespan, router mount
├── pyproject.toml           # Dependencies (managed by uv)
├── uv.lock                  # Lockfile (do not edit)
├── .env / .env.example
├── docker-compose.yml       # Local Redis for Celery
└── app/
    ├── api/
    │   ├── router.py        # Main APIRouter aggregator (include_router only)
    │   └── routes/          # One file per feature domain (WRITE-ONLY endpoints)
    │       ├── users.py     # POST/PATCH/DELETE only — no GET
    │       ├── agents.py    # POST/PATCH/DELETE only — no GET
    │       └── knowledge.py # POST/DELETE + file upload — no GET
    ├── core/
    │   ├── config.py        # pydantic-settings Settings singleton
    │   ├── security.py      # Firebase JWT verification dependency
    │   └── dependencies.py  # Reusable FastAPI Depends
    ├── db/
    │   ├── firebase.py      # Firebase Admin init + Firedantic configure
    │   └── storage.py       # Cloud Storage helpers
    ├── models/
    │   ├── base.py          # ← BaseDocument (inherit this, not firedantic.Model)
    │   ├── user.py
    │   ├── agent_config.py
    │   └── knowledge_item.py
    ├── schemas/
    │   ├── base.py          # ← BaseRequest, BaseResponse, Pagination, Error schemas
    │   ├── user.py
    │   ├── agent.py
    │   └── knowledge.py
    ├── services/
    │   ├── user_service.py
    │   ├── agent_service.py
    │   └── knowledge_service.py
    └── worker/
        ├── celery_app.py
        └── tasks.py
```

### Structure Rules

1. **No circular imports.** Flow: `main → api → services → models/db`. Never import `api/` inside `models/` or `services/`.
2. **`app/api/`** — ONLY routers for **write operations** (POST, PATCH, DELETE). No GET endpoints for data reading. No business logic.
3. **`app/services/`** — ALL business logic. Never import FastAPI or router objects here.
4. **`app/models/`** — ONLY `BaseDocument` subclasses (one file per Firestore collection).
5. **`app/schemas/`** — ONLY `BaseRequest` / `BaseResponse` subclasses for API validation.
6. **`app/core/`** — cross-cutting singletons (config, security, deps). Importable by any layer.
7. **`app/db/`** — Firebase SDK wrappers only. No business logic.
8. **`app/worker/`** — Celery tasks. Delegate logic to `services/`.

## Naming Conventions

| Item | Convention | Example |
|:-----|:-----------|:--------|
| Files | `snake_case.py` | `agent_config.py` |
| Classes | `PascalCase` | `AgentConfig`, `UserCreate` |
| Functions / Methods | `snake_case` | `get_by_uid()` |
| API path segments | `kebab-case` | `/api/v1/agent-configs` |
| Firestore collections | `snake_case` | `agent_configs` |
| Storage paths | `users/{uid}/{feature}/{filename}` | `users/abc/knowledge/file.pdf` |
| Env variables | `UPPER_SNAKE_CASE` | `FIREBASE_CREDENTIALS_PATH` |
| Celery task names | `app.worker.tasks.{name}` | `app.worker.tasks.ingest_document` |

## Base Model Pattern (BaseDocument)

All Firedantic models **MUST** inherit from `BaseDocument` (`app/models/base.py`).

| Feature | Detail |
|:--------|:-------|
| `created_at` | UTC datetime (timezone-aware), auto-set on first save |
| `updated_at` | UTC datetime, `None` until first update |
| `is_active` | Soft-delete flag (default `True`) |
| `stamp_updated()` | Sets `updated_at` to now — call before manual `save()` |
| `update_fields(**kwargs)` | Bulk-update fields + auto-stamp + persist |
| `soft_delete()` | Sets `is_active=False` + stamp + persist |
| `to_dict()` | `model_dump()` alias for serialisation |

```python
# app/models/base.py  (excerpt)
from datetime import datetime, timezone
from typing import Any, Optional
from firedantic import Model
from pydantic import Field

def _utcnow() -> datetime:
    return datetime.now(tz=timezone.utc)

class BaseDocument(Model):
    __collection__: str = ""   # MUST be overridden in every subclass
    created_at: datetime = Field(default_factory=_utcnow)
    updated_at: Optional[datetime] = None
    is_active: bool = True

    def stamp_updated(self) -> None: ...
    def update_fields(self, **kwargs: Any) -> None: ...
    def soft_delete(self) -> None: ...
    def to_dict(self) -> dict[str, Any]: ...
```

**Rules:**
- Import from `app.models.base`, **never** `firedantic` directly.
- Always set `__collection__` as `snake_case`.
- **Never** redefine `created_at`, `updated_at`, `is_active` in subclasses.
- Call `stamp_updated()` before manual `save()` after initial creation.
- Use `soft_delete()` over hard `.delete()` unless explicitly required.

## Model Pattern (Firedantic)

```python
# app/models/agent_config.py
from typing import Optional
from pydantic import Field
from app.models.base import BaseDocument

class AgentConfig(BaseDocument):
    __collection__ = "agent_configs"
    # Do NOT redefine created_at, updated_at, is_active
    user_id: str = Field(description="Owner's Firebase Auth UID")
    agent_type: str = Field(description="One of: chat, voice, analyst, growth")
    display_name: str
    config: dict = Field(default_factory=dict)

    # NOTE: No get_by_user / list queries needed — frontend reads via Firestore real-time.
    # Only add query helpers here if they are needed by WRITE service methods
    # (e.g. checking duplicates before create, validating ownership before update/delete).

    @classmethod
    def get_by_user_and_type(cls, user_id: str, agent_type: str) -> Optional["AgentConfig"]:
        """Used internally by AgentService.create() to check duplicates."""
        results = cls.find(user_id=user_id, agent_type=agent_type)
        return results[0] if results else None
```

**Rules:**
- Inherit from `BaseDocument` only — never `firedantic.Model` or `pydantic.BaseModel`.
- Set `__collection__` explicitly (`snake_case`).
- Add classmethod query helpers (`get_by_*`) on the model **only if needed by write service methods** (e.g. ownership checks, duplicate detection). Do NOT add query helpers for read-only use cases — frontend reads directly from Firestore.

## Base Schema Pattern (BaseRequest / BaseResponse)

All API schemas **MUST** inherit from `BaseRequest` or `BaseResponse` (`app/schemas/base.py`).

| Class | Purpose | Key config |
|:------|:--------|:-----------|
| `BaseRequest` | Input schemas (Create / Update / Patch) | `str_strip_whitespace`, `extra="ignore"` |
| `BaseResponse` | Output schemas (for write confirmations) | `from_attributes=True`, `populate_by_name=True` |
| `ErrorResponse` | Standard error envelope | `detail`, `code`, `errors` |
| `IDResponse` | Minimal creation response | `id` |
| `StatusResponse` | Minimal status response | `status`, `message`, `data` |

> **Note:** `PaginationParams` and `PaginatedResponse[T]` are still available in `base.py` but rarely used since the frontend reads data directly from Firestore. Only use them if the backend needs to return processed/aggregated data that the frontend cannot compute on its own.

**Rules:**
- Import from `app.schemas.base`, **never** `pydantic` directly in schema files.
- Response schemas for write endpoints should be minimal (`IDResponse`, `StatusResponse`). The frontend will receive new data via Firestore real-time listeners.
- Use `ErrorResponse` in exception handlers for consistent error shape.
- Never define `class Config: from_attributes = True` — already set in `BaseResponse`.

## Schema Pattern (API Request/Response)

```python
# app/schemas/agent.py
from typing import Optional
from pydantic import Field
from app.schemas.base import BaseRequest, IDResponse

class AgentConfigCreate(BaseRequest):
    agent_type: str = Field(..., pattern="^(chat|voice|analyst|growth)$")
    display_name: str = Field(..., min_length=1, max_length=100)
    config: dict = Field(default_factory=dict)

class AgentConfigUpdate(BaseRequest):
    display_name: Optional[str] = Field(None, min_length=1, max_length=100)
    is_active: Optional[bool] = None
    config: Optional[dict] = None

# NOTE: No AgentConfigResponse needed for GET endpoints.
# Write endpoints return minimal responses (IDResponse / StatusResponse).
# Frontend reads full data via Firestore real-time listeners.
```

**Rules:**
- Suffix request schemas: `Create`, `Update`, `Patch`.
- Write endpoints return `IDResponse` or `StatusResponse` — the frontend will automatically receive new data via Firestore `onSnapshot`.
- Use `Field(...)` with validators (`pattern`, `min_length`, etc.) for input validation.
- No need to create detailed `*Response` schemas for reads — the frontend reads directly from Firestore.

## Router Pattern

Each feature domain lives in its own file under `app/api/routes/`. `app/api/router.py` is a **pure aggregator** — it only imports and registers sub-routers. No handlers, schemas, or logic go in `router.py`.

> **IMPORTANT:** Router files only contain **write endpoints** (POST, PATCH, DELETE). **DO NOT create GET endpoints** — the frontend reads directly from Firestore.

```python
# app/api/router.py  — pure aggregator, nothing else
from fastapi import APIRouter
from app.api.routes import agents, knowledge, users

router = APIRouter()
router.include_router(users.router)
router.include_router(agents.router)
router.include_router(knowledge.router)
```

```python
# app/api/routes/agents.py  — WRITE-ONLY endpoints
from fastapi import APIRouter, Depends, status
from app.core.security import get_current_user
from app.schemas.agent import AgentConfigCreate, AgentConfigUpdate
from app.schemas.base import IDResponse, StatusResponse

router = APIRouter(prefix="/agents", tags=["agents"])

# ❌ NO GET endpoints — frontend reads via Firestore onSnapshot

@router.post("/", response_model=IDResponse, status_code=status.HTTP_201_CREATED)
def create_agent(payload: AgentConfigCreate, current_user: dict = Depends(get_current_user)):
    from app.services.agent_service import AgentService
    return AgentService.create(current_user["uid"], payload)

@router.patch("/{agent_id}", response_model=StatusResponse)
def update_agent(agent_id: str, payload: AgentConfigUpdate, current_user: dict = Depends(get_current_user)):
    from app.services.agent_service import AgentService
    return AgentService.update(current_user["uid"], agent_id, payload)

@router.delete("/{agent_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_agent(agent_id: str, current_user: dict = Depends(get_current_user)):
    from app.services.agent_service import AgentService
    AgentService.soft_delete(current_user["uid"], agent_id)
```

**Rules:**
- One file per domain in `app/api/routes/`. Filename = domain name (e.g. `agents.py`, `users.py`).
- Each route file defines exactly one `APIRouter` with matching `prefix` and `tags`.
- **DO NOT write GET endpoints.** The frontend reads data from Firestore real-time listeners.
- Import services **lazily inside each handler** (`from app.services.x import X`) to avoid circular imports.
- Always use `response_model`. Always use `Depends(get_current_user)` for auth endpoints.
- Write endpoints return `IDResponse` (create) or `StatusResponse` (update). Use `204` for deletion.
- `router.py` contains **only** `include_router()` calls — nothing else.

## Service Pattern

Services only contain **write logic**. No need for `list_by_user()` or query methods for reads — the frontend reads directly from Firestore.

```python
# app/services/agent_service.py
from fastapi import HTTPException, status
from app.models.agent_config import AgentConfig
from app.schemas.agent import AgentConfigCreate
from app.schemas.base import IDResponse, StatusResponse

class AgentService:
    # ❌ NO list_by_user() — frontend reads via Firestore real-time

    @staticmethod
    def _get_owned(user_id: str, agent_id: str) -> AgentConfig:
        """Internal helper: fetch + verify ownership. Used by update/delete."""
        agent = AgentConfig.get_by_id(agent_id)
        if not agent or agent.user_id != user_id:
            raise HTTPException(status.HTTP_404_NOT_FOUND, "Agent not found.")
        return agent

    @staticmethod
    def create(user_id: str, payload: AgentConfigCreate) -> IDResponse:
        agent = AgentConfig(user_id=user_id, **payload.model_dump())
        agent.save()
        return IDResponse(id=agent.id)

    @staticmethod
    def update(user_id: str, agent_id: str, payload: AgentConfigCreate) -> StatusResponse:
        agent = AgentService._get_owned(user_id, agent_id)
        agent.update_fields(**payload.model_dump(exclude_none=True))
        return StatusResponse(status="updated", message="Agent updated successfully.")

    @staticmethod
    def soft_delete(user_id: str, agent_id: str) -> None:
        AgentService._get_owned(user_id, agent_id).soft_delete()
```

**Rules:**
- `@staticmethod` methods only — no instance state.
- ALL validation and business rules live here.
- **Do not write read-only methods** (list, get) — the frontend reads from Firestore.
- Internal ownership check methods should use a `_` prefix (e.g. `_get_owned()`).
- Raise `HTTPException` for known error cases.

## Celery Task Pattern

```python
# app/worker/tasks.py
from app.worker.celery_app import celery_app

@celery_app.task(name="app.worker.tasks.ingest_document")
def ingest_document(data: dict) -> dict:
    from app.services.knowledge_service import KnowledgeService  # lazy import
    result = KnowledgeService.process_document(data["user_id"], data["file_path"])
    return {"status": "success", "items_created": result}
```

**Rules:**
- Set `name` explicitly matching the module path.
- Lazy-import services inside task body to avoid circular imports at boot.
- Tasks receive and return `dict` only (JSON-serializable).

## Security & Auth

```python
# Usage: current_user: dict = Depends(get_current_user)
# Returned dict: uid, email, email_verified, ...
```

- Never access Firebase Admin SDK directly from routes/services for auth.
- Extract `uid` via `current_user["uid"]`.
- All endpoints MUST be authenticated unless explicitly marked public.

## Config & Environment

```python
# from app.core.config import settings
```

- All config from `app/core/config.py` via `pydantic-settings`. Never use `os.getenv()`.
- Add new vars to `Settings` class **and** `.env.example`.

## Firebase Rules

- **Never initialize Firebase outside `app/db/firebase.py`.** Called once in `main.py` lifespan.
- Firestore collections: `snake_case` (e.g. `agent_configs`, `knowledge_items`).
- Storage paths: `users/{uid}/{feature}/{filename}` (e.g. `users/abc123/knowledge/catalog.pdf`).