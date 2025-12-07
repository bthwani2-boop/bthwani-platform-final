# ASSETS Service Dockerfile
FROM node:18-alpine AS base

# Install dependencies only when needed
FROM base AS deps
RUN apk add --no-cache libc6-compat
WORKDIR /app

# Copy package files
COPY package.json pnpm-lock.yaml* ./
COPY services/srv-assets/package.json ./services/srv-assets/

# Install dependencies
RUN corepack enable pnpm && pnpm install --frozen-lockfile

# Rebuild the source code only when needed
FROM base AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .

# Build the service
WORKDIR /app/services/srv-assets
RUN pnpm build

# Production image
FROM base AS runner
WORKDIR /app

ENV NODE_ENV=production

RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 assets

# Copy built application
COPY --from=builder --chown=assets:nodejs /app/services/srv-assets/dist ./dist
COPY --from=builder --chown=assets:nodejs /app/node_modules ./node_modules
COPY --from=builder --chown=assets:nodejs /app/services/srv-assets/package.json ./package.json

USER assets

EXPOSE 3000

ENV PORT=3000
ENV HOSTNAME="0.0.0.0"

CMD ["node", "dist/main.js"]
