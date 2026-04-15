FROM node:22-alpine

WORKDIR /app

# Copy entrypoint
COPY docker-entrypoint.sh /usr/local/bin/
RUN chmod +x /usr/local/bin/docker-entrypoint.sh

EXPOSE 4200

ENTRYPOINT ["docker-entrypoint.sh"]
CMD ["npx", "ng", "serve", "--host", "0.0.0.0", "--poll", "2000"]
