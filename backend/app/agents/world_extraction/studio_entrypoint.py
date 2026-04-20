"""LangGraph Studio entrypoint cho World Extraction pipeline.

Module này export compiled graph để LangGraph Studio/CLI có thể
khởi động và visualize pipeline mà KHÔNG cần khởi tạo Firebase.

Cách dùng trong LangGraph Studio:
    - graph: app.agents.world_extraction.studio_entrypoint:graph

Input schema (GraphInputState):
    {
        "target_novel": "Đấu Phá Thương Khung"
    }

Output schema (GraphOutputState):
    {
        "approved_entities": [...],
        "needs_review": [...],
        "world_rules": [...],
        "events": [...],
        "entity_registry": {...},
        "category_list": [...],
        "needs_review_count": 0
    }
"""
from __future__ import annotations

import os
import logging
from dotenv import load_dotenv  # type: ignore[import-untyped]

# Load .env trước để GOOGLE_API_KEY có sẵn khi import graph nodes
load_dotenv()

# Chỉ setup Firestore nếu FIREBASE_CREDENTIALS_PATH được set
_firebase_creds = os.getenv("FIREBASE_CREDENTIALS_PATH")
if _firebase_creds and os.path.exists(_firebase_creds):
    try:
        import firebase_admin  # type: ignore[import-untyped]
        from firebase_admin import credentials, firestore  # noqa: F401

        if not firebase_admin._apps:
            cred = credentials.Certificate(_firebase_creds)
            firebase_admin.initialize_app(cred)
            logging.getLogger(__name__).info(
                "Firebase initialized from %s", _firebase_creds
            )
    except Exception as exc:  # noqa: BLE001
        logging.getLogger(__name__).warning(
            "Firebase init skipped (Studio mode): %s", exc
        )


from app.agents.world_extraction.graph import build_extraction_graph  # noqa: E402

# Compiled graph — đây là object mà LangGraph Studio sẽ load
# checkpointer=None → LangGraph Studio/API tự inject checkpointer của platform
graph = build_extraction_graph(checkpointer=None)

__all__ = ["graph"]
