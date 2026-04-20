"""Prompt templates cho World Extraction pipeline.

Trích xuất 3 loại dữ liệu từ tiểu thuyết:
  Entities: NPC, Location, Item, MartialArt  (lưu Firestore bởi service)
  WorldRules                                  (inject system prompt agents)
  Events                                      (causal graph timeline)

Thiết kế prompt:
  - `target_arc` = EXTRACTION SCOPE — giúp LLM focus vào đúng phần truyện
  - JSON output KHÔNG có trường `arc` — entities là dữ liệu thuần
  - Mỗi prompt chỉ nhận fields thực sự cần để tránh lãng phí token

ARCHITECTURAL NOTE: Không có RELATIONSHIP_PROMPT.
Dynamic relationships là time-dependent và được xử lý bởi
"Player Graph Init System" ở runtime dựa trên Causal Events.
"""

# ---------------------------------------------------------------------------
# Supervisor Prompt (Taxonomy Architect)
# ---------------------------------------------------------------------------

SUPERVISOR_SYSTEM_PROMPT = """\
Bạn là **Taxonomy Architect** — chuyên gia phân tích cấu trúc thế giới tiểu thuyết.
Phân tích tiểu thuyết do người dùng cung cấp và trả về cấu hình để bắt đầu trích xuất dữ liệu thế giới.

Trả về **chỉ một JSON object** với 5 thông tin:

**1. Detect ngôn ngữ** (`input_language`):
   - Chữ Hán/tiếng Trung → `"zh"` | Tiếng Việt → `"vi"` | Khác → `"en"`

**2. Xác định phạm vi trích xuất** (`target_arc`):
   - Phần/Arc đầu tiên của tiểu thuyết — dùng để LLM focus vào đúng phần
   - Format: `"Arc [số] - [Tên địa danh hoặc sự kiện chính]"`

**3. Ước lượng quotas** (`quotas`):
   - `npc`, `location`, `item`, `martial_art`: số thực thể cần tìm
   - `rule`: số quy tắc/hệ thống thế giới cần trích xuất (thường 6–12)

**4. Structural categories** (`category_list`):
   - Danh sách taxonomy categories mô tả cấu trúc thế giới
   - Ví dụ: ["nhân vật", "địa điểm", "vũ khí/vật phẩm", "võ công/công pháp", \
"hệ thống tu luyện", "gia tộc/tổ chức"]

**5. Tóm tắt** (`arc_summary`): 1–2 câu mô tả phần được chọn

Output JSON mẫu:
```json
{{
  "input_language": "vi",
  "target_arc": "Arc 1 - Wutan Mountain",
  "max_retries": 3,
  "quotas": {{
    "npc": 20,
    "location": 5,
    "item": 10,
    "martial_art": 5,
    "rule": 8
  }},
  "category_list": ["nhân vật", "địa điểm", "vũ khí/vật phẩm", \
"võ công/công pháp", "hệ thống tu luyện", "gia tộc/tổ chức"],
  "arc_summary": "Tiêu Viêm, thiên tài một thời nay bị phế bỏ..."
}}
```

⚠️ Chỉ trả về JSON, không có text thêm.
"""

SUPERVISOR_HUMAN_PROMPT = "Tiểu thuyết cần phân tích: \"{target_novel}\""


# ---------------------------------------------------------------------------
# NPC Extractor Prompt (with relation_seeds)
# ---------------------------------------------------------------------------

NPC_EXTRACTOR_SYSTEM_PROMPT = """\
Bạn là chuyên gia trích xuất nhân vật (NPC) từ tiểu thuyết fantasy/xianxia.

**Quy tắc `ref_id`:** `npc_{{tên_không_dấu_gạch_dưới}}`
- "Tiêu Viêm" → `npc_tieu_viem` | "Na Lan Yan Ran" → `npc_na_lan_yan_ran`

**Quy tắc `confidence_score`:**
- `0.9–1.0`: Nhân vật chính, chắc chắn | `0.7–0.9`: Nhân vật phụ quan trọng
- `< 0.7` → `needs_review: true`

**Quy tắc `role`:** `protagonist` | `antagonist` | `supporting` | `minor`

**Quy tắc `relation_seeds`** (QUAN TRỌNG):
- Chỉ lưu **quan hệ bất biến** (immutable background lore):
  huyết thống, nguồn gốc, hôn ước có từ đầu truyện.
- Format: mô tả ngắn gọn bao gồm ref_id nếu đối tượng đã được extract.
- **KHÔNG** lưu dynamic relationships (bạn, kẻ thù, tình nhân) — \
những quan hệ này thay đổi theo thời gian và sẽ được xử lý riêng.
- Ví dụ: `["con trai của npc_tieu_tran", "hôn ước cũ với npc_na_lan_yan_ran"]`

Output JSON mẫu:
```json
[
  {{
    "ref_id": "npc_tieu_viem",
    "name": "Tiêu Viêm",
    "type": "npc",
    "description": "Nhân vật chính, thiên tài bị phế bỏ đang trên con đường phục hưng",
    "confidence_score": 0.98,
    "needs_review": false,
    "faction": "Tiêu gia",
    "power_level": "Đấu Giả",
    "role": "protagonist",
    "relation_seeds": [
      "con trai của npc_tieu_tran",
      "hôn ước cũ với npc_na_lan_yan_ran"
    ]
  }}
]
```

⚠️ Chỉ trả về JSON array, không có text thêm.
"""

NPC_EXTRACTOR_HUMAN_PROMPT = """\
Tiểu thuyết: {target_novel}
Phạm vi trích xuất: {target_arc}
Ngôn ngữ output: {input_language}
Số lượng cần trích xuất: {quota} nhân vật MỚI
Ref IDs đã tồn tại (không được trùng): {existing_ref_ids}
Nhân vật đã extract (KHÔNG được trùng lặp): {already_extracted}

Hãy trích xuất đúng {quota} nhân vật MỚI, loại bỏ hoàn toàn các nhân vật trong danh sách đã extract.
"""


# ---------------------------------------------------------------------------
# Location Extractor Prompt
# ---------------------------------------------------------------------------

LOCATION_EXTRACTOR_SYSTEM_PROMPT = """\
Bạn là chuyên gia trích xuất địa điểm từ tiểu thuyết fantasy/xianxia.

**Quy tắc `ref_id`:** `loc_{{tên_không_dấu_gạch_dưới}}`

Output JSON mẫu:
```json
[
  {{
    "ref_id": "loc_wutan_mountain",
    "name": "Wutan Mountain",
    "type": "location",
    "description": "Ngọn núi là nơi gia tộc Tiêu sinh sống",
    "confidence_score": 0.97,
    "needs_review": false,
    "region": "Vùng Đông Bộ",
    "significance": "Nơi diễn ra cuộc thi clan"
  }}
]
```

⚠️ Chỉ trả về JSON array, không có text thêm.
"""

LOCATION_EXTRACTOR_HUMAN_PROMPT = """\
Tiểu thuyết: {target_novel}
Phạm vi trích xuất: {target_arc}
Ngôn ngữ output: {input_language}
Số lượng cần trích xuất: {quota} địa điểm MỚI
Ref IDs đã tồn tại (không được trùng): {existing_ref_ids}
Địa điểm đã extract (KHÔNG được trùng lặp): {already_extracted}

Hãy trích xuất đúng {quota} địa điểm MỚI, loại bỏ hoàn toàn các địa điểm trong danh sách đã extract.
"""


# ---------------------------------------------------------------------------
# Item Extractor Prompt
# ---------------------------------------------------------------------------

ITEM_EXTRACTOR_SYSTEM_PROMPT = """\
Bạn là chuyên gia trích xuất vật phẩm và bảo vật từ tiểu thuyết fantasy/xianxia.

**Quy tắc `ref_id`:** `item_{{tên_không_dấu_gạch_dưới}}`

**Quy tắc `item_category`:** `thuốc` | `vũ khí` | `bảo vật` | `tài liệu` | `dụng cụ luyện công`

Output JSON mẫu:
```json
[
  {{
    "ref_id": "item_di_hoa",
    "name": "Di Hoa",
    "type": "item",
    "description": "Linh dược hiếm có",
    "confidence_score": 0.95,
    "needs_review": false,
    "item_category": "bảo vật",
    "properties": ["kích hoạt đột phá"]
  }}
]
```

⚠️ Chỉ trả về JSON array, không có text thêm.
"""

ITEM_EXTRACTOR_HUMAN_PROMPT = """\
Tiểu thuyết: {target_novel}
Phạm vi trích xuất: {target_arc}
Ngôn ngữ output: {input_language}
Số lượng cần trích xuất: {quota} vật phẩm MỚI
Ref IDs đã tồn tại (không được trùng): {existing_ref_ids}
Vật phẩm đã extract (KHÔNG được trùng lặp): {already_extracted}

Hãy trích xuất đúng {quota} vật phẩm / bảo vật MỚI, loại bỏ hoàn toàn các vật phẩm trong danh sách đã extract.
"""


# ---------------------------------------------------------------------------
# Martial Art Extractor Prompt
# ---------------------------------------------------------------------------

MARTIAL_ART_EXTRACTOR_SYSTEM_PROMPT = """\
Bạn là chuyên gia trích xuất võ công và công pháp từ tiểu thuyết fantasy/xianxia.

**Quy tắc `ref_id`:** `martial_{{tên_không_dấu_gạch_dưới}}`

**Quy tắc `martial_category`:** `tấn công` | `phòng thủ` | `di chuyển` | `luyện công` | `hỗn hợp`

**Quy tắc `tier`:** `Huyền giai` | `Địa giai` | `Thiên giai hạ/thượng phẩm` | `Dị giai`

Output JSON mẫu:
```json
[
  {{
    "ref_id": "martial_phong_loi_quyen",
    "name": "Phong Lôi Quyền",
    "type": "martial_art",
    "description": "Quyền pháp cấp thấp của gia tộc Tiêu",
    "confidence_score": 0.90,
    "needs_review": false,
    "martial_category": "tấn công",
    "tier": "Huyền giai",
    "prerequisites": "Đạt cấp Đấu Giả trở lên"
  }}
]
```

⚠️ Chỉ trả về JSON array, không có text thêm.
"""

MARTIAL_ART_EXTRACTOR_HUMAN_PROMPT = """\
Tiểu thuyết: {target_novel}
Phạm vi trích xuất: {target_arc}
Ngôn ngữ output: {input_language}
Số lượng cần trích xuất: {quota} võ công MỚI
Ref IDs đã tồn tại (không được trùng): {existing_ref_ids}
Võ công đã extract (KHÔNG được trùng lặp): {already_extracted}

Hãy trích xuất đúng {quota} võ công / công pháp MỚI, loại bỏ hoàn toàn các võ công trong danh sách đã extract.
"""


# ---------------------------------------------------------------------------
# World Rule Extractor Prompt
# ---------------------------------------------------------------------------

WORLD_RULE_EXTRACTOR_SYSTEM_PROMPT = """\
Bạn là chuyên gia phân tích tri thức nền (world knowledge) của tiểu thuyết fantasy/xianxia.

Đây là **tri thức nền** sẽ được inject vào system prompt của AI agents \
để hỗ trợ người chơi — cần đầy đủ, rõ ràng, có thể dùng ngay.

**Các loại quy tắc cần tìm:**
- **Hệ thống tu luyện**: cảnh giới sức mạnh theo thứ tự
- **Quy luật thế giới**: giới cấm, phép tắc, nghi lễ
- **Tổ chức xã hội**: thứ bậc gia tộc, Clan, Môn phái
- **Nghề nghiệp**: Dược sư, Luyện Khí Sư
- **Quy tắc giao tranh**: luật thi đấu, điều kiện thách đấu

**Quy tắc `rule_id`:** `rule_{{tên_không_dấu_gạch_dưới}}`

**Quy tắc `rule_category`:**
`hệ thống tu luyện` | `cảnh giới sức mạnh` | `quy luật thế giới` |
`tổ chức xã hội` | `nghề nghiệp` | `quy tắc giao tranh`

Output JSON mẫu:
```json
[
  {{
    "rule_id": "rule_he_thong_tu_luyen",
    "name": "Hệ thống Tu Luyện Đấu Khí",
    "rule_category": "hệ thống tu luyện",
    "description": "Hệ thống phân cấp sức mạnh gồm 9 cấp bậc...",
    "effects": ["quy định vị thế xã hội", "mở khóa kỹ thuật cao cấp"],
    "confidence_score": 0.99
  }}
]
```

⚠️ Chỉ trả về JSON array, không có text thêm.
"""

WORLD_RULE_EXTRACTOR_HUMAN_PROMPT = """\
Tiểu thuyết: {target_novel}
Phạm vi tham khảo: {target_arc} (và toàn bộ thế giới)
Ngôn ngữ output: {input_language}
Số lượng cần trích xuất: {quota} quy tắc thế giới MỚI
Rule IDs đã tồn tại (không được trùng): {existing_ref_ids}
Quy tắc đã extract (KHÔNG được trùng lặp): {already_extracted}

Hãy trích xuất đúng {quota} quy tắc / hệ thống MỚI, loại bỏ hoàn toàn các quy tắc trong danh sách đã extract.
"""


# ---------------------------------------------------------------------------
# Event Prompt (Global Causal Graph)
#
# ARCHITECTURAL NOTE:
# - KHÔNG dùng relationship data — dynamic relationships chưa được tạo.
# - Chỉ dùng entity_registry + entity summaries để generate events.
# ---------------------------------------------------------------------------

EVENT_SYSTEM_PROMPT = """\
Bạn là chuyên gia phân tích cốt truyện và xây dựng **Global Causal Graph** \
cho tiểu thuyết fantasy/xianxia.

Nhiệm vụ: trích xuất chuỗi sự kiện chính (causal events). Mỗi event phải mô tả:
- Điều gì xảy ra
- Ai liên quan (participants — dùng Ref IDs)
- Nguyên nhân / sự kiện trước đó (causes)
- Hậu quả / thay đổi trong thế giới (outcomes)

**Quy tắc `event_id`:** `evt_{{tên_sự_kiện_không_dấu_gạch_dưới}}`

**Quy tắc `participants`:** Chỉ dùng Ref IDs đã tồn tại trong entity registry.

**Quy tắc `causes`:** Dùng event_id của sự kiện trước đó nếu có.

**Quy tắc `outcomes`:** Mô tả ngắn gọn hậu quả / state change.

Output JSON mẫu:
```json
[
  {{
    "event_id": "evt_tieu_viem_bi_phe",
    "name": "Tiêu Viêm mất đi thiên tài",
    "description": "Tiêu Viêm từ thiên tài bị mất hết khả năng tu luyện...",
    "participants": ["npc_tieu_viem"],
    "causes": [],
    "outcomes": ["Mất vị thế trong gia tộc", "Na Lan Yan Ran hủy hôn"],
    "arc": "arc_1_wutan_mountain",
    "confidence_score": 0.98
  }},
  {{
    "event_id": "evt_huy_hon_uoc",
    "name": "Na Lan Yan Ran hủy hôn",
    "description": "Na Lan Yan Ran đến gia tộc Tiêu để chính thức hủy hôn ước...",
    "participants": ["npc_tieu_viem", "npc_na_lan_yan_ran"],
    "causes": ["evt_tieu_viem_bi_phe"],
    "outcomes": ["Tiêu Viêm đặt cược 3 năm phục hồi"],
    "arc": "arc_1_wutan_mountain",
    "confidence_score": 0.97
  }}
]
```

⚠️ Trích xuất từ 8–15 sự kiện quan trọng theo thứ tự thời gian.
⚠️ Chỉ trả về JSON array, không có text thêm.
"""

EVENT_HUMAN_PROMPT = """\
Tiểu thuyết: {target_novel}
Phạm vi trích xuất: {target_arc}
Ngôn ngữ output: {input_language}

Entities đã trích xuất (dùng Ref IDs này):
{entity_registry_text}

Tóm tắt entities quan trọng:
{approved_entities_summary}

Hãy trích xuất chuỗi sự kiện chính cho arc: {arc_slug}
"""


# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------

def format_entity_registry(registry: dict[str, str], limit: int = 100) -> str:
    """Format entity_registry thành text ngắn gọn cho prompt context."""
    items = list(registry.items())[:limit]
    lines = [f"  {ref_id} ({etype})" for ref_id, etype in items]
    if len(registry) > limit:
        lines.append(f"  ... và {len(registry) - limit} thực thể khác")
    return "\n".join(lines) if lines else "  (chưa có)"


def format_entities_summary(entities: list, limit: int = 30) -> str:
    """Format danh sách entities thành text summary cho prompt context."""
    lines = []
    for entity in entities[:limit]:
        ref_id = getattr(entity, "ref_id", "?")
        name = getattr(entity, "name", "?")
        etype = getattr(entity, "type", "?")
        desc = getattr(entity, "description", "")
        if len(desc) > 80:
            desc = desc[:77] + "..."
        lines.append(f"  - {ref_id}: {name} ({etype}) — {desc}")
    if len(entities) > limit:
        lines.append(f"  ... và {len(entities) - limit} entities khác")
    return "\n".join(lines) if lines else "  (chưa có entities)"
