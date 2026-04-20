---
trigger: glob
description: Backend code rules cho RealmForge — FastAPI + Firedantic + LangGraph
globs: backend/
---

# RealmForge Backend Code Rules

## 1. Data Fetching Architecture

**CRITICAL**: Không tạo `GET` endpoints để đọc Firestore data.

Frontend dùng Firestore SDK real-time trực tiếp. Backend chỉ expose:
- **Mutations**: `POST`, `PUT`, `PATCH`, `DELETE`
- **Background jobs**: trigger agent pipeline, poll job status (in-memory)
- **Complex processing**: activation, admin curation

**Ngoại lệ hợp lệ**: `GET /extract/status/{job_id}` — poll trạng thái job in-memory, không phải Firestore data.

---

## 2. Project Structure

```
app/
  agents/{agent_name}/       # LangGraph agents
    graph.py                 # Build & compile graph
    prompts.py               # Prompt templates
    firestore_utils.py       # Raw Firestore ops (nếu cần)
    schemas/
      states.py              # LangGraph TypedDict states
      entities.py            # Pydantic entity models
    nodes/
      supervisor.py          # Entry node
      workers.py             # Parallel worker nodes
      checker.py             # Validation/routing node
  api/
    router.py                # Gắn tất cả APIRouter
    routes/{resource}.py     # Endpoints theo resource
  core/
    config.py                # Settings (pydantic-settings)
    security.py              # Firebase JWT auth dependency
  db/
    firebase.py              # init_firebase()
  models/                    # Firedantic ORM models
    base.py                  # BaseDocument extends Model
    {resource}.py            # Model + SubModel definitions
  services/                  # Business logic layer
    {resource}_service.py    # Static async methods
```

Mỗi tầng có trách nhiệm rõ ràng, **không cross-layer**.

---

## 3. FastAPI Conventions

### Router
- Mỗi resource có file route riêng trong `app/api/routes/`
- Gắn router trong `app/api/router.py` với `prefix` và `tags`
- Prefix API: `/api/v1/` (cấu hình trong `settings.API_V1_STR`)

```python
# app/api/router.py
api_router.include_router(worlds.router, prefix="/worlds", tags=["worlds"])
```

### Endpoints
- Dùng `async def` cho mọi endpoint
- Khai báo `response_model` và `status_code` tường minh
- Viết `summary` và `description` cho OpenAPI docs
- Raise `HTTPException` với message tiếng Việt rõ ràng

```python
@router.post(
    "/{world_id}/activate",
    response_model=ActivateWorldResponse,
    status_code=status.HTTP_200_OK,
    summary="Activate world (draft → active)",
)
async def activate_world_endpoint(world_id: str) -> ActivateWorldResponse:
    ...
```

### Background Tasks
- Long-running jobs dùng `BackgroundTasks` (FastAPI built-in)
- Return `202 Accepted` + `job_id` ngay lập tức
- Lưu job status vào in-memory dict `_job_status: dict[str, dict]`
- **Không** dùng Celery cho pipeline agents

---

## 4. Pydantic Schemas

- Request/Response schemas định nghĩa **trong cùng file route** (không tách file riêng cho từng endpoint)
- Dùng `Field(...)` với `description` và `examples` đầy đủ
- Dùng `from __future__ import annotations` ở đầu file
- Validators dùng `ge=`, `le=`, `min_length=`, `max_length=` trực tiếp trong `Field`

```python
class StartExtractionRequest(BaseModel):
    target_novel: str = Field(
        ...,
        min_length=1,
        max_length=200,
        examples=["Đấu Phá Thương Khung"],
        description="Tên tiểu thuyết. Pipeline tự detect ngôn ngữ.",
    )
```

---

## 5. Firedantic ORM (Database Layer)

### Models
- Root collection: kế thừa `BaseDocument` (extends `firedantic.Model`)
- Sub-collections: kế thừa `firedantic.SubModel`
- Khai báo `__collection__` trên mỗi class

```python
class WorldSource(BaseDocument):
    __collection__ = "worlds"
    world_id: str
    status: str = "draft"  # uploading | draft | active

class WorldNPC(SubModel):
    __collection__ = "npcs"
    ref_id: str
    confidence_score: float = 1.0
    needs_review: bool = False
```

### Services
- Tất cả logic DB nằm trong `app/services/{resource}_service.py`
- Dùng `@staticmethod async def` — không dùng instance methods
- **Không** gọi Firedantic/Firestore trực tiếp trong router

```python
class WorldSourceService:
    @staticmethod
    async def persist_extraction_output(...) -> WorldSource:
        world = WorldSource(world_id=..., status="draft")
        world.save()
        return world
```

---

## 6. LangGraph Agent Architecture

### State Schema Pattern (Multiple Schemas)
- `GraphInputState`: chỉ chứa input tối giản từ API
- `OverallState`: full shared checkpoint state qua tất cả nodes
- `WorkerInputState`: state tối giản gửi tới mỗi worker qua `Send()`
- `GraphOutputState`: data trả về cho service layer

```python
class GraphInputState(TypedDict):
    target_novel: str  # Chỉ 1 field — supervisor tự suy luận phần còn lại

class OverallState(TypedDict):
    target_novel: str
    extracted_entities: Annotated[list[AnyEntityDoc], operator.add]  # reducer
    entity_registry: Annotated[dict[str, str], merge_registries]
```

### Parallel Fan-out
- Dùng `Send()` API để fan-out workers song song
- Fan-out function trả về `list[Send]` — không dùng `add_conditional_edges` thông thường

```python
def fan_out_workers(state: OverallState) -> list[Send]:
    return [Send("entity_worker", WorkerInputState(...)) for etype in entity_types]
```

### Node Routing (Command Pattern)
- Nodes dùng `Command(update=..., goto=...)` để vừa update state vừa route
- Checker node route sang `"supervisor"` (retry) hoặc `"event_agent"`

```python
def checker_node(state: CheckerState) -> Command[Literal["supervisor", "event_agent"]]:
    if not all_met and retry_count < max_retries:
        return Command(update={"retry_count": retry_count + 1}, goto="supervisor")
    return Command(update={"approved_entities": approved, ...}, goto="event_agent")
```

### Separation of Concerns
- **Agent KHÔNG lưu Firestore** — graph chỉ return `GraphOutputState`
- Service layer nhận output và xử lý persistence
- Agents chỉ làm AI reasoning, workers chỉ làm extraction

### LLM Initialization
- Khởi tạo LLM ở **module-level** (không trong mỗi function call)
- Dùng `ainvoke()` cho async, không dùng `invoke()` trong async context

```python
_llm = ChatGoogleGenerativeAI(
    model="gemini-2.5-flash",
    google_api_key=settings.GOOGLE_API_KEY,
    temperature=0.3,
)
```

### Graph Singleton
- Dùng singleton pattern cho graph instance trong dev
- `get_extraction_graph()` trả về `_graph_instance` đã compile

---

## 7. Authentication

- Firebase JWT via `HTTPBearer` — dùng dependency `get_current_user`
- Verify token bằng `firebase_admin.auth.verify_id_token()`
- Auto-create user trong Firedantic DB nếu chưa tồn tại (xem `user_service.py`)

```python
async def protected_endpoint(current_user: User = Depends(get_current_user)):
    ...
```

---

## 8. Configuration

- Tất cả config qua `pydantic-settings` trong `app/core/config.py`
- Dùng `@lru_cache()` cho `get_settings()` — singleton
- Environment variables từ `.env` file
- **Không** hardcode credentials, API keys, hay URLs

---

## 9. Logging

- Dùng `logging.getLogger(__name__)` — mỗi module có logger riêng
- Log format: `logger.info("Supervisor analyzing novel: %s", target_novel)`
- Log đủ context: job_id, entity counts, retry info

---

## 10. Entity ID Conventions

- NPC: `npc_{slug}` — ví dụ: `npc_tieu_viem`
- Location: `loc_{slug}` — ví dụ: `loc_wutan_mountain`
- Item: `item_{slug}`
- MartialArt: `martial_{slug}`
- Rule: `rule_{slug}` — ví dụ: `rule_cap_bac_dau_gia`
- Event: `evt_{slug}` — ví dụ: `evt_tieu_viem_bi_phe`

---

## 11. Protected Fields

Khi admin patch entity qua API, **bắt buộc filter** protected fields:

```python
protected = {"ref_id", "type"}  # Entities
protected = {"event_id"}         # Events
safe_updates = {k: v for k, v in updates.items() if k not in protected}
```

---

## 12. Docstring Conventions

- Module-level docstring: mô tả mục đích + architectural notes
- Node functions: ghi rõ `Input (đọc từ state)` và `Output (ghi vào state)`
- Dùng comment ký tự dạng `# ---...---` để phân vùng code trong file dài