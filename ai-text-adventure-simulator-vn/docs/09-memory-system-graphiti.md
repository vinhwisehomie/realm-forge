# 🧠 Memory System Design — Graphiti Temporal Knowledge Graph

> Thiết kế hệ thống Memory cho 8 AI Agents của RealmForge sử dụng **Graphiti** (Zep) làm Temporal Knowledge Graph Engine.

**Version:** 1.0  
**Last Updated:** 2026-04-07  
**Status:** Draft  
**Phụ thuộc:** PRD.md, multi-agent-architecture.md, agent-prompts-v2/03-memory-rag-agent.md  

---

## I. Tại Sao Chọn Graphiti?

### 1.1 Bối Cảnh

RealmForge hiện thiết kế **Dual Graph Architecture** (Canon Graph read-only + Player Graph mutable) với generic Knowledge Graph (Neo4j/NetworkX). Memory & RAG Agent đóng vai trò cầu nối duy nhất giữa agents và data layer. Tuy nhiên, thiết kế hiện tại thiếu:

- **Temporal reasoning**: Không theo dõi facts thay đổi theo thời gian game
- **Bi-temporal model**: Không phân biệt "khi nào sự kiện xảy ra" vs "khi nào hệ thống ghi nhận"
- **Incremental update**: Đang batch-process, chưa có cơ chế real-time graph evolution
- **Hybrid retrieval**: Search hiện tại chỉ dựa trên graph traversal, chưa kết hợp semantic + keyword

### 1.2 So Sánh Framework

| Tiêu chí | Graphiti (Zep) | Mem0 | Cognee | Raw Neo4j |
|---|---|---|---|---|
| **Temporal modeling** | ✅ Bi-temporal native | ❌ Basic recency | ⚠️ Partial | ❌ Manual |
| **Incremental update** | ✅ Per-episode | ⚠️ Per-memory | ✅ ECL pipeline | ❌ Manual |
| **Hybrid retrieval** | ✅ Semantic+BM25+Graph | ✅ Semantic+Graph | ✅ 14 search modes | ❌ Cypher only |
| **Multi-tenancy** | ✅ group_id native | ✅ user_id | ⚠️ Manual | ❌ Manual |
| **Prescribed ontology** | ✅ Pydantic models | ❌ | ⚠️ Custom tasks | ❌ |
| **Point-in-time query** | ✅ Natural | ❌ | ❌ | ❌ Manual |
| **Open-source** | ✅ MIT License | ✅ | ✅ | ✅ |

### 1.3 Mapping Yêu Cầu RealmForge → Graphiti

| Yêu cầu RealmForge | Tính năng Graphiti |
|---|---|
| Dual Graph (Canon + Player) | `group_id` multi-tenancy — isolate per world + per session |
| Timeline game 200-400 lượt | Bi-temporal: `valid_time` = game time, `transaction_time` = server time |
| Butterfly Engine (so sánh nguyên tác vs diễn biến game) | Cross-group search + point-in-time queries |
| Rebirth Protocol (snapshot Life 1) | Temporal snapshots — query state tại bất kỳ thời điểm nào |
| NPC Information Blindness | Entity-scoped retrieval + edge filtering |
| 8 Agents truy vấn đồng thời | Async API, concurrent-safe |
| Plot Twist Engine (HiddenSecret) | Entity + relationship tracking với validity windows |

---

## II. Kiến Trúc Tổng Thể

### 2.1 Sơ Đồ Memory System

```
┌──────────────────────────────────────────────────────────────────┐
│                     ORCHESTRATION LAYER (LangGraph)               │
│                                                                    │
│  Director ──► Memory & RAG Agent ──► [Graphiti Client]            │
│  Narrator ─┘  (Tool-based agent)      │                           │
│  NPC Actor ┘                          │                           │
│  World Sim ┘                          ▼                           │
│  Time Agent┘               ┌──────────────────────┐              │
│                             │  GRAPHITI ENGINE      │              │
│                             │  (Python SDK)         │              │
│                             │                       │              │
│                             │  • Entity Extraction  │              │
│                             │  • Edge Resolution    │              │
│                             │  • Temporal Indexing   │              │
│                             │  • Hybrid Search      │              │
│                             └───────────┬───────────┘              │
│                                         │                          │
└─────────────────────────────────────────┼──────────────────────────┘
                                          │
                    ┌─────────────────────▼─────────────────────┐
                    │              NEO4J DATABASE                │
                    │                                            │
                    │  ┌────────────────┐ ┌──────────────────┐  │
                    │  │ group_id:       │ │ group_id:         │  │
                    │  │ "canon:tam_quoc"│ │ "session:{sid}"   │  │
                    │  │                 │ │                    │  │
                    │  │ CANON GRAPH     │ │ PLAYER GRAPH       │  │
                    │  │ (Read-only)     │ │ (Mutable)          │  │
                    │  └────────────────┘ └──────────────────┘  │
                    │                                            │
                    │  ┌──────────────────────────────────────┐ │
                    │  │ group_id: "life1:{sid}"               │ │
                    │  │ LIFE 1 SNAPSHOT (frozen tại Rebirth)  │ │
                    │  └──────────────────────────────────────┘ │
                    └────────────────────────────────────────────┘
```

### 2.2 Multi-Tenancy Strategy

Graphiti hỗ trợ `group_id` native — cho phép partition dữ liệu logic trên cùng 1 database instance.

| group_id Pattern | Vai trò | Tính chất |
|---|---|---|
| `canon:{world_template_id}` | Canon Graph cho 1 tác phẩm | Shared across all sessions cùng thế giới. Write 1 lần bởi Novel Ingestion Pipeline. Read-only trong gameplay. |
| `session:{session_id}` | Player Graph cho 1 game session | 1 session = 1 player = 1 group. Mutable mỗi lượt. Xóa khi game kết thúc (sau Chronicle export). |
| `life1:{session_id}` | Life 1 Snapshot | Tạo tại thời điểm Rebirth. Read-only sau đó. Dùng cho Butterfly Engine so sánh. |

**Quy tắc truy cập:**

| Agent | Canon Graph | Player Graph | Life 1 Snapshot |
|---|---|---|---|
| Memory & RAG | READ | READ + WRITE | READ (nếu Life 2) |
| Director | READ (qua Memory) | READ (qua Memory) | READ (qua Memory) |
| Narrator | ❌ | READ (qua Memory) | ❌ |
| NPC Actor | ❌ | READ (qua Memory, **filtered**) | ❌ |
| World Simulator | ❌ | READ (qua Memory) | ❌ |
| Time & Event | ❌ | READ (qua Memory) | ❌ |
| Tag Factory | ❌ | ❌ (nhận data từ agents) | ❌ |
| Auditor | ❌ | READ (validation queries) | ❌ |

---

## III. Ontology — Mô Hình Dữ Liệu

### 3.1 Khái Niệm Cốt Lõi của Graphiti

Graphiti tổ chức dữ liệu thành 3 tầng:

| Tầng | Khái niệm | Mapping RealmForge |
|---|---|---|
| **Episodes** | Đơn vị ingestion — 1 sự kiện/cuộc trò chuyện/document | 1 game turn = 1 episode |
| **Entities** | Nodes — thực thể được extract từ episodes | Player, NPC, Location, Item, Skill... |
| **Edges** | Relationships giữa entities, có temporal validity | FEELS_TOWARD, LOCATED_AT, OWNS... |

Graphiti hỗ trợ **Prescribed Ontology** — định nghĩa trước các entity types và edge types bằng Pydantic models, giúp LLM extract chính xác hơn thay vì tự do suy luận.

### 3.2 Entity Types (Đỉnh — Nodes)

#### A. Shared Entities (dùng cho cả Canon và Player Graph)

| Entity Type | Mô tả | Thuộc tính chính |
|---|---|---|
| **NPC** | Nhân vật trong thế giới | `name`, `description`, `personality`, `boundaries`, `goal`, `beliefs`, `is_in_scene`, `power_level`, `faction`, `canon_npc_id` (link về Canon nếu là clone), `player_calls_npc`, `npc_calls_player` |
| **Location** | Địa điểm | `name`, `description`, `is_destroyed`, `faction_control`, `canon_location_id` |
| **Faction** | Phe phái | `name`, `description`, `leader`, `alignment` |

#### B. Player Graph Only

| Entity Type | Mô tả | Thuộc tính chính |
|---|---|---|
| **Player** | Nhân vật người chơi | `name`, `personality`, `current_location`, `entry_mode`, `life` (1 hoặc 2) |
| **Item** | Vật phẩm | `name`, `description`, `item_type` (weapon/consumable/quest), `usable`, `uses` |
| **Skill** | Kỹ năng | `name`, `level`, `description`, `skill_type` (combat/magic/social/craft), `tags` |
| **Status** | Buff/debuff/injury | `name`, `description`, `status_type`, `duration_turns`, `effects`, `source`, `applied_at_turn` |
| **Memory** | Ký ức | `content`, `turn`, `importance` (0.0→1.0), `memory_type` (event/dialogue/combat/discovery/emotion), `witnesses` (list NPC names) |
| **WorldEvent** | Sự kiện thế giới | `name`, `status` (pending/active/completed/failed), `outcome`, `participants`, `divergence_from_canon` (0.0-1.0) |
| **Beat** | Nhịp kịch (ẩn) | `name`, `act` (I-V), `beat_type` (setup/escalation/climax/resolution), `is_triggered`, `tension_target` |
| **StoryArc** | Cung truyện | `name`, `status` (active/dormant/resolved), `theme` |
| **KarmaEntry** | Mục nghiệp | `dimension` (nhân_nghĩa/trung_thành/trí_tuệ/dũng_khí/từ_bi), `delta`, `reason`, `turn` |
| **Plan** | Kế hoạch NPC | `steps`, `status`, `target`, `urgency` |
| **HiddenSecret** | Bí mật Plot Twist | `name`, `description`, `is_revealed`, `trigger_condition`, `linked_npcs` |
| **Title** | Danh hiệu | `name`, `description`, `scope` (local/regional/global), `faction`, `tone` |

#### C. Canon Graph Only

| Entity Type | Mô tả | Thuộc tính chính |
|---|---|---|
| **CanonEvent** | Sự kiện nguyên tác | `name`, `description`, `outcome`, `timeline_position`, `estimated_game_turn`, `player_can_alter`, `divergence_impact`, `participants`, `prerequisites` |
| **CanonLore** | Bách khoa thế giới gốc | `keywords`, `content`, `category` |

### 3.3 Edge Types (Cạnh — Relationships)

| Edge Type | Từ → Đến | Thuộc tính | Temporal? |
|---|---|---|---|
| **FEELS_TOWARD** | NPC→Player, NPC→NPC, Player→NPC | `emotion` (trust/fear/love/hate/respect/rivalry), `level` (-1.0→1.0), `reason` | ✅ Thay đổi theo thời gian |
| **LOCATED_AT** | Player→Location, NPC→Location | — | ✅ Di chuyển liên tục |
| **OWNS** | Player→Item | `acquired_turn` | ✅ Mua/bán/mất |
| **HAS_SKILL** | Player→Skill | — | ✅ Học/quên |
| **AFFECTED_BY** | Player→Status, NPC→Status | — | ✅ Có duration |
| **REMEMBERS** | NPC→Memory | — | ❌ Permanent (core cho Information Blindness) |
| **HAS_PLAN** | NPC→Plan | — | ✅ Plans thay đổi |
| **CLONED_FROM** | PlayerNPC→CanonNPC | `canon_group_id`, `canon_entity_name` | ❌ Set 1 lần |
| **DEVIATES_FROM_CANON** | WorldEvent→CanonEvent | `divergence_score`, `canon_outcome`, `actual_outcome` | ✅ Divergence tăng dần |
| **BELONGS_TO_FACTION** | NPC→Faction, Player→Faction | `role` (leader/member/spy) | ✅ Có thể phản bội |
| **KNOWN_AS** | Player→Title | — | ✅ Danh hiệu có thể mất |
| **FUSED_FROM** | Skill→Skill | — | ❌ Permanent |
| **TRIGGERED** | WorldEvent→Memory | — | ❌ Permanent |
| **INVOLVED_IN** | NPC→WorldEvent, NPC→Memory | `role` | ❌ Permanent |
| **CANON_PRECEDES** | CanonEvent→CanonEvent | — | ❌ Timeline cố định |
| **CONNECTED_TO** | Location→Location | `distance`, `travel_time` | ❌ Geography cố định |

### 3.4 Ràng Buộc Quan Hệ (Edge Type Map)

Bảng dưới đây quy định quan hệ nào hợp lệ giữa entity types nào — Graphiti sẽ dùng để validate khi extract:

| Source Entity | Target Entity | Allowed Edge Types |
|---|---|---|
| NPC | Player | FEELS_TOWARD |
| NPC | NPC | FEELS_TOWARD |
| Player | NPC | FEELS_TOWARD |
| Player | Location | LOCATED_AT |
| NPC | Location | LOCATED_AT |
| Player | Item | OWNS |
| Player | Skill | HAS_SKILL |
| Player | Status | AFFECTED_BY |
| NPC | Status | AFFECTED_BY |
| NPC | Memory | REMEMBERS, INVOLVED_IN |
| NPC | Plan | HAS_PLAN |
| NPC | Faction | BELONGS_TO_FACTION |
| Player | Faction | BELONGS_TO_FACTION |
| WorldEvent | CanonEvent | DEVIATES_FROM_CANON |
| WorldEvent | Memory | TRIGGERED |
| NPC | WorldEvent | INVOLVED_IN |
| Player | Title | KNOWN_AS |
| Skill | Skill | FUSED_FROM |
| CanonEvent | CanonEvent | CANON_PRECEDES |
| Location | Location | CONNECTED_TO |

---

## IV. Episode Ingestion — Chiến Lược Nạp Dữ Liệu

### 4.1 Episode = Game Turn

Mỗi **episode** trong Graphiti tương ứng với một **game turn**. Toàn bộ sự kiện xảy ra trong 1 lượt được serialize thành 1 episode body:

```
Episode: "turn_{session_id}_{turn_number}"
├── [PLAYER_ACTION] Lưu Bị rút kiếm tấn công tên cướp
├── [NARRATION] Ánh thép lóe lên trong bóng tối. Lưu Bị...
├── [NPC:Quan_Vũ] Quan Vũ lao vào trợ chiến, Thanh Long đao...
├── [MUTATION:STATUS_APPLIED] Player: thương_tích (duration: 5 turns)
├── [MUTATION:NPC_EMOTION] Quan Vũ → Player: respect +0.2
└── [MUTATION:MEMORY_ADD] "Trận chiến đầu tiên tại Đào Viên"
```

**Tại sao 1 turn = 1 episode?**
- Graphiti extract entities/edges từ episode body → tự động xây dựng graph
- Mỗi episode có `reference_time` → bi-temporal tracking tự nhiên
- Provenance: mọi fact đều trace về được turn cụ thể

### 4.2 Canon Graph Ingestion

Novel Ingestion Pipeline (đã định nghĩa trong PRD Section 5.4) nạp tiểu thuyết vào Graphiti:

| Phase | Input | Episode Type | Ghi chú |
|---|---|---|---|
| Phase 1: Extraction | Mỗi chương/scene tiểu thuyết | `text` | Graphiti tự extract characters, locations, events |
| Phase 2: Enrichment | LLM-generated personality/backstory | `json` | Bổ sung chi tiết cho NPC nodes |
| Phase 3: Timeline | Danh sách sự kiện có thứ tự | `json` | Xây dựng `CANON_PRECEDES` edges |

**Quy tắc Canon Ingestion:**
1. Tất cả episodes dùng `group_id = "canon:{world_template_id}"`
2. `reference_time` = thời điểm narrative trong truyện (Chapter 1 = earliest, Chapter N = latest)
3. Sau khi ingestion xong, **KHÔNG BAO GIỜ** ghi thêm vào Canon group_id trong gameplay

### 4.3 Player Graph Ingestion

Mỗi lượt chơi, Memory & RAG Agent thực hiện:

1. **Thu thập mutations** từ Tag Factory output (sau Auditor pass)
2. **Serialize** thành episode body (format ở Section 4.1)
3. **Gọi Graphiti `add_episode`** với:
   - `group_id = "session:{session_id}"`
   - `reference_time` = game world time (Year/Month/Day/Hour trong thế giới game)
   - `entity_types` = prescribed ontology (Section 3.2)
   - `edge_types` + `edge_type_map` = prescribed edges (Section 3.3-3.4)

### 4.4 Bi-Temporal Model cho Game Timeline

Graphiti theo dõi **2 chiều thời gian** cho mỗi fact:

| Chiều | Ý nghĩa trong RealmForge | Ví dụ |
|---|---|---|
| **Valid Time** (Event Time) | Thời điểm sự kiện xảy ra **trong thế giới game** | "Năm 190, tháng 6, ngày 15 — trận Xích Bích" |
| **Transaction Time** (Ingestion Time) | Thời điểm hệ thống **ghi nhận** fact | "2026-04-07T10:45:00Z — server time khi turn 50 được xử lý" |

**Ứng dụng quan trọng:**

| Tình huống | Query cần | Graphiti xử lý |
|---|---|---|
| **Butterfly Engine** (Life 2) | "Tại game year 190 tháng 6, Life 1 diễn ra gì?" | Filter by `valid_time` + `transaction_time` < rebirth_time |
| **NPC hỏi quá khứ** | "Quan Vũ nhớ gì về 10 lượt trước?" | Filter `REMEMBERS` edges by `valid_time` range |
| **Anti-Prophet** | "Player biết sự kiện nào chưa xảy ra?" | Compare player memories vs CanonEvents' `estimated_game_turn` |
| **Status expiry** | "Buff nào hết hạn tại lượt hiện tại?" | Filter `AFFECTED_BY` edges by `valid_until` |

### 4.5 Rebirth Protocol — Memory across Lives

```
LIFE 1                          REBIRTH                         LIFE 2
Turn 1 ────── Turn 200 ──────► [Snapshot] ──────► Turn 1' ────── Turn 200'
                                    │
                                    ▼
                            Graphiti tự bảo toàn
                            toàn bộ Life 1 history
                            qua bi-temporal model
```

**Tại thời điểm Rebirth:**

1. **KHÔNG cần clone data.** Graphiti đã lưu full history với temporal metadata.
2. Đánh dấu `rebirth_timestamp` (transaction_time tại thời điểm rebirth).
3. **Life 1 queries**: Search với filter `transaction_time < rebirth_timestamp`
4. **Life 2 queries**: Search với filter `transaction_time >= rebirth_timestamp`
5. **Cross-life queries** (Butterfly Engine): Search cả 2 ranges, compare results

**Dữ liệu player mang theo sang Life 2:**
- Tất cả `Memory` entities (full memory retention — Nguyên tắc #6 PRD)
- Tất cả `Skill` entities (full skill retention)
- Tất cả `KarmaEntry` entities (karma history)
- **KHÔNG** mang: `Item`, `Status`, `Title`, quan hệ NPC (reset về canon state)

---

## V. Memory & RAG Agent — Tool Redesign

### 5.1 READ Tools (Truy Xuất)

#### Tool 1: `search_player_context(query, filters)`

**Mục đích:** Hybrid search trong Player Graph — thay thế `get_action_context()` hiện tại.

**Cơ chế Graphiti:**
- **Semantic search**: Embedding similarity với query
- **BM25 keyword**: Exact term matching
- **Graph traversal**: Follow edges đến entities liên quan

**Khi nào dùng:** Director gọi đầu mỗi turn để lấy toàn cảnh.

**Filter options:**
- `entity_types`: Chỉ trả NPC, Location, Status...
- `center_node`: Duyệt từ 1 entity cụ thể
- `max_results`: Giới hạn kết quả
- `time_range`: Chỉ facts trong khoảng game time nhất định

#### Tool 2: `get_npc_brain(npc_name)`

**Mục đích:** Lấy "bộ não" NPC — **CHỈ thông tin NPC biết** (Information Blindness).

**Cơ chế:**
1. Search entity `NPC` có `name = npc_name`
2. Traverse `REMEMBERS` edges → lấy Memories NPC biết
3. Traverse `FEELS_TOWARD` edges → lấy emotions
4. Traverse `HAS_PLAN` edges → lấy kế hoạch hiện tại
5. **LỌC BỎ:** Tất cả facts KHÔNG có edge trực tiếp từ NPC

**Quy tắc Information Blindness (CRITICAL):**

| NPC biết | NPC KHÔNG biết |
|---|---|
| Memories có `REMEMBERS` edge trực tiếp | Player memories mà NPC không chứng kiến |
| Emotions NPC tự phát sinh | Suy nghĩ của Player |
| Sự kiện xảy ra tại Location NPC đang ở | Sự kiện ở Location khác |
| Thông tin được kể lại (qua `REMEMBERS` edge từ Rumor) | Plans của NPC khác (trừ khi đồng minh) |

#### Tool 3: `search_canon(query)`

**Mục đích:** Truy vấn Canon Graph — cho Butterfly Engine, Anti-Prophet, Director planning.

**Cơ chế:** Search với `group_id = "canon:{world_template_id}"` riêng.

**Khi nào dùng:**
- Director kiểm tra "sự kiện nguyên tác tiếp theo là gì?"
- Butterfly Engine so sánh diễn biến game vs nguyên tác
- Anti-Prophet xác định player có "biết trước" quá nhiều không

#### Tool 4: `search_dual_graph(query)`

**Mục đích:** Search CẢ 2 graph đồng thời — core của Butterfly Engine.

**Cơ chế:** Search với `group_ids = ["session:{sid}", "canon:{world_id}"]`

**Output:** Kết quả từ cả 2 graph, annotated nguồn (canon vs player).

#### Tool 5: `get_active_npcs_for_timeskip(duration)`

**Mục đích:** Tìm NPCs cần attention khi Time Agent xử lý time-skip.

**Cơ chế:**
- Search NPCs có `FEELS_TOWARD` Player với `level` cao (love > 0.7, hate > 0.7)
- Search NPCs có `HAS_PLAN` với `status = "active"`
- Search `AFFECTED_BY` edges có `duration_turns` sắp hết

#### Tool 6: `validate_action_feasibility(action)`

**Mục đích:** Kiểm tra Player có đủ điều kiện thực hiện hành động.

**Cơ chế:** Search `HAS_SKILL`, `OWNS`, `AFFECTED_BY` edges từ Player entity.

### 5.2 WRITE Tools (Cập Nhật)

#### Tool: `ingest_turn(turn_number, mutations)`

**Mục đích:** Ghi tất cả mutations của 1 turn vào Player Graph.

**Cơ chế:**
1. Nhận list mutations từ Tag Factory (sau Auditor pass)
2. Serialize thành episode body (Section 4.1)
3. Gọi Graphiti `add_episode` với prescribed ontology
4. Graphiti tự extract entities/edges và merge vào graph

**Mapping Tag → Episode Content:**

| Command Tag hiện tại | Serialize thành |
|---|---|
| `[LORE_NPC]` | `[MUTATION:ADD_NPC] name=..., description=...` |
| `[RELATIONSHIP_SET]` | `[MUTATION:EMOTION] NPC→Target: emotion=trust, level=0.8` |
| `[MEMORY_ADD]` | `[MUTATION:MEMORY] content=..., importance=0.7` |
| `[SKILL_LEARNED]` | `[MUTATION:SKILL] name=..., type=combat` |
| `[ITEM_ACQUIRED]` | `[MUTATION:ITEM] name=..., type=weapon` |
| `[STATUS_APPLIED_SELF]` | `[MUTATION:STATUS] name=..., duration=5` |
| `[TIME_PASSES]` | `[MUTATION:TIME] advance=2hours` |
| `[NPC_ENTERS_SCENE]` | `[MUTATION:SCENE] NPC enters: name=...` |
| `[WORLD_EVENT_UPDATE]` | `[MUTATION:EVENT] name=..., status=completed` |

**Ưu điểm so với write_mutation() hiện tại:**
- 1 API call per turn thay vì N calls per mutation
- Graphiti tự deduplicate entities (không tạo trùng NPC cùng tên)
- Temporal validity tự động gắn

---

## VI. Context Windowing — Phân Bổ Context cho Agents

Mỗi agent nhận **lượng context khác nhau** từ Memory & RAG Agent, tối ưu cho vai trò:

| Agent | Context nhận | Estimated Tokens | Lý do |
|---|---|---|---|
| **Director** | Full subgraph: NPCs in scene + recent 5 memories + all statuses + pacing state + karma snapshot + canon lookahead | ~4,000-6,000 | Cần toàn cảnh để dispatch |
| **Narrator** | Director's directive + narration-relevant context (scene description, NPC actions, sensory details) | ~2,000-3,000 | Chỉ cần viết, không cần data thô |
| **NPC Actor** | NPC brain (filtered) + Player basic context + scene context | ~2,000-3,000 | Information Blindness — chỉ biết những gì NPC biết |
| **World Simulator** | Player skills + inventory + statuses + location + relevant world rules | ~2,000-3,000 | Tính toán logic, không cần narrative |
| **Time & Event** | Active statuses + NPC plans + world time + scheduled events | ~1,500-2,500 | Quản lý timeline |
| **Tag Factory** | Raw outputs từ tất cả agents | ~2,000-4,000 | Serialize, không cần thêm context |
| **Auditor** | Tag Factory output + validation rules + basic graph state | ~2,000-3,000 | QA check |

### Memory Placement Strategy

Theo nguyên tắc **attention-favored positions**, memories được đặt:

```
[SYSTEM PROMPT — Agent rules + identity]
    ↓
[RETRIEVED MEMORIES — placed early for maximum attention]
    ↓  
[CURRENT CONTEXT — scene, NPCs, statuses]
    ↓
[DIRECTOR DIRECTIVE — task for this turn]
    ↓
[PLAYER INPUT — most recent, placed last for recency bias]
```

---

## VII. Information Blindness — Chống Toàn Tri

### 7.1 Nguyên Tắc

Đây là **quy tắc quan trọng nhất** của Memory System. NPC KHÔNG PHẢI là thần — họ chỉ biết những gì họ chứng kiến hoặc được kể.

### 7.2 Cơ Chế Thực Thi qua Graphiti

**Quy tắc lọc khi trả `get_npc_brain()`:**

```
NPC "Quan Vũ" yêu cầu brain
    │
    ├── ✅ ALLOWED: Entities/Edges có path trực tiếp từ NPC node
    │     ├── NPC ──REMEMBERS──► Memory (NPC chứng kiến)
    │     ├── NPC ──FEELS_TOWARD──► Player/NPC (emotion tự phát sinh)
    │     ├── NPC ──HAS_PLAN──► Plan (kế hoạch riêng)
    │     ├── NPC ──LOCATED_AT──► Location (vị trí hiện tại)
    │     └── NPC ──BELONGS_TO_FACTION──► Faction (phe phái)
    │
    └── ❌ BLOCKED: Entities/Edges KHÔNG có path từ NPC
          ├── Player ──REMEMBERS──► Memory (suy nghĩ riêng Player)
          ├── Other_NPC ──HAS_PLAN──► Plan (kế hoạch NPC khác)
          ├── WorldEvent ở Location khác
          └── Memories mà NPC không có REMEMBERS edge
```

### 7.3 Witness Tracking

Khi tạo Memory entity, **bắt buộc** ghi `witnesses` — danh sách NPCs chứng kiến:

| Loại sự kiện | Witnesses |
|---|---|
| Đối thoại riêng Player-NPC | Chỉ NPC đó |
| Chiến đấu công khai | Tất cả NPCs in scene |
| Hành động lén lút | Không ai (hoặc NPC phát hiện) |
| Tin đồn lan truyền (Rumor) | NPCs trong cùng Location/Faction |

Memory Agent tự động tạo `REMEMBERS` edge cho mỗi NPC trong `witnesses`.

---

## VIII. Consolidation — Quản Lý Tăng Trưởng Graph

### 8.1 Khi Nào Consolidation?

| Trigger | Ngưỡng | Hành động |
|---|---|---|
| Entity count > threshold | > 500 entities | Gộp low-importance memories |
| Edge count > threshold | > 2000 edges | Prune expired `AFFECTED_BY` edges |
| Turn milestone | Mỗi 50 turns | Scheduled consolidation |
| Retrieval quality giảm | Search latency > 3s | Emergency consolidation |

### 8.2 Chiến Lược Consolidation

**Nguyên tắc: Invalidate, KHÔNG xóa.**

Graphiti tự xử lý invalidation qua bi-temporal model — khi fact mới contradict fact cũ, fact cũ được gán `valid_until` nhưng **vẫn tồn tại** trong graph. Điều này quan trọng cho:
- Time-travel queries (Director xem lại quá khứ)
- Butterfly Engine (so sánh Life 1 vs Life 2)
- Chronicle export (cần full history)

**Quy tắc gộp Memory:**

| Importance | Age (turns) | Hành động |
|---|---|---|
| ≥ 0.7 | Bất kỳ | **Giữ nguyên** — sự kiện quan trọng |
| 0.3 — 0.7 | > 100 turns | **Gộp** — summary thành 1 memory chung |
| < 0.3 | > 50 turns | **Invalidate** — đánh dấu expired |
| < 0.3 | ≤ 50 turns | **Giữ** — còn gần, có thể relevant |

### 8.3 Importance Scoring (giữ nguyên từ Memory Agent v2)

| Loại sự kiện | Importance |
|---|---|
| Chết, Game Over, phản bội | 1.0 |
| Chiến đấu boss, sinh tử | 0.9 |
| Khám phá bí mật lớn, gặp NPC quan trọng | 0.8 |
| Học kỹ năng, nhận vật phẩm quan trọng | 0.7 |
| Đối thoại quan trọng, thay đổi tình cảm | 0.6 |
| Di chuyển, đối thoại thường | 0.3 |
| Skip time, nghỉ ngơi | 0.1 |

---

## IX. Search Strategy — Chiến Lược Truy Vấn

### 9.1 Hybrid Retrieval (Native Graphiti)

Graphiti kết hợp 3 chiến lược search trong 1 query:

| Chiến lược | Dùng cho | Ví dụ query |
|---|---|---|
| **Semantic** (embedding similarity) | Tìm facts liên quan về ý nghĩa | "Quan hệ giữa Player và Tào Tháo" |
| **BM25** (keyword match) | Tìm facts chứa tên/thuật ngữ cụ thể | "Thanh Long Yển Nguyệt Đao" |
| **Graph traversal** | Tìm facts qua mạng quan hệ | "Tất cả NPCs có kế hoạch nhắm Player" |

### 9.2 Query Patterns theo Agent

| Agent | Query Pattern chính | Ví dụ |
|---|---|---|
| **Director** | Broad context search | "Tất cả entities liên quan đến hành động Player tại Kinh Châu" |
| **Director** (Canon) | Timeline lookahead | "Sự kiện nguyên tác tiếp theo sau lượt 50" |
| **NPC Actor** | Entity-scoped search | "Mọi thứ Quan Vũ biết về Player" (filtered by REMEMBERS) |
| **World Sim** | State query | "Player skills + inventory + statuses hiện tại" |
| **Time Agent** | Temporal range query | "NPCs có plan active + statuses sắp hết" |
| **Butterfly Engine** | Cross-group comparison | "So sánh trận Xích Bích trong canon vs game" |
| **Anti-Prophet** | Pattern detection | "Player actions gợi ý biết trước events chưa xảy ra" |

### 9.3 Retrieval Fallback Strategy

Khi search trả về ít/không có kết quả:

1. **Mở rộng query**: Bỏ entity filter, tăng `max_results`
2. **Mở rộng time range**: Tăng khoảng thời gian tìm kiếm
3. **Cross-group search**: Tìm trong Canon Graph nếu Player Graph không có
4. **Default response**: Trả context cơ bản (location, time, basic stats)

---

## X. Error Recovery

### 10.1 Retrieval Failures

| Lỗi | Xử lý |
|---|---|
| Empty retrieval | Fallback: mở rộng search → trả basic context |
| Stale results (expired facts) | Trigger consolidation → retry |
| Conflicting facts | Ưu tiên fact có `valid_from` mới nhất. Nếu confidence thấp, flag cho Director |
| Graphiti timeout | Queue request → retry async. KHÔNG block agent response |

### 10.2 Write Failures

| Lỗi | Xử lý |
|---|---|
| `add_episode` fails | Queue mutations → retry next turn. Game vẫn tiếp tục |
| Entity extraction sai | Auditor detect → Tag Factory re-serialize → retry |
| Duplicate entity created | Graphiti prescribed ontology tự deduplicate by name |
| Neo4j connection lost | Fallback: cache mutations in-memory → flush khi reconnect |

---

## XI. Infrastructure

### 11.1 Yêu Cầu Hạ Tầng

| Component | Option A (MVP) | Option B (Production) |
|---|---|---|
| **Graph DB** | Neo4j Aura Free Tier | Neo4j Aura Professional hoặc Self-hosted Neo4j |
| **Graphiti** | Python SDK, self-hosted | Python SDK, self-hosted |
| **Embedding Model** | Gemini Text Embedding | Gemini Text Embedding |
| **LLM (Entity Extraction)** | Gemini Flash (nhanh, rẻ) | Gemini Flash |
| **Hosting** | Google Cloud Run (cùng backend) | Google Cloud Run |

### 11.2 Latency Budget

| Operation | Target Latency | Ghi chú |
|---|---|---|
| `add_episode` (per turn) | < 5s | Async — không block player response |
| `search` (hybrid) | < 2s | Synchronous — Director cần kết quả |
| Canon Graph ingestion (per chapter) | < 30s | Offline — chạy 1 lần |
| Consolidation | < 10s | Background — trigger async |

> **Quan trọng:** `add_episode` cần LLM inference để extract entities. Xử lý async (background task sau khi trả response cho player) để không ảnh hưởng UX.

### 11.3 Cost Estimate

| Component | Cost/Turn | Cost/Session (200 turns) |
|---|---|---|
| Gemini Flash (entity extraction) | ~$0.001-0.003 | ~$0.2-0.6 |
| Gemini Embedding | ~$0.0001 | ~$0.02 |
| Neo4j Aura | Fixed monthly | Fixed monthly |
| **Total per session** | — | **~$0.3-0.7** |

---

## XII. Tích Hợp với Hệ Thống Khác

### 12.1 Chronicle Export

Khi game kết thúc, Chronicle Export Pipeline cần:
- Query toàn bộ episodes trong `group_id = "session:{sid}"` theo thứ tự `reference_time`
- Mỗi episode chứa narration text → ghép thành chapters
- Graph state (relationships, outcomes) → metadata cho Chronicle

### 12.2 Custom World Builder

Khi player tạo Custom World:
- Novel Upload → chạy Canon Ingestion Pipeline → tạo Canon Graph với `group_id = "canon:custom_{user_id}_{world_id}"`
- Prompt-based → LLM generate structured data → ingest như JSON episodes

### 12.3 World Catalog

- Mỗi WorldTemplate reference `canon_group_id` → link đến Canon Graph tương ứng
- Khi player chọn World → clone relevant bootstrap entities vào session's Player Graph

---

## XIII. Danh Sách Tài Liệu Liên Quan

| File | Nội dung | Quan hệ |
|---|---|---|
| `PRD.md` | PRD tổng thể — Dual Graph Architecture | Nguồn yêu cầu |
| `multi-agent-architecture.md` | Kiến trúc 8 Agent, Graph RAG | Kiến trúc nền |
| `agent-prompts-v2/03-memory-rag-agent.md` | Memory Agent prompt hiện tại | Cần cập nhật tool definitions |
| `agent-prompts-v2/01-director-agent.md` | Director Agent prompt | Consumer chính của Memory tools |
| `agent-prompts-v2/04-npc-actor-agent.md` | NPC Actor prompt | Information Blindness enforcement |
| `agent-prompts-v2/00-overview.md` | GameState schema (LangGraph) | Cần thêm Graphiti fields |

---

## XIV. Open Questions

1. **Graph DB choice:** Neo4j Aura (managed) vs Neo4j self-hosted vs FalkorDB (lighter)?
2. **LLM cho Entity Extraction:** Gemini Flash đủ chất lượng cho Vietnamese text extraction?
3. **Async ingestion:** `add_episode` nên chạy background (sau response) hay blocking (trước response)?
4. **Canon granularity:** 1 chapter = 1 episode, hay chia nhỏ theo scene/paragraph?
5. **Embedding model:** Gemini Text Embedding hay model khác cho Vietnamese semantic search?
6. **Life 1 snapshot:** Dùng bi-temporal query (zero-copy, elegant) hay physical clone sang group_id riêng (simple, explicit)?
