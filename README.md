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
- **Agents/Workflows:** LangChain, LangGraph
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

## 🐳 Chạy Project với Docker Compose

### Yêu Cầu (Prerequisites)

Đảm bảo máy đã cài đặt:

- [Docker](https://www.docker.com/get-started) >= 24.x
- [Docker Compose](https://docs.docker.com/compose/install/) >= 2.x (đã tích hợp trong Docker Desktop)

---

### ⚙️ Cấu Hình Môi Trường

Trước khi chạy, tạo file `.env` trong thư mục `backend/`:

```bash
cp backend/.env.example backend/.env
```

Sau đó chỉnh sửa `backend/.env` với các giá trị phù hợp (API keys, credentials, v.v.).

> **Lưu ý:** File `.env` đã có sẵn trong `.gitignore` — **không được commit file này lên Git**.

---

### 🚀 Khởi Động Toàn Bộ Project

Chạy tất cả các service (backend, worker, frontend, redis, firebase-emulator) bằng lệnh:

```bash
docker compose up --build
```

Hoặc chạy ở chế độ **detached** (chạy nền):

```bash
docker compose up --build -d
```

---

### 🌐 Các Service & Cổng Truy Cập

| Service               | URL                                      | Mô Tả                          |
| --------------------- | ---------------------------------------- | ------------------------------ |
| **Frontend**          | http://localhost:4200                    | Giao diện Angular              |
| **Backend API**       | http://localhost:8000                    | FastAPI REST API               |
| **API Docs (Swagger)**| http://localhost:8000/docs               | Tài liệu API tương tác         |
| **Redis**             | `localhost:6379`                         | Message broker & cache         |
| **Firebase Emulator** | http://localhost:4000                    | Emulator Hub UI                |
| **Firestore Emulator**| `localhost:8080`                         | Firestore local                |
| **Auth Emulator**     | `localhost:9099`                         | Firebase Auth local            |

---

### 🛠️ Các Lệnh Docker Compose Thường Dùng

```bash
# Xem logs của tất cả service
docker compose logs -f

# Xem logs của một service cụ thể
docker compose logs -f backend-api
docker compose logs -f backend-worker
docker compose logs -f frontend

# Dừng tất cả service (giữ lại volumes)
docker compose stop

# Dừng và xóa toàn bộ containers
docker compose down

# Dừng và xóa cả volumes (reset dữ liệu)
docker compose down -v

# Rebuild image của một service sau khi thay đổi code
docker compose up --build backend-api

# Chạy lệnh bên trong container backend
docker compose exec backend-api bash
```

---

### 🔄 Luồng Phát Triển (Development Flow)

Các thư mục được **mount trực tiếp** vào container, nên mọi thay đổi code sẽ được áp dụng ngay lập tức:

- `./backend` → `/app` trong `backend-api` và `backend-worker` (hot-reload qua `uvicorn --reload`)
- `./frontend` → `/app` trong `frontend`

> Không cần rebuild container mỗi lần thay đổi code trong quá trình phát triển.

---

## 🚀 Tầm Nhìn Sản Phẩm
> *“Bước vào một thế giới tiểu thuyết yêu thích, nhận lấy một thân phận tại đúng khoảnh khắc định mệnh, và dùng mọi quyết định của mình để viết nên một bộ tiểu thuyết cá nhân, đủ sâu sắc để lưu giữ mãi mãi.”*
