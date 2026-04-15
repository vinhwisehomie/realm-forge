FROM python:3.12-slim

# Ngăn chặn Python tạo ra .pyc và giữ output buffer
ENV PYTHONDONTWRITEBYTECODE=1
ENV PYTHONUNBUFFERED=1

WORKDIR /app

# Cài đặt uv
COPY --from=ghcr.io/astral-sh/uv:0.4.0 /uv /bin/uv

# Copy các file cấu hình project
COPY pyproject.toml uv.lock ./

# Chạy lệnh để cài đặt dependencies thông qua uv sang thư mục .venv trong container
# Sử dụng --no-install-project để tránh lỗi nếu chưa có mã nguồn (giúp tận dụng Docker cache)
RUN uv venv && uv sync --frozen --no-install-project

# Mặc định, container sẽ dùng venv này
ENV PATH="/app/.venv/bin:$PATH"

# Copy mã nguồn
COPY . .

# Có thể cài đặt lại project nếu cần
RUN uv sync --frozen

# Tuỳ thuộc vào command trong docker-compose.yml (uvicorn / celery)
