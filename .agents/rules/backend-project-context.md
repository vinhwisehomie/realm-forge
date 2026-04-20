---
trigger: glob
globs: backend/
---

# Project Context: RealmForge Backend

**Last Updated**: 2026-04-14
**Updated By**: Feature initial-research

## Project Identity

- **Name**: RealmForge Backend
- **Type**: web-app
- **Purpose**: Backend API for RealmForge, an AI-native interactive storytelling platform
- **Domain**: AI Storytelling

## Technology Stack

### Languages & Versions
- Python: >=3.12

### Frameworks & Libraries
- FastAPI: >=0.135.3
- Celery: >=5.6.3
- Firedantic: >=0.12.0
- LangChain: >=1.2.15
- LangGraph: >=1.1.6
- Graphiti: >=0.1.13
- LangChain Google GenAI: >=4.2.1
- Pydantic Settings: >=2.13.1
- Uvicorn: >=0.44.0

### Storage
- Firebase Admin: >=7.4.0 (Firestore, Storage)
- Redis: >=7.4.0

### Testing
- [Test Framework]: [Version]

## Project Structure

```
.
├── app
│   ├── api
│   │   ├── router.py
│   │   └── routes
│   │       └── users.py
│   ├── core
│   │   ├── config.py
│   │   └── security.py
│   ├── db
│   │   ├── firebase.py
│   │   └── storage.py
│   ├── models
│   │   ├── base.py
│   │   └── user.py
│   ├── schemas
│   │   ├── base.py
│   │   └── user.py
│   ├── services
│   │   └── user_service.py
│   └── worker
│       ├── celery_app.py
│       └── tasks.py
├── tests
├── .agents
├── Dockerfile
├── main.py
├── pyproject.toml
├── README.md
├── uv.lock
├── .env.example
└── .env
```

## API Surface

| Method | Path | Purpose |
|--------|------|---------|
| GET | `/health` | Health Check and environment status |
| GET | `/api/v1/users/me` | Lấy thông tin cá nhân của bản thân qua Token |
| PATCH | `/api/v1/users/me` | Cập nhật thông tin cấu hình cá nhân |

## Runtime Dependency Graph

```
Browser/Client → FastAPI (Uvicorn :8000) → Firebase Auth / Firestore
FastAPI → Redis :6379 ← Celery Worker (main-queue)
```

- **Uvicorn (:8000)**: Main asynchronous web server running FastAPI.
- **Redis (:6379)**: Message broker and result backend for Celery.
- **Celery Worker**: Background task processor listening to Redis queues.
- **Firebase/Firestore**: Master user database and document storage.

## Local Dev Runbook

1. Install UV and dependencies: `uv sync` (or wait for automatic loading if using VSCode extension)
2. Ensure Firebase credentials exist at path defined in `.env`
3. Start Redis Server (e.g. `docker run -d -p 6379:6379 redis`)
4. Start Celery worker: `uv run celery -A app.worker.celery_app worker --loglevel=info`
5. Start main server: `uv run main.py` or (if standard) `uv run uvicorn main:app --reload`
6. Access Swagger UI at `http://localhost:8000/docs`

## Data Model Overview

### Entities (Cross-Feature)
- **User** (Firestore collection: `users`):
  - Purpose: Represent authenticated user data.
  - Key fields: `uid` (str), `email` (str), `display_name` (str), `photo_url` (str), `role` (str), `is_active` (bool), `last_login` (datetime)
  - Relationships: Base entity for the application.

### Tool Definitions
- Not heavily populated yet. No `tools.yaml` database tool definitions discovered initially.

## Domain Glossary

| Term | Definition |
|------|-----------|
| **Firedantic** | ORM library used for Firebase Firestore to provide Pydantic-like models |
| **RealmForge** | AI-native interactive storytelling platform |
| **Worker** | Background task processing using Celery to handle long-running generative tasks |
| **LangChain/LangGraph** | AI Orchestration and Agent workflow framework |
| **Graphiti** | Entity and Temporal memory system for agents |

## External Integrations

- **Firebase**: Database and Authentication
  - Authentication: Firebase Auth via Token (used in `get_current_user` dependency)
  - Endpoints: Firestore / Storage buckets
- **Google Generative AI**: Gemini models for AI world generation and tasks
  - Integration: via `langchain-google-genai`
  - Authentication: API Key (`GOOGLE_API_KEY`)

## Development Workflow

- **Branch Strategy**: Feature branches numbered `###-feature-name`
- **Dependency Management**: Uses `uv` (requires `>=3.12` and manages `uv.lock`)
- **Build Command**: Standard `uv sync`
- **Test Command**: Executed via standard pytest (in `tests/` folder)

## Architecture Patterns

- **Code Organization**: Feature-based modular FastAPI structure (e.g. `app.api.routes`, `app.services`, `app.models`, `app.schemas`, `app.core`, `app.worker`).
- **Database Access**: Active Record / Document Model approach using `Firedantic`.
- **Background Tasks**: Offloaded to Celery connecting to Redis.
- **Error Handling**: Raised via `HTTPException` directly in routes/services.
- **Configuration**: Uses Pydantic settings (`app.core.config.py`) via `.env` file.

## Recent Features

- Clean setup: Basic FastAPI, Firebase integrations.
- User management: Routes for getting and updating user profile.
- Background tasks: Basic Celery setup with Redis.

## Configuration

- **Config Files**: `.env.example`, `app/core/config.py`

### Environment Variable Dependency Chain

| Variable | Consumed By | What Breaks If Missing |
|----------|-------------|----------------------|
| `FIREBASE_CREDENTIALS_PATH` | Firebase initialization | App/Backend fails to start / connect to Firebase |
| `FIREBASE_STORAGE_BUCKET` | Firebase storage | Unable to store/retrieve files |
| `GOOGLE_API_KEY` | Generative AI models | Agent / GenAI capabilities will fail |
| `REDIS_URL` | Celery / Redis | Background tasks/queues will fail |
| `APP_NAME` | API Docs / Config | Minor display issue |
| `ENVIRONMENT` | Core config | Environment-specific logic |

## Known Constraints

- None documented yet.

<!-- MANUAL ADDITIONS START -->
<!-- Add any manual context below this line -->
<!-- MANUAL ADDITIONS END -->
