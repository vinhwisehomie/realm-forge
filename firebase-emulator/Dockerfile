FROM node:22-alpine

# Cài đặt OpenJDK (để chạy Firestore Emulator) và Bash
RUN apk add --no-cache openjdk21-jre bash

# Cài đặt Firebase Tools toàn cục
RUN npm install -g firebase-tools

WORKDIR /app

# Expose các port mà emulator có thể dùng
EXPOSE 4000 8080 9099 5001 9000

CMD ["firebase", "emulators:start", "--project", "demo-realm-forge"]
