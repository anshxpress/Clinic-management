FROM node:22-bookworm-slim AS frontend
WORKDIR /build
COPY frontend/package*.json ./
RUN npm ci --legacy-peer-deps
COPY frontend/tsconfig*.json frontend/vite.config.ts frontend/tailwind.config.js frontend/index.html ./
COPY frontend/src/ ./src/
COPY frontend/public/ ./public/
ENV VITE_API_BASE_URL=/api/
RUN npm run build

FROM node:22-bookworm-slim
WORKDIR /app
COPY backend/package*.json ./
RUN npm ci --omit=dev && mkdir -p uploads/private uploads/team uploads/testimonials uploads/blogs && chown -R node:node uploads
COPY backend/app.js backend/db.js backend/schema.sql backend/migrate.js ./
COPY backend/local/profile.js ./local/
COPY backend/lib/ ./lib/
COPY backend/routes/ ./routes/
COPY backend/middleware/ ./middleware/
COPY backend/online/ ./online/
COPY --from=frontend /build/dist ./dist
ENV NODE_ENV=production
USER node
EXPOSE 4000
CMD ["node","online/start.js"]
