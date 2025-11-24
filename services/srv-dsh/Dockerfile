# Use Node.js 18 Alpine as base image
FROM node:18-alpine

# Set working directory
WORKDIR /app

# Install system dependencies
RUN apk add --no-cache \
    postgresql-client \
    redis \
    && rm -rf /var/cache/apk/*

# Copy package files
COPY package*.json ./
COPY services/srv-dsh/package*.json ./services/srv-dsh/

# Install dependencies
RUN npm ci --only=production

# Copy source code
COPY services/srv-dsh/src ./services/srv-dsh/src
COPY services/srv-dsh/tsconfig.json ./services/srv-dsh/

# Copy shared modules if needed
COPY src ./src

# Build the application
RUN cd services/srv-dsh && npm run build

# Create non-root user
RUN addgroup -g 1001 -S nodejs && \
    adduser -S nestjs -u 1001

# Change ownership
RUN chown -R nestjs:nodejs /app

# Switch to non-root user
USER nestjs

# Expose port
EXPOSE 3001

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD curl -f http://localhost:3001/health || exit 1

# Start the application
CMD ["node", "services/srv-dsh/dist/main.js"]
