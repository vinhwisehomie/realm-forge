# ⚔️ RealmForge

**AI-Native Reincarnation Fiction Engine**  
*Một sản phẩm nằm giữa game chữ, story engine, và nền tảng xuất bản tiểu thuyết AI-native.*

---

## 📖 Giới Thiệu (Executive Summary)

**RealmForge** mang đến một trải nghiệm hoàn toàn mới: người chơi không chỉ đơn thuần trò chuyện với AI, mà thực sự bước vào một thế giới tiểu thuyết có logic nội tại, timeline rõ ràng, nhân vật có ký ức, quan hệ có tiến triển, và mọi lựa chọn đều để lại dấu vết lâu dài lên câu chuyện. 

Hệ thống không cố ép người chơi đi lại nguyên tác. Dữ liệu gốc của tiểu thuyết được dùng làm nền tham chiếu để khởi tạo thế giới và dự đoán diễn tiến hợp lý. Tuy nhiên, kể từ **thời điểm người chơi nhập thế, hệ thống sẽ cho phép số phận rẽ nhánh**, tạo ra vô vàn biến số bất ngờ và hấp dẫn.

---

## 🌟 Điểm Cốt Lõi của RealmForge v4.0

### 1. 🏗️ AI World Reconstruction
Hệ thống dùng deep agent để tái cấu trúc một tiểu thuyết nổi tiếng thành một “world model” sống động, có thể tương tác và chơi được. Cấu trúc này bao gồm hệ sinh thái hoàn thiện: NPC, mạng lưới quan hệ, phe phái, công pháp, vật phẩm, mốc truyện, và trạng thái thế giới liên tục thay đổi theo thời gian.

### 2. 🎭 Identity Insertion (Nhập Thế Cụ Thể)
Thay vì bắt đầu từ con số không hay xuất hiện một cách vô lý, người chơi được trải nghiệm tính năng "nhập thế". Bạn sẽ được hệ thống gán vào hoặc tự do chọn một **thân phận có sẵn** tồn tại tại một **mốc sự kiện cụ thể** trong thế giới truyện.

### 3. ⏳ Timepoint-Based Story Entry
Một thế giới, ngàn lối vào. Cùng một bối cảnh tiểu thuyết, nhưng tùy việc bạn chọn nhập thế vào mốc thời gian nào, hệ thống sẽ tạo ra các trạng thái khởi đầu, mạng lưới quan hệ bằng hữu/kẻ thù, cán cân quyền lực và cục diện xung đột khác nhau.

### 4. 📚 Interactive Novel Output
Mỗi phiên chơi (session) không chỉ là một game để giải trí, mà còn sở hữu văn tự chất lượng như một cuốn tiểu thuyết để thưởng thức. Hơn nữa, toàn bộ hành trình của người chơi có thể được xuất thành một bản **Chronicle (Biên Niên Sử)** độc bản, dùng để đọc lại và chia sẻ.

---

## 💻 Công Nghệ Sử Dụng (Tech Stack)

### Frontend
- **Framework:** Angular 
- **Styling:** Tailwind CSS

### Backend
- **API Framework:** FastAPI (Python)
- **Background Tasks:** Celery
- **Package Management & Tooling:** `uv`

### Danh Tính & Dữ Liệu (Database & Auth)
- **Database:** Firebase Firestore
- **Authentication:** Firebase Auth
- **Message Broker & Cache:** Redis

### Hạ Tầng (Infrastructure)
- **Deployment & Orchestration:** Docker & Docker Compose
- **Web Server:** Nginx

---

## 🚀 Tầm Nhìn Sản Phẩm
> *“Bước vào một thế giới tiểu thuyết yêu thích, nhận lấy một thân phận tại đúng khoảnh khắc định mệnh, và dùng mọi quyết định của mình để viết nên một bộ tiểu thuyết cá nhân, đủ sâu sắc để lưu giữ mãi mãi.”*
