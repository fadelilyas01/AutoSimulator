# Stage 1: Build frontend assets with full devDependencies
FROM node:22-alpine AS builder
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY index.html tsconfig.json vite.config.ts postcss.config.js ./
COPY public ./public
COPY src ./src
RUN npm run typecheck && npm run build

# Stage 2: Minimal production runtime (non-root, production deps only)
FROM node:22-alpine AS runtime
WORKDIR /app

ENV NODE_ENV=production

RUN addgroup -g 10001 -S appgroup \
  && adduser -u 10001 -S appuser -G appgroup

COPY package.json package-lock.json ./
RUN npm ci --omit=dev && npm cache clean --force

COPY --from=builder --chown=10001:10001 /app/dist ./dist
COPY --chown=10001:10001 server ./server

USER 10001:10001

EXPOSE 3001

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget -qO- http://127.0.0.1:${PORT:-3001}/health/live || exit 1

CMD ["node", "server/index.mjs"]
