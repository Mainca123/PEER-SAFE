FROM node:22-alpine
WORKDIR /app

COPY backend/package*.json ./backend/
RUN cd backend && npm ci --omit=dev

COPY backend/src ./backend/src
COPY frontend ./frontend

RUN mkdir -p /app/backend/data
ENV NODE_ENV=production
ENV PORT=8081
ENV DATA_DIR=/app/backend/data

EXPOSE 8081
CMD ["node", "backend/src/server.js"]
