# Kiến Trúc Multi-Agent System v2 — Tổng Quan

## Mục Tiêu

Tách prompt monolithic (~54K ký tự) thành 8 agents chuyên biệt, sử dụng **LangGraph/LangChain** làm orchestration framework và **Graph RAG** (Knowledge Graph) làm data layer trung tâm.

---

## Sơ Đồ Kiến Trúc

```
┌──────────────────────────────────────────────────────────┐
│                    ORCHESTRATION LAYER                     │
│                     (LangGraph StateGraph)                 │
│                                                            │
│  ┌─────────────────────────────────────────────────────┐  │
│  │            🎬 DIRECTOR AGENT (Entry Node)            │  │
│  │  Nhận input → Query context → Dispatch → Compose     │  │
│  └───────────┬──────────────────────────────┬───────────┘  │
│              │                              │              │
│     ┌────────▼────────┐          ┌─────────▼──────────┐   │
│     │ 📚 MEMORY & RAG │◄────────►│   Knowledge Graph  │   │
│     │    AGENT         │          │   (Graph RAG DB)   │   │
│     └────────┬────────┘          └────────────────────┘   │
│              │                                             │
│  ┌───────────┼───────────────────────────────────────┐    │
│  │           │   CONTENT GENERATION LAYER             │    │
│  │  ┌────────▼────────┐  ┌────────────────────────┐  │    │
│  │  │ ✍️ NARRATOR      │  │ 🎭 NPC ACTOR           │  │    │
│  │  │    AGENT         │  │    AGENT                │  │    │
│  │  └────────┬────────┘  └────────┬───────────────┘  │    │
│  └───────────┼────────────────────┼───────────────────┘    │
│              │                    │                         │
│  ┌───────────┼────────────────────┼───────────────────┐    │
│  │           │   WORLD SIMULATION LAYER               │    │
│  │  ┌────────▼────────┐  ┌────────▼───────────────┐  │    │
│  │  │ 🌍 WORLD SIM     │  │ ⏳ TIME & EVENT        │  │    │
│  │  │    AGENT         │  │    AGENT                │  │    │
│  │  └────────┬────────┘  └────────┬───────────────┘  │    │
│  └───────────┼────────────────────┼───────────────────┘    │
│              │                    │                         │
│  ┌───────────┼────────────────────┼───────────────────┐    │
│  │           │   VALIDATION LAYER                     │    │
│  │  ┌────────▼────────────────────▼───────────────┐  │    │
│  │  │ 🏭 TAG FACTORY AGENT                        │  │    │
│  │  │    (Serialize + Validate format)              │  │    │
│  │  └────────────────────┬───────────────────────┘  │    │
│  │                       │                           │    │
│  │  ┌────────────────────▼───────────────────────┐  │    │
│  │  │ 🔍 AUDITOR AGENT                           │  │    │
│  │  │    (Final QA check)                          │  │    │
│  │  └────────────────────────────────────────────┘  │    │
│  └────────────────────────────────────────────────────┘    │
└──────────────────────────────────────────────────────────┘
```

---

## LangGraph Workflow — Luồng Xử Lý Mỗi Lượt Chơi

### Bước 1: Director Nhận Input
```
Player Input → Director Agent
```

### Bước 2: Truy Xuất Context từ Graph RAG
```
Director → Memory & RAG Agent → Knowledge Graph
         ← Subgraph liên quan (NPCs in scene, statuses, memories...)
```

### Bước 3: Phân Tích & Dispatch (Song Song)
```
Director phân tích intent → dispatch đồng thời cho:
  ├── Narrator Agent      (viết truyện kể)
  ├── NPC Actor Agent     (quyết định hành vi NPC)
  ├── World Simulator     (cập nhật state thế giới)
  └── Time & Event Agent  (nếu có time-skip)
```

### Bước 4: Tổng Hợp → Tag Factory
```
Tất cả outputs → Tag Factory Agent
  → Serialize thành thẻ lệnh chuẩn
  → Kiểm tra format, bảo toàn danh xưng
```

### Bước 5: Kiểm Tra Chất Lượng
```
Tag Factory output → Auditor Agent
  → Pass ✅ → Director compose final response
  → Fail ❌ → Quay lại Tag Factory (tối đa 2 lần retry)
```

### Bước 6: Persist & Response
```
Director compose final response → Player
Tag Factory mutations → Memory Agent → Update Knowledge Graph
```

---

## LangGraph State Schema

```python
from typing import TypedDict
from langgraph.graph import StateGraph, END

class GameState(TypedDict):
    # === INPUT ===
    player_input: str
    game_settings: dict          # allowNsfw, narrator_style, setting, etc.

    # === GRAPH RAG CONTEXT (Memory Agent populates) ===
    graph_context: dict          # Full subgraph snapshot
    npcs_in_scene: list[dict]    # NPCs hiện diện tại địa điểm
    player_status: list[dict]    # Buff/debuff/injury đang active
    player_inventory: list[dict] # Vật phẩm trong balo
    player_skills: list[dict]    # Kỹ năng đã học
    recent_memories: list[dict]  # 5 ký ức gần nhất
    world_time: dict             # {year, month, day, hour, minute}
    current_location: str        # Địa điểm hiện tại

    # === AGENT OUTPUTS ===
    director_analysis: dict      # Intent, feasibility, pacing
    narration_text: str          # Văn bản truyện kể
    npc_actions: list[dict]      # Hành vi/thoại NPC
    world_mutations: list[dict]  # Thay đổi state thế giới
    time_events: list[dict]      # Sự kiện thời gian

    # === VALIDATION ===
    raw_tags: list[str]          # Thẻ lệnh đã serialize
    audit_result: dict           # {passed: bool, errors: list}
    retry_count: int             # Tối đa 2 lần retry

    # === FINAL OUTPUT ===
    final_response: str          # Phản hồi cuối cùng cho player
    graph_mutations: list[dict]  # Mutations cần persist vào Graph
```

---

## Graph RAG — Knowledge Graph Schema

### Node Types (Đỉnh)

| Node Type | Thuộc tính chính |
|---|---|
| `Player` | name, personality, currentLocation |
| `NPC` | name, description, personality, boundaries, goal, beliefs, isInScene, playerCallsNPC, npcCallsPlayer |
| `Location` | name, description, isDestroyed |
| `Item` | name, description, type, usable, consumable, uses |
| `Skill` | name, level, description, type, tags |
| `Status` | name, description, type, duration, effects, source, group, appliedAt |
| `Memory` | content, turn, timestamp, importance, type |
| `WorldEvent` | name, status, outcome |
| `Title` | name, description, scope, faction, tone, effect |
| `Encyclopedia` | keywords, content |
| `WorldTime` | year, month, day, hour, minute |
| `Plan` | steps[], status |

### Edge Types (Cạnh)

| Edge | From → To | Properties |
|---|---|---|
| `FEELS_TOWARD` | NPC → Player hoặc NPC → NPC | emotion, level, reason |
| `REMEMBERS` | NPC → Memory | — |
| `HAS_PLAN` | NPC → Plan | — |
| `LOCATED_AT` | NPC/Player → Location | — |
| `OWNS` | Player → Item | — |
| `HAS_SKILL` | Player → Skill | — |
| `AFFECTED_BY` | Player → Status | — |
| `TRIGGERED` | WorldEvent → Memory | — |
| `OCCURRED_AT` | Memory → Location/WorldTime | — |
| `INVOLVES` | Memory → NPC | role |
| `KNOWN_AS` | Player → Title | scope, faction |
| `DEFINED_BY` | Encyclopedia → keyword | — |
| `FUSED_FROM` | Skill → Skill | — |
| `DESTROYED` | WorldEvent → Location | — |

---

## Danh Sách Files

| # | File | Agent | Vai trò |
|---|---|---|---|
| 0 | `00-overview.md` | — | Tổng quan kiến trúc (file này) |
| 1 | `01-director-agent.md` | 🎬 Director | Điều phối, anti-god-moding, pacing |
| 2 | `02-narrator-agent.md` | ✍️ Narrator | Văn phong, 3 giác quan, NSFW |
| 3 | `03-memory-rag-agent.md` | 📚 Memory & RAG | Graph RAG read/write, context retrieval |
| 4 | `04-npc-actor-agent.md` | 🎭 NPC Actor | Hành vi NPC, anti-simp, tiến hóa tính cách |
| 5 | `05-world-simulator-agent.md` | 🌍 World Sim | State thế giới, combat, skills, items |
| 6 | `06-time-event-agent.md` | ⏳ Time & Event | Đồng hồ, time-skip, sự kiện ngầm |
| 7 | `07-tag-factory-agent.md` | 🏭 Tag Factory | Serialize thẻ lệnh, bảo toàn danh xưng |
| 8 | `08-auditor-agent.md` | 🔍 Auditor | Checklist QA, bắt lỗi logic |

---

## Giao Tiếp Giữa Agents

Agents giao tiếp thông qua **LangGraph shared state** (`GameState`). Mỗi agent:
1. **Đọc** các fields liên quan từ state
2. **Xử lý** theo prompt/rules của mình
3. **Ghi** kết quả vào fields output tương ứng

**Memory & RAG Agent** là ngoại lệ — nó là **tool-based agent** với các LangChain Tools để đọc/ghi Knowledge Graph, được gọi bởi các agent khác khi cần context.
