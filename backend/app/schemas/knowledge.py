"""
app/schemas/knowledge.py

Request schemas for the Knowledge Base domain (write operations only).

NOTE: No Response schemas needed — frontend reads knowledge data directly
from Firestore via real-time listeners (onSnapshot).
Write endpoints return IDResponse / StatusResponse from base.py.
"""

# Currently no additional request schemas needed.
# File upload uses UploadFile directly.
# Future: Add KnowledgeItemCreate schema if manual creation is supported.
