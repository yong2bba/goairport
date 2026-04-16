FROM node:20-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --omit=dev

COPY server.js ./
COPY public/ ./public/

# Cloud Run이 PORT 환경변수를 주입함
ENV PORT=8080
EXPOSE 8080

CMD ["node", "server.js"]
