<!--
Sync Impact Report:
- Version change: 1.0.0 -> 1.1.0
- Modified principles:
  - V. Defined Tech Stack Exclusivity -> Added Celery + Redis for background tasks
- Added sections: None
- Removed sections: None
- Templates requiring updates:
  - ✅ .specify/templates/plan-template.md
- Follow-up TODOs: None
-->
# RealmForge Constitution

## Core Principles

### I. AI-Native Story Experience First
The product must function as an immersive text game, story engine, and AI-native novel publishing platform. Interactions must maintain internal logic, a clear timeline, and character memories with progressive relationships. Every user choice MUST leave a lasting trace on the story world.

### II. Direct Firestore Reads (No GET APIs)
To leverage Firestore's realtime database capabilities, the backend MUST NOT implement GET APIs for data retrieval. The client application MUST read data directly from Firestore.

### III. Clean Code Standards
Both frontend and backend codebases MUST adhere to clean code principles. Complexity must be justified, and code must be maintainable, readable, and well-structured.

### IV. Strict Test Coverage
Unit tests are mandatory for every new feature. Overall test coverage MUST always exceed 75%. The Red-Green-Refactor cycle should be followed to ensure high-quality software delivery.

### V. Defined Tech Stack Exclusivity
The project MUST strictly use the agreed-upon technology stack:
- Frontend: Angular + Tailwind CSS
- Backend: FastAPI, LangGraph, LangChain (for agents)
- Background Tasks: Celery + Redis
- Database & Auth: Firebase Firestore and Firebase Authentication

## Project Context

RealmForge is not just an AI chat interface; it's a living novel world where users step into a persistent universe shaped by their actions.

## Development Workflow

All features must be specified, planned, and reviewed against this constitution before implementation.
- Backend logic should focus on state mutation, agent reasoning, and complex updates.
- Frontend logic should handle real-time subscriptions and UI responsiveness.

## Governance

All Pull Requests and code reviews MUST verify compliance with these rules. Any architectural deviation (e.g., adding a backend GET API or introducing a new database) requires an amendment to this constitution.

**Version**: 1.1.0 | **Ratified**: 2026-04-20 | **Last Amended**: 2026-04-20
