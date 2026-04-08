---
description: Workflow for developing backend features in the FLAE Agent project
---

# Backend Development Workflow

## Pre-requisites

Before starting ANY backend development task, follow these steps:

// turbo-all

### Step 1: Read the Backend Coding Guide

Read the full backend coding guide to understand project architecture, patterns, and conventions:

```
view_file backend/docs/backend-coding-guide.md
```

📄 **Path:** `/Users/nguyenhienvinh/projects/flae-agent/backend/docs/backend-coding-guide.md`

### Step 2: Understand the Key Architecture Rules

After reading, confirm you understand:
- **No GET endpoints** — Frontend reads from Firestore directly
- **BaseDocument** pattern for all models
- **BaseRequest/BaseResponse** pattern for all schemas
- **Service layer** contains all business logic
- **Lazy imports** in route handlers
- Use `uv` for package management

### Step 3: Check Existing Code

Before creating new files, check what already exists:
- `backend/app/models/` — existing Firedantic models
- `backend/app/schemas/` — existing API schemas
- `backend/app/services/` — existing services
- `backend/app/api/routes/` — existing route files
- `backend/app/api/router.py` — router aggregator

### Step 4: Implement Following the Guide

- Models → inherit `BaseDocument`
- Schemas → inherit `BaseRequest` / `BaseResponse`
- Routes → WRITE-ONLY (POST, PATCH, DELETE)
- Services → `@staticmethod`, all business logic here
- Always register new routes in `app/api/router.py`

### Step 5: Update API Documentation

Whenever a new API endpoint is created or an existing endpoint is updated, you **MUST** update the API document for the frontend team:
- **Reference Path:** `backend/docs/api-document.md`
- Include the endpoint path, method (POST, PATCH, DELETE), request payload, expected response, and error responses.

### Step 6: Verify

- Ensure no circular imports
- Ensure no GET endpoints for data reading
- Ensure all endpoints are authenticated
- Run the app to verify: `cd backend && uv run python main.py`
