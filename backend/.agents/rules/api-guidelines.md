---
description: Rule regarding API creation for data fetching
---

# Data Fetching Architecture

**CRITICAL RULE**: Do not create or implement `GET` API endpoints for fetching data in the backend.

The application leverages Firestore's real-time capabilities for the frontend. Therefore, all data retrieval (`GET` operations) must be handled by the frontend connecting directly to Firestore. The backend should only expose endpoints for mutations (POST, PUT, DELETE, PATCH), complex server-side processing, or integrations, but **never** for simple data reads.
