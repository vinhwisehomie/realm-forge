---
description: Workflow for developing frontend features in the FLAE Agent project
---

# Frontend Development Workflow

## Pre-requisites

Before starting ANY frontend development task, follow these steps:

// turbo-all

### Step 1: Read the Frontend Coding Guide

Read the full frontend coding guide to understand project architecture, patterns, and conventions:

```
view_file frontend/docs/frontend-coding-guide.md
```

📄 **Path:** `/Users/nguyenhienvinh/projects/flae-agent/frontend/docs/frontend-coding-guide.md`

### Step 2: Understand the Key Architecture Rules

After reading, confirm you understand:
- **Firestore Real-time First** — read data via `collectionData` / `docData`, NO backend GET APIs
- **Standalone components only** — no NgModules
- **Angular Signals** — `signal()`, `computed()`, `input()`, `output()`, `inject()`
- **NgRx SignalStore** — for global/complex state
- **ChangeDetectionStrategy.OnPush** — always
- **TailwindCSS v4** — design tokens via `@theme` in `src/styles.css`
- **Lazy-loaded features** — `loadComponent` / `loadChildren`

### Step 3: Check Existing Code

Before creating new files, check what already exists:
- `frontend/src/app/core/services/` — existing singleton services
- `frontend/src/app/core/store/` — global stores (auth.store.ts)
- `frontend/src/app/shared/components/` — reusable UI components
- `frontend/src/app/features/` — existing feature modules
- `frontend/src/app/app.routes.ts` — route definitions
- `frontend/src/styles.css` — TailwindCSS v4 theme tokens

### Step 4: Check API Documentation for Data Writes

If your feature requires writing data to the database (POST, PATCH, DELETE operations), you **MUST** read the API document to understand the endpoint requirements:

```
view_file backend/docs/api-document.md
```

📄 **Path:** `/Users/nguyenhienvinh/projects/flae-agent/backend/docs/api-document.md`

### Step 5: Implement Following the Guide

- Components → `standalone: true`, `OnPush`, `inject()`, `input()` / `output()`
- State → Tier 1 (local signals) → Tier 2 (service + signals) → Tier 3 (NgRx SignalStore)
- Data reads → `FirestoreService.collection$()` / `doc$()`
- Data writes → `ApiService` (POST/PATCH/DELETE only)
- Styling → TailwindCSS utility classes, design tokens from `@theme`
- Routes → lazy-load via `loadComponent` / `loadChildren`
- Register new feature routes in `app.routes.ts`

### Step 6: Verify

- Ensure no NgModules created
- Ensure no GET API calls to backend for data reading
- Ensure all components use OnPush + Signals
- Ensure proper lazy-loading in routes
- Build and serve: `cd frontend && npm run start`
