#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

console.log('🔧 Setting up BThwani Platform Observability...\n');

// Create traces directory (for runtime traces and logs)
const logsDir = path.join(__dirname, '..', 'traces');
if (!fs.existsSync(logsDir)) {
  fs.mkdirSync(logsDir);
  console.log('📁 Created traces directory');
}

// Create docker directory if it doesn't exist
const dockerDir = path.join(__dirname, '..', 'docker');
if (!fs.existsSync(dockerDir)) {
  fs.mkdirSync(dockerDir);
  console.log('📁 Created docker directory');
}

// Create Prometheus configuration
const prometheusConfig = `# Prometheus configuration for BThwani Platform
global:
  scrape_interval: 15s
  evaluation_interval: 15s

rule_files:
  # - "first_rules.yml"
  # - "second_rules.yml"

scrape_configs:
  # BThwani Services
  - job_name: 'bthwani-dsh'
    static_configs:
      - targets: ['host.docker.internal:3001']
    metrics_path: '/metrics'
    scrape_interval: 10s

  - job_name: 'bthwani-wlt'
    static_configs:
      - targets: ['host.docker.internal:3002']
    metrics_path: '/metrics'
    scrape_interval: 10s

  - job_name: 'bthwani-knz'
    static_configs:
      - targets: ['host.docker.internal:3003']
    metrics_path: '/metrics'
    scrape_interval: 10s

  - job_name: 'bthwani-amn'
    static_configs:
      - targets: ['host.docker.internal:3004']
    metrics_path: '/metrics'
    scrape_interval: 10s

  - job_name: 'bthwani-arb'
    static_configs:
      - targets: ['host.docker.internal:3005']
    metrics_path: '/metrics'
    scrape_interval: 10s

  - job_name: 'bthwani-snd'
    static_configs:
      - targets: ['host.docker.internal:3006']
    metrics_path: '/metrics'
    scrape_interval: 10s

  - job_name: 'bthwani-esf'
    static_configs:
      - targets: ['host.docker.internal:3007']
    metrics_path: '/metrics'
    scrape_interval: 10s

  - job_name: 'bthwani-mrf'
    static_configs:
      - targets: ['host.docker.internal:3008']
    metrics_path: '/metrics'
    scrape_interval: 10s

  - job_name: 'bthwani-kwd'
    static_configs:
      - targets: ['host.docker.internal:3009']
    metrics_path: '/metrics'
    scrape_interval: 10s

  - job_name: 'bthwani-fin'
    static_configs:
      - targets: ['host.docker.internal:3010']
    metrics_path: '/metrics'
    scrape_interval: 10s

  - job_name: 'bthwani-hr'
    static_configs:
      - targets: ['host.docker.internal:3011']
    metrics_path: '/metrics'
    scrape_interval: 10s
`;

const prometheusPath = path.join(dockerDir, 'prometheus.yml');
fs.writeFileSync(prometheusPath, prometheusConfig);
console.log('📊 Created Prometheus configuration');

// Create docker-compose for observability
const dockerComposeObservability = `version: '3.8'

services:
  prometheus:
    image: prom/prometheus:latest
    container_name: bthwani-prometheus
    ports:
      - "9090:9090"
    volumes:
      - ./docker/prometheus.yml:/etc/prometheus/prometheus.yml
      - prometheus_data:/prometheus
    command:
      - '--config.file=/etc/prometheus/prometheus.yml'
      - '--storage.tsdb.path=/prometheus'
      - '--web.console.libraries=/etc/prometheus/console_libraries'
      - '--web.console.templates=/etc/prometheus/consoles'
      - '--storage.tsdb.retention.time=200h'
      - '--web.enable-lifecycle'
    networks:
      - bthwani-network

  grafana:
    image: grafana/grafana:latest
    container_name: bthwani-grafana
    ports:
      - "3000:3000"
    environment:
      - GF_SECURITY_ADMIN_PASSWORD=admin
      - GF_USERS_ALLOW_SIGN_UP=false
    volumes:
      - grafana_data:/var/lib/grafana
      - ./docker/grafana/provisioning:/etc/grafana/provisioning
      - ./docker/grafana/dashboards:/var/lib/grafana/dashboards
    networks:
      - bthwani-network

  jaeger:
    image: jaegertracing/all-in-one:latest
    container_name: bthwani-jaeger
    ports:
      - "16686:16686"
      - "14268:14268"
    environment:
      - COLLECTOR_OTLP_ENABLED=true
    networks:
      - bthwani-network

volumes:
  prometheus_data:
  grafana_data:

networks:
  bthwani-network:
    driver: bridge
`;

const dockerComposePath = path.join(dockerDir, 'observability.yml');
fs.writeFileSync(dockerComposePath, dockerComposeObservability);
console.log('🐳 Created Docker Compose for observability stack');

// Create .env.example for services
const envExample = `# BThwani Platform Environment Variables
# Copy this file to .env and update the values

# Database Configuration
DB_HOST=localhost
DB_PORT=5432
DB_NAME=bthwani
DB_USER=postgres
DB_PASSWORD=password

# Redis Configuration
REDIS_URL=redis://localhost:6379

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-here
JWT_EXPIRES_IN=1h

# Service URLs
NOTIFICATIONS_SERVICE_URL=http://localhost:3012
IDENTITY_SERVICE_URL=http://localhost:3013

# External APIs (if any)
GOOGLE_MAPS_API_KEY=your-google-maps-key
FIREBASE_PROJECT_ID=your-firebase-project

# Feature Flags
VAR_ESF_MAX_RADIUS_KM=50
VAR_ESF_MATCH_BATCH_SIZE=10
VAR_ESF_REQUEST_EXPIRY_HOURS=24
VAR_WLT_COD_COVERAGE_RATIO=0.85
VAR_KNZ_FEE_PCT=0.025

# Security
VAR_ESF_CHAT_ENCRYPTION_KEY=your-32-byte-encryption-key
VAR_ESF_QUIET_HOURS=22:00-08:00
VAR_ESF_DEDUP_HOURS=24

# Observability
PROMETHEUS_ENABLED=true
JAEGER_ENDPOINT=http://localhost:14268/api/traces
`;

const envPath = path.join(__dirname, '..', '.env.example');
fs.writeFileSync(envPath, envExample);
console.log('🔐 Created environment variables example');

console.log('\n✅ Observability setup complete!');
console.log('\n📋 Next steps:');
console.log('1. Copy .env.example to .env and configure your environment');
console.log('2. Run: npm run observability:start');
console.log('3. Access Grafana: http://localhost:3000 (admin/admin)');
console.log('4. Access Prometheus: http://localhost:9090');
console.log('5. Access Jaeger: http://localhost:16686');
console.log('6. Start your services: npm run start:all');
