# World Extraction System — Multi-Agent Pipeline

## Tổng Quan

World Extraction System là hệ thống multi-agent sử dụng LangChain/LangGraph để trích xuất
"World Store" (Entities, Events, Rules) từ tiểu thuyết một cách **hoàn toàn tự động** (autonomous).
Kết quả được lưu vào Firebase Firestore dưới dạng **Draft** để Admin curate trước khi activate.

**Pipeline chạy autonomous — KHÔNG có human-in-the-loop interruption.**

---

## Kiến Trúc Pipeline

```
START
  → Supervisor (Taxonomy Architect)
  → Fan-out Workers (5 parallel)
      ↘ NPC Worker        → extracted_entities + relation_seeds
      ↘ Location Worker   → extracted_entities
      ↘ Item Worker       → extracted_entities
      ↘ MartialArt Worker → extracted_entities
      ↘ Rule Worker       → world_rules
  → Checker Node
      ↩ Supervisor (retry nếu chưa đủ quota, tối đa 3 lần)
      ↘ Event Agent (nếu đã đủ quota hoặc hết retry)
  → Event Agent (Global Causal Graph)
  → END → Service Layer persist Firestore
```

### Nodes

| Node | Vai trò | Input | Output |
|------|---------|-------|--------|
| **Supervisor** | Taxonomy Architect: detect ngôn ngữ, xác định arc, ước lượng quotas, tạo category taxonomy | `target_novel` | `input_language`, `target_arc`, `quotas`, `category_list` |
| **Entity Workers** (x4) | Trích xuất entities theo type (NPC, Location, Item, MartialArt) | `WorkerInputState` (6 fields) | `extracted_entities`, `entity_registry` |
| **Rule Worker** | Trích xuất world knowledge / hệ thống thế giới | `WorkerInputState` | `world_rules` |
| **Checker** | Kiểm tra quota, phân loại approved/needs_review | `CheckerState` (4 fields) | Route tới retry hoặc event_agent |
| **Event Agent** | Tạo Global Causal Graph — sự kiện timeline | `EventInputState` (5 fields) | `events` |

### Quyết Định Kiến Trúc Quan Trọng

1. **KHÔNG có Relationship Graph Agent**: Dynamic relationships (friend, enemy, lover) là
   time-dependent và sẽ được xử lý bởi **Player Graph Init System** ở runtime dựa trên
   Causal Events. Chỉ có **Relation Seeds** (immutable lore: huyết thống, nguồn gốc)
   được lưu trực tiếp trong NPC document.

2. **Agent không lưu Firestore**: Graph chỉ return data (`GraphOutputState`), service layer
   xử lý persistence. Điều này tách biệt concerns và dễ test.

3. **Fan-out/Fan-in pattern**: 5 workers chạy song song qua LangGraph `Send()` API,
   kết quả được merge qua custom reducers.

---

## Data Models

### Entities (Firestore)

Tất cả entities kế thừa từ `EntityDoc` base model:

```python
class EntityDoc(BaseModel):
    ref_id: str           # Unique ID: {prefix}_{slug}
    name: str             # Tên theo ngôn ngữ output
    type: EntityType      # "npc" | "location" | "item" | "martial_art"
    description: str
    confidence_score: float  # 0.0–1.0
    needs_review: bool       # True nếu confidence < 0.7
```

| Entity | Prefix | Specific Fields |
|--------|--------|----------------|
| `NPCDoc` | `npc_` | `faction`, `power_level`, `role`, `relation_seeds` |
| `LocationDoc` | `loc_` | `region`, `significance` |
| `ItemDoc` | `item_` | `item_category`, `properties` |
| `MartialArtDoc` | `martial_` | `martial_category`, `tier`, `prerequisites` |

### WorldRule

```python
class WorldRule(BaseModel):
    rule_id: str           # Format: rule_{slug}
    name: str
    rule_category: str     # hệ thống tu luyện | cảnh giới | quy luật | ...
    description: str       # Inject vào system prompt agents
    effects: list[str]
    confidence_score: float
```

### EventDoc

```python
class EventDoc(BaseModel):
    event_id: str          # Format: evt_{slug}
    name: str
    description: str
    participants: list[str]  # Ref IDs
    causes: list[str]        # Event IDs trước đó
    outcomes: list[str]      # Hậu quả
    arc: str                 # Arc slug
    confidence_score: float
```

---

## Firestore Schema (Flat Collection Structure)

```
/worlds/{world_id}/                    ← World Document (status: draft | active)
    categories/{category_slug}         ← Taxonomy categories
    npcs/{ref_id}                      ← NPCDoc
    locations/{ref_id}                 ← LocationDoc
    items/{ref_id}                     ← ItemDoc
    martial_arts/{ref_id}              ← MartialArtDoc
    events/{event_id}                  ← EventDoc
    world_rules/{rule_id}              ← WorldRule
```

- `world_id` = `{novel_slug}__{arc_slug}` (ví dụ: `dau_pha_thuong_khung__arc_1_wutan_mountain`)
- Tất cả connections dùng **string Ref IDs** (e.g., `npc_tieu_viem`, `loc_wutan_mountain`)
- World tạo ra với `status: "draft"`, admin activate qua API thành `"active"`

---

## API Endpoints

Base path: `/api/v1`

### Extraction Pipeline

| Method | Path | Purpose |
|--------|------|---------|
| `POST` | `/extract/start` | Trigger background extraction job |
| `GET` | `/extract/status/{job_id}` | Poll trạng thái job (in-memory, không phải Firestore) |

### World Management (Admin)

| Method | Path | Purpose |
|--------|------|---------|
| `POST` | `/worlds/{world_id}/activate` | Chuyển status draft → active |
| `PATCH` | `/worlds/{world_id}/entities/{ref_id}` | Admin edit entity |
| `DELETE` | `/worlds/{world_id}/entities/{ref_id}` | Admin xóa entity |
| `PATCH` | `/worlds/{world_id}/events/{event_id}` | Admin edit event |
| `DELETE` | `/worlds/{world_id}/events/{event_id}` | Admin xóa event |

> **Lưu ý**: Không có GET endpoints cho data fetching. Frontend đọc data trực tiếp từ
> Firestore qua real-time SDK (xem `api-guidelines.md`).

---

## Flow Chi Tiết

### 1. Trigger Extraction

```
POST /api/v1/extract/start
Body: { "target_novel": "Đấu Phá Thương Khung" }
Response: { "job_id": "uuid", "status": "running" }
```

### 2. Pipeline Execution (Background)

1. **Supervisor** phân tích novel → detect ngôn ngữ, xác định arc scope, ước lượng quotas
2. **Fan-out** 5 workers song song:
   - 4 entity workers extract NPC/Location/Item/MartialArt
   - 1 rule worker extract WorldRules
3. **Checker** kiểm tra quota:
   - Chưa đủ + còn retry → quay lại Supervisor
   - Đủ hoặc hết retry → phân loại approved/needs_review → Event Agent
4. **Event Agent** tạo Global Causal Graph từ approved entities
5. **Service Layer** persist tất cả lên Firestore với `status: "draft"`

### 3. Admin Curate

- Frontend đọc data trực tiếp từ Firestore
- Admin dùng PATCH/DELETE endpoints để sửa/xóa entities và events
- Khi hài lòng → `POST /worlds/{world_id}/activate`

### 4. World Active

- World sẵn sàng cho Player Graph Init System
- Causal Events được dùng để suy luận dynamic relationships ở runtime

---

## LangGraph State Architecture

Pipeline sử dụng Multiple Schemas pattern để tối ưu token:

```
GraphInputState (1 field)
    → OverallState (full checkpoint)
        → WorkerInputState (6 fields — mỗi worker)
        → CheckerState (4 fields — checker)
        → EventInputState (5 fields — event agent)
    → GraphOutputState (output cho service)
```

### State Reducers

| Field | Reducer | Purpose |
|-------|---------|---------|
| `extracted_entities` | `operator.add` | Merge entities từ parallel workers |
| `entity_registry` | `merge_registries` | Union {ref_id: type} maps |
| `world_rules` | `operator.add` | Merge rules |
| `events` | `operator.add` | Merge events |

---

## File Structure

```
app/agents/world_extraction/
├── __init__.py
├── graph.py              ← LangGraph pipeline definition
├── firestore_utils.py    ← Service-layer Firestore operations
├── prompts.py            ← Prompt templates cho tất cả agents
├── schemas/
│   ├── entities.py       ← NPCDoc, LocationDoc, ItemDoc, MartialArtDoc, WorldRule, EventDoc
│   └── states.py         ← GraphInputState, OverallState, GraphOutputState, worker states
└── nodes/
    ├── supervisor.py     ← Taxonomy Architect node
    ├── workers.py        ← Entity/Rule worker node (fan-out)
    ├── checker.py        ← Quota checker + retry logic
    └── event.py          ← Global Causal Graph node

app/api/routes/
├── world_extraction.py   ← POST /extract/start, GET /extract/status/{job_id}
└── worlds.py             ← POST /worlds/{id}/activate, PATCH/DELETE entities/events
```

---

## Liên Kết Với Các Hệ Thống Khác

- **Player Graph Init System**: Sử dụng Events + Relation Seeds từ World Store
  để khởi tạo dynamic relationship graph cho player tại runtime.
- **Admin Dashboard (Frontend)**: Đọc World Store từ Firestore real-time,
  dùng mutation APIs để curate entities/events trước khi activate.
- **Story Agents**: Sử dụng WorldRules (inject system prompt) để hiểu
  hệ thống tu luyện, cảnh giới, quy luật xã hội khi tương tác với player.
