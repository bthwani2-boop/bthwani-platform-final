# CONTROLPLANE Service Dockerfile
FROM node:18-alpine AS base

# Install dependencies only when needed
FROM base AS deps
RUN apk add --no-cache libc6-compat
WORKDIR /app

# Copy package files
COPY package.json pnpm-lock.yaml* ./
COPY services/srv-controlplane/package.json ./services/srv-controlplane/

# Install dependencies
RUN corepack enable pnpm && pnpm install --frozen-lockfile

# Rebuild the source code only when needed
FROM base AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .

# Build the service
WORKDIR /app/services/srv-controlplane
RUN pnpm build

# Production image
FROM base AS runner
WORKDIR /app

ENV NODE_ENV=production

RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 controlplane

# Copy built application
COPY --from=builder --chown=controlplane:nodejs /app/services/srv-controlplane/dist ./dist
COPY --from=builder --chown=controlplane:nodejs /app/node_modules ./node_modules
COPY --from=builder --chown=controlplane:nodejs /app/services/srv-controlplane/package.json ./package.json

USER controlplane

EXPOSE 3000

ENV PORT=3000
ENV HOSTNAME="0.0.0.0"

CMD ["node", "dist/main.js"]
