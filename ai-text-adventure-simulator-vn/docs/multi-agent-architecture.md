# Kiến Trúc Đa Tác Nhân (Multi-Agent Architecture v2) dành cho AI Text Adventure

Tuyên ngôn ban đầu của hệ thống `RealmForge` sử dụng một "Mega Prompt" (tất cả quy tắc gom vào 1 lượt gọi API). Dù được tối ưu tốt, nó vẫn gặp giới hạn về Context Window (dễ quên luật) và khó khăn trong việc mở rộng. 

Bản thiết kế **Multi-Agent Architecture v2** này sử dụng **LangGraph/LangChain** làm framework điều phối (Orchestration) và **Graph RAG** làm lõi dữ liệu trung tâm, chia tách hệ thống thành **8 Agents chuyên biệt**. Sự nâng cấp này giúp game đạt được độ sâu về cốt truyện, tính logic tuyệt đối và khả năng nhúng các plot-twist (cú lừa) đậm chất điện ảnh.

---

## I. Sơ Đồ Kiến Trúc Tổng Thể (LangGraph StateGraph)

Luồng dữ liệu không còn là một đường thẳng LLM in/out nguyên khối, mà là một mạng lưới các agent hoạt động song song và tuần tự:

```mermaid
graph TD
    Player["🎮 Player Input"] --> Director

    subgraph "Orchestration Layer (LangGraph)"
        Director["🎬 Director Agent\n(Điều phối viên & Game Master)"]
    end

    subgraph "Data Layer (Graph RAG)"
        GraphDB[("🧠 Knowledge Graph\n(Neo4j / NetworkX)")]
        MemoryAgent["📚 Memory & RAG Agent\n(Truy xuất & Cập nhật)"]
    end

    subgraph "Content Generation Layer"
        Narrator["✍️ Narrator Agent\n(Người kể chuyện & Đạo diễn hình ảnh)"]
        NPC_Actor["🎭 NPC Actor Agent\n(Nhập vai NPC)"]
    end

    subgraph "World Simulation Layer"
        WorldSim["🌍 World Simulator Agent\n(Xử lý logic vật lý)"]
        TimeMaster["⏳ Time & Event Agent\n(Quản lý dòng thời gian)"]
    end

    subgraph "Validation Layer"
        TagFactory["🏭 Tag Factory Agent\n(Đóng gói dữ liệu)"]
        Auditor["🔍 Auditor Agent\n(Thanh tra chất lượng)"]
    end

    Director -->|"1. Lấy toàn cảnh"| MemoryAgent
    MemoryAgent <-->|"Duyệt đồ thị"| GraphDB
    MemoryAgent -->|"2. Trả Subgraph"| Director

    Director -->|"3. Giao việc"| Narrator
    Director -->|"3. Giao việc"| NPC_Actor
    Director -->|"3. Giao việc"| WorldSim
    Director -->|"3. Giao việc"| TimeMaster

    Narrator --> TagFactory
    NPC_Actor --> TagFactory
    WorldSim --> TagFactory
    TimeMaster --> TagFactory
    
    TagFactory -->|"Serialize"| Auditor
    Auditor -->|"Pass ✅"| Director
    Auditor -->|"Fail ❌ (Retry)"| TagFactory

    TagFactory -->|"Ghi dữ liệu"| MemoryAgent
    MemoryAgent -->|"Cập nhật"| GraphDB

    Director -->|"Tổng hợp Response"| Player
```

---

## II. Giao Thức Đột Phá: Graph RAG & Plot Twist Engine

### 1. Đồ Thị Tri Thức (Graph RAG) thay vì Array/JSON phẳng
*   **Vấn đề cũ:** Lưu dữ liệu dạng danh sách. Mỗi lần truy vấn phải đọc toàn bộ, AI khó nhận diện mối quan hệ chéo (VD: Tìm NPC thù Main VÀ đang ở cùng thành phố).
*   **Giải pháp:** Bất cứ khái niệm nào (`Player`, `NPC A`, `Pháp Bảo B`, `Thành phố C`, `Ký ức Y`) sinh ra đều là một Node (Đỉnh). Sự tương tác tạo ra Cạnh (Edge) có Trọng số.
*   **Sức mạnh vượt trội:** 
    *   Truy vấn O(1) theo quan hệ mạng lưới.
    *   Micro-RAG: Bơm chính xác những mảnh ghép ký ức liên quan nhất vào Prompt của từng Agent dựa trên sự tương đồng (Semantic) và khoảng cách đồ thị (Proximity).

### 2. Plot Twist Engine (Cỗ Máy Tạo Bất Ngờ)
Một điểm yếu chí tử của AI Text RPG là thế giới bị "phẳng" do NPC chỉ được đẻ ra theo hướng phản ứng ngẫu nhiên. RealmForge v2 giải quyết bằng cơ chế:
*   **Hạt Giống Cốt Truyện (World Bootstrapping):** Ngay ở Lượt 0 (khi bắt đầu game), hệ thống tự động chạy ngầm một kịch bản khởi tạo. Nó "bơm" trước vào Graph RAG 5-10 Node cốt lõi (1 Trùm cuối, phe phái đối nghịch, kẻ phản bội nằm vùng...) ở trạng thái ẩn (`isInScene=false`). Từ đó, thế giới có sẵn "tường thành" âm mưu để người chơi khám phá, thay vì tạo ra từ hư vô.
*   **Mạng Nhện Ngầm (`HiddenSecret`):** Khi `World Sim` đẻ ra một NPC mới (có tên/vai trò), nó có xác suất 10-20% **BẮT BUỘC** phải móc nối NPC này vào một sự kiện hoặc phe phái đã Bootstrapping từ trước (Ví dụ: Kẻ hầu bàn thực chất là gián điệp của tổ chức X).
*   **Ngòi Nổ (Detonation):** `Director Agent` liên tục soi chiếu Graph RAG. Khi người chơi vô tình hành động chạm vào sợi dây `HiddenSecret` này, Director sẽ "giật dây" ép `Narrator` và `NPC Actor` quay xe, lật mặt (Plot Twist), tạo cảm giác thế giới này đã được sắp đặt từ trước cực kỳ chặt chẽ.

---

## III. Chi Tiết 8 Tác Nhân (The 8 Agents)

### 1. 📚 Memory & RAG Agent (Kẻ Nắm Giữ Chân Lý)
*   **Vai trò:** Cầu nối Data Layer duy nhất. Không có LLM logic truyện, thuần túy chạy LangChain Tools để truy xuất (Read) và Cập nhật (Write) Knowledge Graph.
*   **Nguyên tắc:** Lọc thông tin chống toàn tri (Information Blindness) cho NPC. Trực tiếp chạy thuật toán tính điểm Quan trọng (Importance Scoring) cho từng sự kiện.

### 2. 🎬 Director Agent (Game Master / Nhà Điều Phối)
*   **Vai trò:** Đọc Input người chơi, gọi Memory Agent lấy bối cảnh, thẩm định mưu kế (Anti-God-Moding) và chỉ đạo các Agent bên dưới.
*   **Nhiệm vụ tối thượng:** Canh giữ tỷ lệ nhịp độ truyện (Pacing), chặn đứng mọi hành vi "phá game" của người chơi (Tẩy não vô lý, ảo tưởng sức mạnh). Ở cuối lượt, Director tổng hợp báo cáo từ mọi người để xuất phản hồi hoàn chỉnh.

### 3. ✍️ Narrator Agent (Nhà Văn / Đạo Diễn Hình Ảnh)
*   **Vai trò:** Đảm nhiệm 100% việc viết lách, gọt giũa ngôn từ.
*   **Nguyên tắc:** Áp dụng "Văn phong Đại thần", quy tắc 3 giác quan (Sensory Overload). Ngặt nghèo trong việc sử dụng "Show, don't tell". Chuyên xử lý các giao thức lãng mạn/Erotica sâu sắc một cách đậm chất văn học.

### 4. 🎭 NPC Actor Agent (Diễn Viên Nhập Vai)
*   **Vai trò:** Tải "não bộ" của NPC từ Memory Agent để ra quyết định sống thực sự dưới góc độ của NPC.
*   **Nguyên tắc:** Chống "Simp" (Anti-NTR/Dependency). Nhân vật phải phát triển từ từ (Slow-burn). Bị mù thông tin về hành động lén lút của người chơi nếu không tận mắt thấy.

### 5. 🌍 World Simulator Agent (Mô Phỏng Vật Lý & Logic)
*   **Vai trò:** Máy tính toán vô hồn. Cập nhật mọi chỉ số Kỹ năng (Skill), Vật phẩm (Inventory), Trạng thái (Statuses: máu/độc/buff), và Dịch chuyển Cảnh (Scene Management).
*   **Cơ chế:** Quản trị toàn bộ thư viện Command Tags. Nhào nặn dữ liệu ra những thẻ lệnh khô khan nhưng chính xác tuyệt đối.

### 6. ⏳ Time & Event Agent (Chúa Tể Thời Gian)
*   **Vai trò:** Quy đổi mọi hành động ra thời gian thực tế. Khi người chơi chủ động Skip Time (Ngủ, Bế quan), Agent này rà soát xem thế giới ngoài kia có NPC nào đang chạy kế hoạch nguy hiểm không.
*   **Nguyên tắc:** Viết các Băng hình (Interlude) để mô tả những việc xảy ra ngầm, tạo hệ thống Tin Đồn (Rumors). Hủy bỏ các Buff/Debuff khi hết hạn.

### 7. 🏭 Tag Factory Agent (Nhà Máy Đóng Gói)
*   **Vai trò:** Nhận rác/chuẩn từ các quy trình sinh ngữ cảnh, nén và serialize lại thành chuỗi JSON/Command Tags chuẩn xác.
*   **Nguyên tắc:** Deduplication (Khử Trùng lặp). Chặn đứng việc AI tự bịa ra 2 kỹ năng giống hệt nhau (Bảo Toàn Danh Xưng bằng cách query Graph trước khi xuất thẻ).

### 8. 🔍 Auditor Agent (Thanh Tra QA)
*   **Vai trò:** Lưới lọc cuối cùng trước khi phản hồi được gửi lên Director. Chạy checklist kiểm tra đa điểm (Đã có Memory Add chưa? Có trùng tên không? Khắc phục trạng thái suy yếu chưa?).
*   **Cơ chế:** Nếu Fail, nhả lỗi bắt Tag Factory hoặc Agent liên quan chạy lại (Retry Loop tự động).

---

## IV. Trải Nghiệm "Hiệu Ứng Hồ Điệp"
Sự kết hợp của 8 Agents này tạo ra một vòng lặp:
**Hành động nhỏ của Main** -> Lọt vào Graph -> Gây chấn động đến Emotion Edge của một NPC cách đó trăm dặm -> Kích hoạt Plan của mạng lưới gián điệp -> Tạo ra mầm mống Plot Twist -> 10 lượt sau, Director kích nổ bí mật này.

Thế giới Text Adventure giờ đây có độ sâu như một Ma trận thực thụ chứ không còn là một "Máy kể chuyện bề mặt" phản chiếu nông cạn hành động của người chơi nữa.
