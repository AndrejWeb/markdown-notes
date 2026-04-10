FROM node:24-alpine

WORKDIR /app

COPY backend/package*.json ./
RUN npm ci --omit=dev && npm cache clean --force

COPY backend/ .
RUN npm run build

EXPOSE 3000

CMD ["node", "dist/index.js"]
