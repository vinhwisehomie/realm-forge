---
description: Rule regarding data fetching in the frontend
---

# Data Fetching Architecture

**CRITICAL RULE**: Do not call backend API endpoints for `GET` requests to retrieve data.

To fully leverage Firestore's real-time capabilities, all data fetching and retrieval (`GET` operations) must be implemented by querying Firestore directly from the frontend. Do not make HTTP REST API calls to the backend for data reads. The backend should only be called for mutations or complex server-side actions.
