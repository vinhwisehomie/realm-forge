---
description: Rules for working on the FLAE Agent backend codebase
globs: ["**/*.py", "**/*.toml", "**/*.yml", "**/*.yaml", "**/*.env*", "**/Dockerfile*"]
---

# FLAE Agent Backend — Mandatory Rules

## 🔴 CRITICAL: Read the Coding Guide First

**Before writing ANY code in the backend**, you MUST read the full backend coding guide:

📄 **File:** `backend/docs/backend-coding-guide.md`

This file contains ALL architectural decisions, patterns, and conventions for this project. You MUST follow it strictly.

### Key Principles (Quick Reference)

1. **No GET APIs** — Frontend reads data directly from Firestore via real-time listeners. Backend only handles POST, PATCH, DELETE.
2. **Firedantic Models** — All models inherit from `BaseDocument` (`app/models/base.py`), never from `firedantic.Model` directly.
3. **Schema Pattern** — All schemas inherit from `BaseRequest` or `BaseResponse` (`app/schemas/base.py`), never from `pydantic.BaseModel` directly.
4. **Service Pattern** — All business logic lives in `app/services/`. Services use `@staticmethod` only, no instance state.
5. **Lazy Imports** — Import services inside route handlers to avoid circular imports.
6. **Config** — Use `app.core.config.settings`, never `os.getenv()`.
7. **Auth** — Use `Depends(get_current_user)` for all authenticated endpoints.
8. **Package Manager** — Use `uv`, not pip.
9. **Project Structure** — Follow the structure defined in the coding guide exactly.

## How to Apply

When you receive a task involving backend code:

1. **Read** `backend/docs/backend-coding-guide.md` using `view_file` tool
2. **Understand** the existing patterns in the codebase
3. **Follow** every convention documented in the guide
4. **Validate** your code matches the patterns before presenting it
