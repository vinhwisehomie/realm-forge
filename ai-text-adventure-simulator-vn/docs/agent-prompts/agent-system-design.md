# Tài Liệu Thiết Kế Hệ Thống Đa Tác Nhân (Multi-Agent System Design)

## 1. Tổng Quan Kiến Trúc Hệ Thống (System Overview)

Hệ thống được thiết kế theo kiến trúc **Workflow Orchestration (Điều phối Luồng)**, có thể sử dụng các framework như **LangChain (LangGraph)** hoặc **AutoGen** làm bộ xương sống. Thay cho một LLM duy nhất xử lý toàn bộ logic như các chatbot tiêu chuẩn, hệ thống này chia nhỏ nhiệm vụ dựa trên triết lý **Chia Vấn Đề Trị Các** (Divide and Conquer), bao gồm 4 Tác nhân (Agents) chính:

1.  **Auditor Agent**: Bộ não logic vật lý.
2.  **NPC Actor Agents**: Tập hợp các diễn viên tự chủ cảm xúc.
3.  **Director Agent**: Nghệ nhân kể chuyện.
4.  **Parser Agent**: Kỹ sư xử lý dữ liệu để cập nhật mảng bộ nhớ.

---

## 2. Lưu Đồ Khối Sự Kiện (Event Flow Architecture)

Dưới đây là sơ đồ luồng dữ liệu theo thời gian thực mỗi khi Người chơi gửi một lệnh đầu vào (Lược đồ sử dụng Mermaid).

```mermaid
sequenceDiagram
    participant P as Người Chơi
    participant O as Tầng Điều Phối (LangGraph)
    participant KG as Knowledge Graph (DB)
    participant AA as Auditor Agent
    participant NA as NPC Agents
    participant DA as Director Agent
    participant PA as Parser Agent

    P->>O: Gửi lệnh: "Tấn công tên lính gác"
    
    Note over O: BƯỚC 1: KIỂM DUYỆT BẢO VỆ
    O->>KG: So sánh Level/Items của Main vs Lính
    KG-->>O: Trả về trạng thái chênh lệch
    O->>AA: [Action] + [Stats]
    AA-->>O: JSON Verdict: (Thất bại vì Lính quá mạnh)

    Note over O: BƯỚC 2: PHẢN ỨNG CỦA CÁC THỰC THỂ
    O->>KG: Lấy thiết lập tính cách của (Lính gác)
    O->>NA: Verdict + Hành động của Main
    NA-->>O: Trả về Suy nghĩ ngầm & Lời mắng chửi hăm dọa

    Note over O: BƯỚC 3: DỆT NÊN CÂU CHUYỆN
    O->>DA: Lời thoại NPC + Verdict + Hành động
    DA-->>O: Text Truyện: "Một cú đấm như vào tảng đá..." (1000 chữ)
    O->>P: Trả về văn xuôi cho Người chơi đọc

    Note over O: BƯỚC 4: KÝ GỬI BỘ NHỚ VÀO ĐẤT MẸ (Bất Đồng Bộ)
    O-)PA: Gửi ngầm đoạn văn xuôi cho Parser
    PA-)O: Chuyển hóa thành `UPDATE_HP -20`, `NPC_RELATION_FALL`
    O-)KG: (Backend Graph) Ghi đè chỉ số HP, Relation Weight...
```

---

## 3. Quản Trị Trạng Thái (State Management & Memory)

Kiến trúc cũ xử lý bộ nhớ bằng cách nén (summarize) hoặc cắt bớt mảng text đưa vào Context, tuy nhiên kiến trúc Multi-Agent này sử dụng mô hình **Vector/Knowledge Graph Backend** (Kết hợp giữa Đồ thị và Nhúng Ngữ nghĩa).

### Cơ chế Knowledge Graph
-   **Node (Nút):** Chứa thông tin cố định. Vd: `(:Character {name: "Nhân vật chính", level: 5})`, `(:Location {name: "Hoàng cung"})`.
-   **Edge (Cạnh/Mối quan hệ):** `(:Character)-[:HATES {weight: 90}]->(:Character)`. Đạo diễn dễ dàng dùng thuật toán *Graph Tracing* để tìm xem ai thù ai thay vì bắt LLM đọc văn bản truyện cũ tự phân tích.

### Quản trị Hội thoại (Conversation Context)
Mỗi Agent cần một lượng ngữ cảnh khác nhau:
*   **Auditor:** Không tải lịch sử tiểu thuyết. Chỉ tải **Chỉ số Node** mới nhất. Tốn siêu ít token.
*   **NPC Actor:** Chỉ tải **5 lượt Tương tác gần nhất** của đúng NPC đó với người chơi (Từ cạnh Graph).
*   **Director:** Cần **10 lượt Chat Story gần nhất** để vào mạch cảm xúc, tuy nhiên đã được "rửa" sạch các mệnh lệnh gốc để giảm tải rác.

---

## 4. Thiết Kế Cơ Chế Giao Tiếp (Message Protocol)

Hệ thống điều phối (Orchestrator) sử dụng cơ chế **Cấu trúc Dịch vụ Định dạng (Structured Output Service Service Pydantic / Zod)**:

*   **Auditor** và **Parser** bị khóa (Forced Output) phải trả về định dạng JSON theo đúng [Schema Validation]. Nếu sinh lỗi (Hallucinate ra markdown bọc ngoài), Orchestrator lập tức chạy hàm Retry Parser.
*   **Director** là Agent duy nhất được trả về dữ liệu kiểu Plain String (hoặc Markdown không tiêu đề).

---

## 5. Chiến Lược Tối Ưu Hóa Tốc Độ và Chi Phí (Cost & Latency Optimization)

Điểm bất cập của Multi-Agent là độ trễ (Latency) khi phải chạy qua 4 cái LLM liên tiếp. Hệ thống áp dụng các giải pháp giảm độ trễ sau:

1.  **Mô hình Kép (Tiered Models):**
    *   **Auditor Agent / Parser Agent:** Không cần IQ quá cao về mặt văn học, chỉ cần phân loại (Classification). Dùng mô hình vừa, siêu rẻ, siêu nhanh (*VD: Gemini 2.5 Flash, GPT-4o-mini, Claude 3.5 Haiku*).
    *   **NPC Actor:** Mô hình cỡ vừa, thiên về nhập vai (Roleplay). Có thể dùng *LLaMA-3 70B* hoặc *Gemini Pro*.
    *   **Director Agent:** Đây là bộ mặt sinh lời của game. Bắt buộc dùng Mô Hình Chuyên Văn siêu lớn, thông minh (*VD: Claude 3.5 Sonnet, Gemini 1.5 Pro*) để hành văn đẳng cấp.
2.  **Xử Lý Bất Đồng Bộ (Asynchronous execution - Bước 4):**
    *   Parser Agent không cần chặn (block) mặt tiền giao diện. Ngay khi Director trả văn bản, người chơi lập tức được đọc Truyện. Cùng lúc đó, Parser chạy ngầm (Background TaskWorker) để bóc JSON và lưu vào Database. Khách hàng cảm thấy tốc độ app phản hồi rất mượt mà.
3.  **NPC Concurrency (Chạy Song Song):**
    *   Nếu hiện trường có 3 NPC? Orchestrator không đưa tuần tự từng người, mà tung ra **3 Promise.all()** đồng thời chạy 3 con NPC Agents song song. Thời gian chờ 3 NPcs bằng thời gian chờ 1 người.

---

## 6. Mở Rộng Hệ Thống (Next-Gen Scalability)

Khi dự án lớn mạnh, Orchestrator có thể nhét thêm các Agents sau vào Workflow mà không thay đổi mã nguồn gốc nhiều:
*   **World-Builder Agent:** Một LLM chạy định kì nền (Cronjob) vào mỗi lần thời gian game qua ngày. Agent này sẽ làm mới Graph: Cập nhật chỉ số NPC, cho NPC random đi chợ, luyện tạp để thế giới tự chuyển động dù Player nhấp nháy mắt cắm rễ ngủ.
*   **SafetyGuard Agent / Moderator:** Can thiệp chuyên biệt để tắt các phân cảnh 18+ hoặc cực đoan nếu app muốn phát hành Stores (iOS/Android). Máy lọc độc lập trước mọi bước kể chuyện.
