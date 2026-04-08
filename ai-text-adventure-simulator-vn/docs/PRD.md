# 📋 RealmForge v3 — Product Requirements Document (PRD)

> **AI Text Adventure Simulator** — Hệ thống tạo truyện tương tác đa tác nhân với thế giới dựng sẵn từ tiểu thuyết kinh điển.

**Version:** 3.0  
**Last Updated:** 2026-04-07  
**Status:** Draft  

---

## I. Tầm Nhìn Sản Phẩm (Product Vision)

RealmForge là một **AI Text Adventure** nơi người chơi bước vào các thế giới tiểu thuyết kinh điển — Tam Quốc, Tây Du Ký, Thủy Hử, Phong Thần, Hồng Lâu Mộng — và viết nên câu chuyện hoàn toàn riêng biệt của mình. Mỗi lần chơi tạo ra một cuốn tiểu thuyết 100K-400K từ duy nhất, có thể chia sẻ hoặc bán trên Chronicle Marketplace.

### Điểm Khác Biệt Cốt Lõi

| Đặc điểm | Mô tả |
|-----------|--------|
| **Thế giới từ tiểu thuyết** | 5 thế giới dựng sẵn từ tác phẩm public domain, graph database riêng cho từng tác phẩm |
| **Dual Graph Architecture** | 2 database đồ thị tách biệt: Canon Graph (tác phẩm gốc) + Player Graph (trải nghiệm người chơi) |
| **8 AI Agents chuyên biệt** | Mỗi agent đảm nhiệm một khía cạnh: kể chuyện, nhập vai NPC, mô phỏng thế giới... |
| **Cơ chế Trọng Sinh** | Tối đa 1 lần hồi quy — quay về cùng thế giới với toàn bộ trí nhớ/kỹ năng |
| **5 Entry Modes** | Xuyên Không, Chuyển Sinh, Nhập Xác, Nhập Vai, Đọc Giả Nhập Thế |
| **Chronicle Marketplace** | Mỗi game = 1 cuốn tiểu thuyết dài, có thể bán cho người đọc khác |
| **Custom World Builder** | Người chơi tự tạo thế giới riêng (tốn nhiều credit hơn) |

---

## II. Đối Tượng Người Dùng

| Persona | Mô tả | Nhu cầu chính |
|---------|--------|---------------|
| **Mộng Khách** | Fan tiểu thuyết kiếm hiệp/cổ trang, muốn "sống" trong thế giới nhân vật yêu thích | Nhập vai vào Tam Quốc, thử thay đổi lịch sử |
| **Tác Giả Bất Đắc Dĩ** | Thích viết truyện nhưng không có thời gian/kỹ năng, muốn AI đồng sáng tác | Tạo ra câu chuyện unique để chia sẻ/bán |
| **Chiến Lược Gia** | Thích game strategy, muốn thử nghiệm "nếu ta làm khác thì sao?" | Cơ chế Trọng Sinh, Butterfly Effect |

---

## III. Nguyên Tắc Thiết Kế Đã Chốt

| # | Nguyên tắc | Chi tiết |
|---|------------|----------|
| 1 | **Game 200+ lượt/kiếp** | Tối đa ~400 lượt (2 kiếp × 200+) |
| 2 | **Player hoàn toàn tự do** | 3 gợi ý + tự nhập hành động bất kỳ |
| 3 | **Ending: Good vs Bad** | Dựa trên Karma Ledger đa chiều, 4 loại ending (2×2 matrix) |
| 4 | **Beats do LLM generate** | Mỗi player nhận Beats khác nhau — trải nghiệm duy nhất |
| 5 | **Director tự quyết Tension** | Autonomous Pacing Engine, không cần can thiệp ngoài |
| 6 | **Tối đa 1 lần Trọng Sinh** | Full memory + full skills + full causal knowledge |
| 7 | **Chronicle: Đọc trả phí** | Player stories → tiểu thuyết → marketplace |
| 8 | **Dual Graph Database** | Canon Graph (read-only, tác phẩm gốc) + Player Graph (mutable, game state) |
| 9 | **5 Official Worlds** | Chỉ dùng tác phẩm public domain |
| 10 | **MVP: Tiếng Việt** | Input/output/tiểu thuyết nguồn đều bằng tiếng Việt |

---

## IV. Kiến Trúc Hệ Thống Tổng Thể

### 4.1 Sơ Đồ Tổng Quan

```
╔════════════════════════════════════════════════════════════════════════╗
║                        WORLD FORGE LAYER                              ║
║  ┌──────────────────────┐    ┌────────────────────────────────────┐   ║
║  │ 📖 NOVEL INGESTION   │    │ 🌐 WORLD CATALOG                  │   ║
║  │    PIPELINE           │    │   5 Official + Community Worlds   │   ║
║  └──────────┬───────────┘    └────────────────┬───────────────────┘   ║
║             │                                  │                      ║
║  ┌──────────▼──────────────────────────────────▼───────────────────┐  ║
║  │ 🗄️ WORLD TEMPLATE STORE                                        │  ║
║  │   WorldTemplate → Clone → WorldInstance per player              │  ║
║  └──────────────────────────────┬──────────────────────────────────┘  ║
╠═════════════════════════════════╪══════════════════════════════════════╣
║                                 │                                     ║
║                    DUAL GRAPH DATABASE LAYER                          ║
║  ┌──────────────────────┐      │     ┌────────────────────────────┐  ║
║  │ 📚 CANON GRAPH       │      │     │ 🎮 PLAYER GRAPH            │  ║
║  │  (READ-ONLY)         │◄─────┤────►│  (MUTABLE)                 │  ║
║  │                      │      │     │                             │  ║
║  │  Nhân vật gốc        │  Clone     │  Player's game state       │  ║
║  │  Sự kiện nguyên tác  │      │     │  Modified NPCs             │  ║
║  │  Quan hệ chính thống │      │     │  New events & memories     │  ║
║  │  Timeline gốc        │      │     │  Karma Ledger              │  ║
║  │  Phe phái/Địa điểm   │      │     │  Beat instances            │  ║
║  └──────────────────────┘      │     │  Diverged relationships    │  ║
║                                 │     └────────────────────────────┘  ║
╠═════════════════════════════════╪══════════════════════════════════════╣
║                                 │                                     ║
║                    ORCHESTRATION LAYER (LangGraph)                    ║
║  ┌──────────────────────────────▼──────────────────────────────────┐  ║
║  │              🎬 DIRECTOR AGENT (Entry Node)                     │  ║
║  │  + Autonomous Pacing Engine    + Anti-Prophet Protocol (L2)     │  ║
║  │  + Karma Judge                 + Beat Forge                     │  ║
║  └────┬──────────────────────────────────────────────┬─────────────┘  ║
║       │                                              │                ║
║  ┌────▼────┐  ┌────────┐  ┌──────────┐  ┌──────────▼──────────┐    ║
║  │📚MEMORY │  │✍️NARR- │  │🎭NPC     │  │📚 MEMORY & RAG     │    ║
║  │& RAG    │  │ ATOR   │  │ ACTOR    │  │    AGENT            │    ║
║  └────┬────┘  └────┬───┘  └────┬─────┘  └─────────────────────┘    ║
║       │            │           │                                     ║
║  ┌────▼────┐  ┌────▼───────────▼─────┐                              ║
║  │🌍WORLD  │  │⏳TIME & EVENT        │                              ║
║  │  SIM    │  │  AGENT               │                              ║
║  └────┬────┘  └────┬────────────────┘                               ║
║       │            │                                                  ║
║  ┌────▼────────────▼─────┐  ┌────────────────┐                      ║
║  │🏭 TAG FACTORY         │  │🔍 AUDITOR      │                      ║
║  └───────────┬───────────┘  └────────▲───────┘                      ║
║              └───────────────────────┘                                ║
╠══════════════════════════════════════════════════════════════════════╣
║                    META-NARRATIVE LAYER                               ║
║  ┌──────────┐  ┌───────────┐  ┌───────────────────┐                 ║
║  │🔄 REBIRTH│  │⚖️ ENDING  │  │📜 CHRONICLE EXPORT│                 ║
║  │ PROTOCOL │  │DETERMINATOR│  │  → Marketplace   │                 ║
║  └──────────┘  └───────────┘  └───────────────────┘                 ║
╚══════════════════════════════════════════════════════════════════════╝
```

### 4.2 Dual Graph Database — Kiến Trúc 2 Đồ Thị

Đây là **điểm khác biệt kiến trúc quan trọng nhất** của RealmForge v3. Mỗi game session vận hành trên **2 database đồ thị riêng biệt**:

#### A. Canon Graph (Đồ Thị Nguyên Tác) — READ-ONLY

```python
class CanonGraph:
    """
    Đồ thị tri thức của tác phẩm gốc.
    Được tạo 1 lần bởi Novel Ingestion Pipeline.
    KHÔNG BAO GIỜ bị thay đổi trong gameplay.
    """
    world_template_id: str          # "tam_quoc_chi"
    
    # === NODES ===
    canon_npcs: list[CanonNPC]      # Lưu Bị, Tào Tháo, Quan Vũ...
    canon_locations: list[CanonLocation]  # Kinh Châu, Xích Bích...
    canon_events: list[CanonEvent]  # Đại chiến Xích Bích, Tam cố thảo lư...
    canon_items: list[CanonItem]    # Thanh Long Yển Nguyệt Đao, Phương Thiên Họa Kích...
    canon_factions: list[CanonFaction]  # Ngụy, Thục, Ngô...
    canon_lore: list[CanonLore]     # Bách khoa thế giới
    
    # === EDGES ===
    canon_relationships: list[CanonRelationship]  # Lưu-Quan-Trương kết nghĩa
    canon_timeline: list[CanonTimelineEdge]       # Sự kiện A → Sự kiện B
    canon_faction_membership: list[CanonMembership]  # Gia Cát Lượng ∈ Thục Hán

class CanonEvent:
    event_id: str                   # "xich_bich_dai_chien"
    name: str                       # "Đại chiến Xích Bích"
    description: str                # Mô tả chi tiết sự kiện
    participants: list[str]         # NPC IDs tham gia
    outcome: str                    # Kết quả trong nguyên tác
    timeline_position: int          # Vị trí trên timeline (thứ tự)
    estimated_game_turn: int        # Ước tính xảy ra ở lượt nào
    player_can_alter: bool          # Player có thể thay đổi?
    divergence_impact: float        # 0.0-1.0: ảnh hưởng Butterfly nếu bị đổi
    prerequisites: list[str]        # Sự kiện phải xảy ra trước
```

**Mục đích Canon Graph:**
1. **Butterfly Engine reference**: So sánh diễn biến game với nguyên tác
2. **Entry Mode knowledge**: Cung cấp "kiến thức tiền kiếp" cho Xuyên Không/Đọc Giả
3. **Anti-Prophet calibration**: Xác định player có đang "biết trước" quá nhiều không
4. **World consistency**: Đảm bảo thế giới tuân theo quy luật/logic của tác phẩm gốc

#### B. Player Graph (Đồ Thị Người Chơi) — MUTABLE

```python
class PlayerGraph:
    """
    Đồ thị tri thức riêng của MỖI game session.
    Được clone từ WorldTemplate lúc bắt đầu game.
    Thay đổi liên tục theo hành động player.
    """
    session_id: str
    player_id: str
    source_template_id: str         # Từ WorldTemplate nào
    entry_mode: str                 # TRANSMIGRATION | REINCARNATION | ...
    
    # === LIVING NODES (thay đổi mỗi lượt) ===
    player: Player                  # Nhân vật người chơi
    active_npcs: list[NPC]          # NPCs đang sống trong thế giới này
    locations: list[Location]       # Địa điểm (có thể bị phá hủy)
    items: list[Item]               # Vật phẩm
    skills: list[Skill]             # Kỹ năng
    statuses: list[Status]          # Buff/debuff
    memories: list[Memory]          # Ký ức (chống toàn tri)
    world_events: list[WorldEvent]  # Sự kiện đã xảy ra
    
    # === NARRATIVE NODES ===
    beats: list[Beat]               # Nhịp kịch (ẩn)
    story_arcs: list[StoryArc]      # Cung truyện
    themes: list[Theme]             # Chủ đề xuyên suốt
    karma_ledger: KarmaLedger       # Sổ nghiệp
    pacing_state: PacingState       # Trạng thái nhịp độ
    planted_elements: list[PlantedElement]  # Yếu tố Chekhov
    
    # === LIFE 2 ONLY ===
    life1_snapshot: PlayerGraph | None  # Snapshot Life 1 (read-only)
    butterfly_state: ButterflyState | None
    prophet_suspicion: ProphetSuspicion | None
    
    # === CROSS-REFERENCE ===
    canon_divergences: list[CanonDivergence]  # Điểm khác nguyên tác
```

#### C. Mối Quan Hệ Giữa 2 Graph

```
CANON GRAPH (Tam Quốc)              PLAYER GRAPH (Session #12345)
┌─────────────────────┐             ┌─────────────────────────────┐
│ [Quan Vũ]           │             │ [Quan Vũ'] ──CLONED_FROM──►│── [Quan Vũ]
│  võ lực: 97         │  Clone@T0   │  võ lực: 97                 │
│  trung thành: Lưu Bị│ ─────────►  │  trung thành: Lưu Bị        │
│                     │             │  + FEELS_TOWARD Player: ?    │
│                     │             │  + new memories from game    │
│                     │             │                              │
│ [Xích Bích Event]   │  Reference  │ [Xích Bích Event']           │
│  outcome: Tào Tháo  │ ◄─────────  │  outcome: ???                │
│  thua trận          │  Compare    │  (player may have changed!)  │
│                     │             │                              │
│ [Kinh Châu]         │             │ [Kinh Châu']                 │
│  thuộc: Lưu Bị      │             │  thuộc: Player (nếu chiếm!)  │
└─────────────────────┘             └─────────────────────────────┘

Cross-Graph Edges:
  CLONED_FROM: PlayerNPC → CanonNPC
  DEVIATES_FROM_CANON: PlayerEvent → CanonEvent  
  REFERENCES_CANON: ButterflyEngine → CanonTimeline
```

#### D. Memory Agent — Truy Vấn 2 Graph

```python
class DualGraphMemoryAgent:
    """Memory Agent mở rộng: truy vấn CẢ 2 graph"""
    
    # === CANON READ (Read-Only) ===
    def get_canon_event_at_turn(self, estimated_turn: int) -> CanonEvent:
        """Sự kiện nguyên tác ước tính xảy ra ở lượt này"""
        
    def get_canon_npc_profile(self, npc_id: str) -> CanonNPC:
        """Profile nguyên tác của NPC (cho comparison)"""
        
    def get_canon_timeline_ahead(self, current_turn: int, lookahead: int) -> list[CanonEvent]:
        """Xem trước timeline nguyên tác (Director dùng để chuẩn bị)"""
    
    def get_canon_relationship(self, npc_a: str, npc_b: str) -> CanonRelationship:
        """Quan hệ nguyên tác giữa 2 NPC"""
    
    # === PLAYER READ/WRITE (như cũ + mở rộng) ===
    def get_player_context(self, query: str) -> dict:
        """Truy vấn Player Graph — logic giữ nguyên v2"""
        
    def compare_with_canon(self, player_event_id: str) -> CanonDivergence:
        """So sánh sự kiện game với nguyên tác → tính divergence"""
        
    def write_canon_divergence(self, divergence: CanonDivergence):
        """Ghi nhận điểm khác nguyên tác vào Player Graph"""
```

---

## V. World Forge — Hệ Thống Thế Giới

### 5.1 World Template

```python
class WorldTemplate:
    template_id: str                    # "tam_quoc_chi"
    source_novel: NovelSource           # Metadata tiểu thuyết nguồn
    
    # === WORLD DEFINITION ===
    name: str                           # "Tam Quốc — Thời Loạn"
    era: str                            # "Cuối Đông Hán, đầu Tam Quốc"
    description: str                    # Mô tả thế giới 500+ từ
    power_system: PowerSystem           # Hệ thống sức mạnh
    factions: list[Faction]             # Phe phái chính
    key_locations: list[LocationSeed]   # Địa điểm quan trọng
    
    # === CANON GRAPH REFERENCE ===
    canon_graph_id: str                 # ID của Canon Graph
    canon_node_count: int               # Số nodes trong Canon Graph
    
    # === BOOTSTRAP DATA (clone vào Player Graph) ===
    bootstrap_nodes: list[GraphNode]    # 50-200 nodes khởi tạo
    bootstrap_edges: list[GraphEdge]    # Quan hệ ban đầu
    hidden_secrets: list[HiddenSecret]  # Bí mật cài sẵn (Plot Twist)
    
    # === NARRATIVE SEEDS ===
    canonical_arcs: list[StoryArcSeed]  # Cốt truyện gốc
    theme_presets: list[Theme]          # Chủ đề xuyên suốt
    beat_templates: list[BeatTemplate]  # Beat mẫu phù hợp setting
    
    # === META ===
    difficulty: str                     # "easy" | "normal" | "hard"
    estimated_turns: int                # 200-400
    tags: list[str]                     # ["#TamQuốc", "#ChiếnTranh"]
    credit_cost: int                    # Credit để chơi
    supported_entry_modes: list[EntryMode]
    
class NovelSource:
    novel_id: str
    title: str                          # "Tam Quốc Diễn Nghĩa"
    author: str                         # "La Quán Trung"
    language: str                       # "vi" (MVP: tiếng Việt only)
    is_public_domain: bool              # PHẢI = True cho Official Worlds
    word_count: int                     # Tổng số từ tiểu thuyết
```

### 5.2 Năm Thế Giới Official (MVP)

| # | Thế giới | Nguồn (Public Domain) | Phe phái chính | Hệ thống sức mạnh | Entry Modes |
|---|----------|----------------------|----------------|-------------------|-------------|
| 1 | **Tam Quốc — Thời Loạn** | Tam Quốc Diễn Nghĩa (La Quán Trung) | Ngụy / Thục / Ngô / Hán Thất / Quần Hùng | Võ tướng + Mưu sĩ + Quân đội | Tất cả 5 |
| 2 | **Tây Du — Ma Giới** | Tây Du Ký (Ngô Thừa Ân) | Thiên Đình / Yêu Giới / Phật Giới / Nhân Giới | Tu tiên / Yêu thuật / Phật pháp | Xuyên Không, Chuyển Sinh, Nhập Vai |
| 3 | **Thủy Hử — Nghĩa Khí** | Thủy Hử Truyện (Thi Nại Am) | Lương Sơn Bạc / Triều Đình / Giang Hồ | Võ thuật + Mưu kế + Quân sự | Tất cả 5 |
| 4 | **Phong Thần — Đại Chiến** | Phong Thần Diễn Nghĩa (Hứa Trọng Lâm) | Thương triều / Châu quốc / Xiển Giáo / Triệt Giáo | Tiên thuật + Pháp bảo | Xuyên Không, Chuyển Sinh, Nhập Vai |
| 5 | **Hồng Lâu — Mộng** | Hồng Lâu Mộng (Tào Tuyết Cần) | Giả phủ / Sử phủ / Vương phủ / Tiết phủ | Chính trị cung đình + Thi ca + Xã hội | Nhập Vai, Nhập Xác |

> **Lưu ý:** Chỉ sử dụng tác phẩm **public domain**. Tác phẩm có bản quyền (Kim Dung, Cổ Long...) chỉ hỗ trợ qua Custom World Builder — player tự chịu trách nhiệm.

### 5.3 Entry Modes (Cách Vào Thế Giới)

| Mode | Tên | Mô tả | Prophet Sensitivity | Butterfly Aggression |
|------|-----|-------|--------------------|--------------------|
| `TRANSMIGRATION` | 🌀 Xuyên Không | Người hiện đại bị kéo vào thế giới tiểu thuyết. Mang kiến thức hiện đại. | 0.7 (cao) | 0.7 |
| `REINCARNATION` | 🔄 Chuyển Sinh | Tái sinh thành em bé/thiếu niên trong thế giới. Fragment ký ức tiền kiếp. | 0.3 (thấp) | 0.3 |
| `POSSESSION` | 👻 Nhập Xác | Nhập vào cơ thể nhân vật đã tồn tại. Kế thừa quan hệ/kỹ năng. | 0.5 (trung) | 0.5 |
| `ROLE_PLAY` | 🎭 Nhập Vai | Player là nhân vật bản địa. Không kiến thức ngoại lai. Pure immersion. | 0.0 (không) | 0.0 |
| `FOREKNOWLEDGE` | 📖 Đọc Giả Nhập Thế | "Người đọc truyện" bị kéo vào. Biết CỐT TRUYỆN GỐC. Mode khó nhất. | 1.0 (max) | 1.0 |

### 5.4 Novel Ingestion Pipeline

```
TIỂU THUYẾT TIẾNG VIỆT (Text/PDF)
    ↓
[Phase 1: Extraction] ← LLM + NLP
    ├── Character Extraction → Canon NPC Nodes
    ├── Location Extraction → Canon Location Nodes
    ├── Relationship Mapping → Canon Relationship Edges
    ├── Power System Analysis → PowerSystem definition
    ├── Faction Detection → Canon Faction Nodes
    ├── Event Extraction → Canon Event Nodes
    └── Timeline Construction → Canon Timeline Edges
    ↓
[Phase 2: Canon Graph Construction]
    ├── Assemble Canon Graph (READ-ONLY)
    ├── LLM Enrichment: Mở rộng personality/backstory cho NPCs
    ├── Validate consistency (quan hệ, timeline)
    └── Estimate game_turn mapping cho events
    ↓
[Phase 3: World Template Construction]
    ├── Select bootstrap_nodes từ Canon Graph (50-200)
    ├── Generate HiddenSecrets dựa trên plot twists gốc
    ├── Generate Beat Templates từ key plot points
    ├── Extract Theme presets
    └── Define Power System rules
    ↓
[Phase 4: Quality Assurance]
    ├── Consistency Check
    ├── Balance Check (phe phái cân bằng)
    ├── Playability Check (đủ content cho 200+ turns)
    └── Human Review (cho Official Worlds)
    ↓
[Phase 5: Publish]
    ├── Canon Graph → Canon Graph Store
    ├── WorldTemplate → Template Store
    └── Generate cover art + metadata
```

### 5.5 Custom World Builder

Player tự tạo thế giới — 2 phương thức:

**A. Novel Upload** — Player upload tiểu thuyết (text/PDF) → Novel Ingestion Pipeline tự động chạy → Player review & customize → Save

**B. Prompt-based** — Player mô tả thế giới bằng text (500-2000 từ) → LLM World Builder generate Canon Graph + WorldTemplate → Player review & customize → Save

**Credit Cost:**

| Phương thức | Credit tạo | Credit chơi/session |
|-------------|-----------|-------------------|
| Chơi Official World | 0 | 5-10 |
| Novel Upload (tạo world) | 50-100 | 5-10 |
| Prompt-based (tạo world) | 30-50 | 5-10 |
| Publish world lên Community | 0 (miễn phí) | Earn 30% revenue |

### 5.6 Game Start Flow

```
Player chọn World từ Catalog
    ↓
Player chọn Entry Mode
    ↓
System:
  1. Load Canon Graph (READ-ONLY reference)
  2. Clone WorldTemplate.bootstrap → Player Graph
  3. Tạo Player node theo Entry Mode:
     - TRANSMIGRATION: modern knowledge, low stats
     - POSSESSION: inherit NPC's stats/relationships
     - ROLE_PLAY: native character, no meta-knowledge
     - ...
  4. Beat Forge generate session-specific Beats
  5. Director Agent khởi động → ACT I bắt đầu
    ↓
Game Loop (200+ lượt)
```

---

## VI. 8 Tác Nhân Chuyên Biệt (The 8 Agents)

> Chi tiết prompts: xem `agent-prompts-v2/`

| # | Agent | Vai trò | Input chính | Output chính |
|---|-------|---------|-------------|--------------|
| 1 | 📚 **Memory & RAG** | Truy xuất/cập nhật **CẢ 2** Graph (Canon + Player) | Query từ Director | Subgraph context |
| 2 | 🎬 **Director** | Game Master, điều phối, anti-god-moding, pacing | Player input + context | Dispatch commands |
| 3 | ✍️ **Narrator** | Viết truyện, văn phong "Đại Thần", 3 giác quan | Director chỉ đạo | Narration text |
| 4 | 🎭 **NPC Actor** | Nhập vai NPC, anti-simp, slow-burn | NPC brain + context | NPC actions/dialogue |
| 5 | 🌍 **World Simulator** | Logic vật lý, skills, items, combat, scenes | State changes | World mutations |
| 6 | ⏳ **Time & Event** | Quản lý timeline, time-skip, sự kiện ngầm | Time passage | Time events, rumors |
| 7 | 🏭 **Tag Factory** | Serialize output → JSON/Command Tags | Raw agent outputs | Structured tags |
| 8 | 🔍 **Auditor** | QA cuối cùng, checklist đa điểm | Tags to validate | Pass/Fail + errors |

---

## VII. Narrative Architecture

> Chi tiết: xem `agent-docs/`

### 7.1 Cấu Trúc 5 Hồi × 2 Kiếp

```
KIẾP 1 — "Kiếp Nguyên Thủy" (~200 lượt)
  ACT I  → Gieo Mầm       (1-40)       Tension: 0.0-0.3
  ACT II → Sóng Ngầm       (41-90)      Tension: 0.2-0.6
  ACT III→ Bước Ngoặt      (91-130)     Tension: 0.5-0.8
  ACT IV → Bão Tố          (131-180)    Tension: 0.6-0.9
  ACT V  → Phán Quyết      (181-210+)   Tension: 0.8-1.0
  → 💀 Bad Ending / Chết

  ──── 🔄 TRỌNG SINH (Quay về Lượt 1, cùng thế giới) ────

KIẾP 2 — "Kiếp Hồi Quy" (~200 lượt)
  ACT I' → Tái Sinh         (1'-40')    Tension: 0.2
  ACT II'→ Phân Kỳ          (41'-90')   Tension: 0.3-0.6
  ACT III'→ Butterfly Storm (91'-130')  Tension: 0.5-0.8
  ACT IV'→ Cơn Bão Cuối    (131'-180') Tension: 0.7-0.9
  ACT V' → Phán Quyết Cuối (181'-210+) Tension: 0.9-1.0
  → 👑 Good Ending HOẶC 💀 Bad Ending (VĨNH VIỄN)
```

### 7.2 Ending Matrix 2×2

```
                    KIẾP 2 KARMA
               BAD (-100→-30)    │   GOOD (+30→+100)
           ┌─────────────────────┼───────────────────────┐
  KIẾP 1   │   💀 "VĨNH ĐỌA"    │   🌅 "CỨU CHUỘC"     │
  BAD      │   Không thay đổi    │   Redemption Arc      │
           ├─────────────────────┼───────────────────────┤
  KIẾP 1   │   🌑 "SA NGỤC"      │   👑 "THIÊN MỆNH"    │
  GOOD     │   Fall from grace   │   True Good Ending    │
           └─────────────────────┴───────────────────────┘
```

### 7.3 Hệ Thống Chính

| Hệ thống | Mục đích | Tài liệu chi tiết |
|-----------|----------|-------------------|
| **Narrative Spine** | Cấu trúc 5 Hồi, Multi-Arc, Chekhov Protocol | `01-narrative-spine.md` |
| **Beat Forge** | Sinh nhịp kịch procedural, Divergence Traps (L2) | `02-beat-forge.md` |
| **Karma Ledger** | 5 chiều Karma ẩn, Ending Matrix 2×2 | `03-karma-ledger.md` |
| **Autonomous Pacing** | Director tự quyết Tension, Wave Pattern | `04-autonomous-pacing.md` |
| **Rebirth Protocol** | Hồi Quy max 1 lần, Butterfly Engine, Anti-Prophet | `05-rebirth-protocol.md` |
| **Chronicle Marketplace** | Xuất truyện → tiểu thuyết → bán | `06-chronicle-marketplace.md` |
| **Graph RAG Extensions** | Schema Node/Edge mở rộng | `07-graph-rag-extensions.md` |
| **World Forge** | Thế giới dựng sẵn + tự tạo, Dual Graph | `08-world-forge.md` |

---

## VIII. Chronicle Marketplace

Mỗi game session (200-400 lượt × 500-1000 từ/lượt) = **100K-400K từ** = **1 cuốn tiểu thuyết dài**.

### Pipeline
```
Game End → Thu thập narration → Scene Segmentation → Chapter Assembly 
→ Volume Assembly → Book Metadata → Export (Markdown/PDF/ePub)
```

### Revenue Share
| Bên | Phần trăm |
|-----|-----------|
| Player (tác giả) | 70% |
| Platform (RealmForge) | 30% |

### Features
- 3 chương đầu miễn phí preview
- Rating 5 sao + bình luận
- Trending xếp hạng
- Categories theo Genre, Ending Type, Tags
- Auto-generated: title, synopsis, cover art
- Spoiler protection

---

## IX. Credit Economy (Tạm Định)

| Hành động | Credit |
|-----------|--------|
| Chơi Official World (1 session) | 5-10 |
| Tạo Custom World (Novel Upload) | 50-100 |
| Tạo Custom World (Prompt-based) | 30-50 |
| Publish Custom World | 0 (miễn phí) |
| Đọc Chronicle (marketplace) | Giá do tác giả đặt |

---

## X. Tech Stack (Dự Kiến)

| Layer | Technology |
|-------|-----------|
| **Orchestration** | LangGraph / LangChain |
| **LLM** | Gemini (primary), fallback options |
| **Canon Graph DB** | Neo4j / NetworkX (read-only per world) |
| **Player Graph DB** | Neo4j / NetworkX (per session, mutable) |
| **Backend** | Python (FastAPI) |
| **Storage** | Firestore (user data, sessions, chronicles) |
| **Hosting** | Google Cloud Run |

---

## XI. MVP Scope

### Trong Scope (MVP)

- [x] 5 Official Worlds (public domain, tiếng Việt)
- [x] Dual Graph Architecture (Canon + Player)
- [x] 8 Agents hoàn chỉnh
- [x] 5 Entry Modes
- [x] Cấu trúc 5 Hồi × 2 Kiếp
- [x] Rebirth Protocol (max 1 lần)
- [x] Karma Ledger 5 chiều
- [x] Ending Matrix 2×2
- [x] Beat Forge procedural
- [x] Autonomous Pacing Engine
- [x] Chronicle Export (Markdown/PDF)
- [x] Credit economy cơ bản
- [x] Novel Ingestion Pipeline (cho Official Worlds)

### Ngoài Scope (Post-MVP)

- [ ] Cross-World Multiverse (nhảy giữa các thế giới)
- [ ] Custom World Builder (cho users)
- [ ] Community World Marketplace
- [ ] Tác phẩm không phải public domain
- [ ] Đa ngôn ngữ (tiếng Trung, tiếng Anh)
- [ ] Voice interaction
- [ ] Chronicle Marketplace (mua/bán)
- [ ] Mobile app

---

## XII. Danh Sách Tài Liệu

| # | File | Nội dung |
|---|------|----------|
| — | `PRD.md` | Tài liệu này — PRD tổng thể |
| — | `multi-agent-architecture.md` | Kiến trúc 8 Agent, Graph RAG, Plot Twist Engine |
| 0 | `agent-docs/00-narrative-architecture-overview.md` | Tổng quan Narrative Architecture |
| 1 | `agent-docs/01-narrative-spine.md` | 5 Hồi, Multi-Arc, Chekhov Protocol |
| 2 | `agent-docs/02-beat-forge.md` | Sinh Beat procedural |
| 3 | `agent-docs/03-karma-ledger.md` | Sổ Nghiệp, Ending Matrix |
| 4 | `agent-docs/04-autonomous-pacing.md` | Pacing Engine, Tension management |
| 5 | `agent-docs/05-rebirth-protocol.md` | Hồi Quy, Butterfly Engine, Anti-Prophet |
| 6 | `agent-docs/06-chronicle-marketplace.md` | Xuất truyện, marketplace |
| 7 | `agent-docs/07-graph-rag-extensions.md` | Graph RAG schema mở rộng |
| 8 | `agent-docs/08-world-forge.md` | World Forge (TBD) |
| — | `agent-prompts-v2/00-overview.md` | Tổng quan kiến trúc agents |
| 1-8 | `agent-prompts-v2/0X-*.md` | Prompt chi tiết cho từng Agent |
