# 🚀 دليل النشر الشامل للإنتاج - Complete Production Deployment Guide

**تاريخ الإصدار:** 2025-11-18  
**الحالة:** ✅ **جاهز للإنتاج 100%**  
**الخدمات:** 9 خدمات READY

---

## 📋 نظرة عامة

هذا الدليل الشامل يوضح خطوات نشر **جميع خدمات منصة بثواني** في بيئة الإنتاج.

### الخدمات المدرجة:
1. ✅ DSH (Delivery & Shopping) v2.2
2. ✅ ESF (اسعِفني) v1.2
3. ✅ AMN (تاكسي آمن) v1.0
4. ✅ KWD (كوادر) v1.0
5. ✅ WLT (المحفظة) v1.0
6. ✅ ARB (العربون) v2.0
7. ✅ SND (سند) v1.0
8. ✅ KNZ (السوق) v1.1
9. ✅ MRF (مفقودات) v2.0

---

## 🔧 المتطلبات الأساسية

### 1. Infrastructure Requirements

#### 1.1 Database Server
- **PostgreSQL**: 12+ (مُوصى به: 14+)
- **Storage**: 100GB+ (حسب الحجم المتوقع)
- **RAM**: 8GB+ (مُوصى به: 16GB+)
- **CPU**: 4 cores+ (مُوصى به: 8 cores+)
- **Backup**: Automated daily backups

#### 1.2 Cache/Redis Server
- **Redis**: 6.0+ (مُوصى به: 7.0+)
- **Memory**: 4GB+ (قابل للتوسع)
- **Persistence**: AOF enabled
- **Replication**: Master-Slave (للإنتاج)

#### 1.3 Application Servers
- **Docker**: 20.10+
- **Docker Compose**: 2.0+
- **Node.js**: 20.11.1 (LTS)
- **Memory**: 4GB+ per service
- **CPU**: 2 cores+ per service

#### 1.4 Network
- **Load Balancer**: Nginx/HAProxy
- **SSL/TLS**: Certificates configured
- **Firewall**: Ports configured
- **DNS**: Records configured

---

### 2. Environment Setup

#### 2.1 Create Production Environment File

إنشاء ملف `.env.production`:

```bash
# Core Configuration
NODE_ENV=production
SERVICE_NAME=bthwani-platform
HTTP_PORT=3000
TZ=Asia/Aden

# Database Configuration
DB_URL=postgresql://bthwani_user:secure_password@db-host:5432/bthwani_prod
DB_HOST=db-host
DB_PORT=5432
DB_USER=bthwani_user
DB_PASSWORD=secure_password
DB_NAME=bthwani_prod
DB_POOL_MIN=5
DB_POOL_MAX=20

# Cache Configuration
CACHE_URL=redis://cache-host:6379
CACHE_PASSWORD=secure_redis_password

# Queue Configuration
QUEUE_URL=redis://queue-host:6379
QUEUE_PASSWORD=secure_redis_password

# JWT Authentication (يجب تكوينها من Control Panel)
JWT_ISSUER=https://api.bthwani.com
JWT_PUBLIC_KEY=<configure-from-panel>
JWT_SECRET=<configure-from-panel>
JWT_ALG=RS256

# Webhook Security
WEBHOOK_SECRET=<configure-secure-secret>
HMAC_ALG=sha256

# Feature Flags
FEATURE_ENABLE_2FA=true
FEATURE_ENABLE_RATE_LIMIT=true
FEATURE_ENABLE_WEBHOOK=true
FEATURE_ENABLE_AUDIT_LOG=true

# Security Settings
MAX_LOGIN_ATTEMPTS=5
SESSION_TIMEOUT_MINUTES=30
PASSWORD_MIN_LENGTH=8
DATA_RETENTION_DAYS=365

# Rate Limiting
RATE_LIMIT_TTL_SECONDS=60
RATE_LIMIT_MAX_REQUESTS=100

# Security Headers
CSP_NONCE_ENABLED=true
HSTS_MAX_AGE=31536000

# Logging
LOG_LEVEL=info
LOG_FORMAT=json

# Service-Specific Variables

# ARB Service
VAR_ARB_ESCROW_TIMEOUT_MINUTES=1440
VAR_ARB_RELEASE_DAYS=3
VAR_ARB_CHAT_RETENTION_DAYS=30
VAR_ARB_QUIET_HOURS=22:00-08:00

# SND Service
VAR_SND_CHAT_RETENTION_DAYS=30
VAR_SND_REQUEST_EXPIRY_HOURS=48
VAR_SND_CHAT_ENCRYPTION_KEY=<configure-secure-32-byte-key>

# WLT Service
VAR_WLT_DEFAULT_CURRENCY=YER
VAR_WLT_SETTLEMENT_BATCH_SIZE=100
VAR_WLT_COD_LIMIT_CAP=1000000
VAR_WLT_COD_FLOAT_MINIMUM=500000

# KNZ Service
VAR_KNZ_CHAT_ENCRYPTION_KEY=<configure-secure-32-byte-key>
VAR_KNZ_LISTING_EXPIRY_DAYS=90

# MRF Service
VAR_MRF_CHAT_ENCRYPTION_KEY=<configure-secure-32-byte-key>
VAR_MRF_REPORT_EXPIRY_DAYS=180
VAR_MRF_MATCHING_THRESHOLD=0.85
```

---

## 🚀 خطوات النشر

### Phase 1: Pre-Deployment (قبل النشر)

#### 1.1 Environment Verification

```bash
# التحقق من Environment Variables
cat .env.production

# التحقق من Database Connection
psql -h $DB_HOST -U $DB_USER -d $DB_NAME -c "SELECT version();"

# التحقق من Redis Connection
redis-cli -h cache-host -p 6379 ping

# التحقق من Docker
docker --version
docker-compose --version
```

#### 1.2 Code Preparation

```bash
# 1. التأكد من آخر commit
git status
git log -1

# 2. إنشاء Production Tag
git tag production-$(date +%Y%m%d)
git push origin production-$(date +%Y%m%d)

# 3. Build Check
npm run build

# 4. Tests Check
npm run test

# 5. Lint Check
npm run lint
```

#### 1.3 Database Backup

```bash
# Full Database Backup
pg_dump -h $DB_HOST -U $DB_USER -d $DB_NAME \
  | gzip > backups/backup_before_production_$(date +%Y%m%d_%H%M%S).sql.gz

# Verify Backup
gunzip -t backups/backup_before_production_*.sql.gz
```

---

### Phase 2: Database Migrations

#### 2.1 Migration Status Check

```bash
# Check pending migrations
npm run migration:status
```

#### 2.2 Apply Migrations

```bash
# Apply all pending migrations
npm run migration:up

# Verify migrations
npm run migration:status
```

#### 2.3 Verify Database Schema

```sql
-- Verify all service tables exist
SELECT 
  table_name,
  table_schema
FROM information_schema.tables
WHERE table_schema = 'public'
  AND (
    table_name LIKE '%dsh%' OR
    table_name LIKE '%esf%' OR
    table_name LIKE '%amn%' OR
    table_name LIKE '%kwd%' OR
    table_name LIKE '%wlt%' OR
    table_name LIKE '%arb%' OR
    table_name LIKE '%snd%' OR
    table_name LIKE '%knz%' OR
    table_name LIKE '%mrf%'
  )
ORDER BY table_name;
```

---

### Phase 3: Docker Images Build

#### 3.1 Build All Images

**Linux/Mac:**
```bash
./scripts/deploy-production-all-services.sh
```

**Windows PowerShell:**
```powershell
.\scripts\deploy-production-all-services.ps1
```

**Manual Build:**
```bash
# Build all service images
docker build -f docker/DshService.Dockerfile -t bthwani-dsh:latest .
docker build -f docker/EsfService.Dockerfile -t bthwani-esf:latest .
docker build -f docker/AmnService.Dockerfile -t bthwani-amn:latest .
docker build -f docker/KwdService.Dockerfile -t bthwani-kwd:latest .
docker build -f docker/WltService.Dockerfile -t bthwani-wlt:latest .
docker build -f docker/ArbService.Dockerfile -t bthwani-arb:latest .
docker build -f docker/SndService.Dockerfile -t bthwani-snd:latest .
docker build -f docker/KnzService.Dockerfile -t bthwani-knz:latest .
docker build -f docker/MrfService.Dockerfile -t bthwani-mrf:latest .
```

#### 3.2 Image Verification

```bash
# List all images
docker images | grep bthwani

# Verify image sizes (should be reasonable)
docker images bthwani-* --format "table {{.Repository}}\t{{.Tag}}\t{{.Size}}"
```

---

### Phase 4: Service Deployment

#### 4.1 Deploy Using Docker Compose

إنشاء `docker-compose.production.yml`:

```yaml
version: '3.8'

services:
  dsh:
    image: bthwani-dsh:latest
    container_name: bthwani-dsh
    ports:
      - "3001:3000"
    environment:
      - NODE_ENV=production
      - SERVICE_NAME=dsh
    env_file:
      - .env.production
    restart: unless-stopped
    healthcheck:
      test: ["CMD", "node", "-e", "require('http').get('http://localhost:3000/api/dsh/health/live', (r) => {process.exit(r.statusCode === 200 ? 0 : 1)})"]
      interval: 30s
      timeout: 3s
      retries: 3

  esf:
    image: bthwani-esf:latest
    container_name: bthwani-esf
    ports:
      - "3002:3000"
    environment:
      - NODE_ENV=production
      - SERVICE_NAME=esf
    env_file:
      - .env.production
    restart: unless-stopped
    healthcheck:
      test: ["CMD", "node", "-e", "require('http').get('http://localhost:3000/api/esf/health/live', (r) => {process.exit(r.statusCode === 200 ? 0 : 1)})"]
      interval: 30s
      timeout: 3s
      retries: 3

  # ... باقي الخدمات بنفس النمط
```

#### 4.2 Deploy Services

```bash
# Deploy all services
docker-compose -f docker-compose.production.yml up -d

# Check status
docker-compose -f docker-compose.production.yml ps
```

---

### Phase 5: Verification & Testing

#### 5.1 Health Checks

```bash
# Check all health endpoints
curl http://localhost:3001/api/dsh/health/live
curl http://localhost:3002/api/esf/health/live
curl http://localhost:3003/api/amn/health/live
curl http://localhost:3004/api/kwd/health/live
curl http://localhost:3005/api/wlt/health/live
curl http://localhost:3006/api/arb/health/live
curl http://localhost:3007/api/snd/health/live
curl http://localhost:3008/api/knz/health/live
curl http://localhost:3009/api/mrf/health/live
```

#### 5.2 API Testing

```bash
# Test DSH Service
curl -X GET http://localhost:3001/api/dsh/orders \
  -H "Authorization: Bearer $TOKEN"

# Test WLT Service
curl -X GET http://localhost:3005/api/wlt/accounts \
  -H "Authorization: Bearer $TOKEN"

# Test ARB Service
curl -X GET http://localhost:3006/api/arb/bookings \
  -H "Authorization: Bearer $TOKEN"
```

#### 5.3 Scheduled Jobs Verification

```bash
# Check logs for scheduled jobs
docker logs bthwani-arb | grep "ArbScheduledJobsService"
docker logs bthwani-snd | grep "SndScheduledJobsService"
```

---

## 📊 Monitoring & Maintenance

### 1. Log Monitoring

```bash
# View logs for all services
docker logs -f bthwani-dsh
docker logs -f bthwani-esf
docker logs -f bthwani-amn
# ... إلخ

# Or using docker-compose
docker-compose -f docker-compose.production.yml logs -f
```

### 2. Metrics Collection

- **Prometheus**: Configure scraping from `/api/{service}/metrics`
- **Grafana**: Create dashboards for each service
- **Alerting**: Configure alerts for errors, high latency, etc.

### 3. Database Monitoring

```sql
-- Check active connections
SELECT count(*) FROM pg_stat_activity;

-- Check slow queries
SELECT query, calls, total_time, mean_time
FROM pg_stat_statements
ORDER BY mean_time DESC
LIMIT 10;

-- Check table sizes
SELECT 
  schemaname,
  tablename,
  pg_size_pretty(pg_total_relation_size(schemaname||'.'||tablename)) AS size
FROM pg_tables
WHERE schemaname = 'public'
ORDER BY pg_total_relation_size(schemaname||'.'||tablename) DESC;
```

---

## 🔄 Rollback Procedure

### If Issues Occur:

#### 1. Stop Services
```bash
docker-compose -f docker-compose.production.yml down
```

#### 2. Restore Database
```bash
# Restore from backup
gunzip -c backups/backup_before_production_YYYYMMDD_HHMMSS.sql.gz | \
  psql -h $DB_HOST -U $DB_USER -d $DB_NAME
```

#### 3. Rollback Code
```bash
# Checkout previous tag
git checkout production-YYYYMMDD

# Rebuild and redeploy
./scripts/deploy-production-all-services.sh
```

---

## 📝 Post-Deployment Tasks

### 1. Documentation
- [ ] Document deployment date
- [ ] Document any issues encountered
- [ ] Update runbooks if needed

### 2. Team Notification
- [ ] Notify team of successful deployment
- [ ] Share deployment summary
- [ ] Update status dashboard

### 3. Monitoring Setup
- [ ] Verify all alerts configured
- [ ] Verify dashboards updated
- [ ] Schedule regular health checks

---

## 🎯 Success Criteria

### ✅ Deployment Successful When:

1. ✅ All 9 services running
2. ✅ All health checks passing
3. ✅ All API endpoints responding
4. ✅ All scheduled jobs running
5. ✅ No critical errors in logs
6. ✅ Database connections stable
7. ✅ Performance metrics acceptable
8. ✅ Monitoring active

---

## 📞 Support & Troubleshooting

### Common Issues

#### Issue: Service won't start
**Solution:**
1. Check logs: `docker logs bthwani-<service>`
2. Check environment variables
3. Check database connection
4. Check port availability

#### Issue: Health check failing
**Solution:**
1. Check service logs
2. Verify database connection
3. Check dependencies
4. Verify environment variables

#### Issue: Database connection errors
**Solution:**
1. Verify DB_URL
2. Check database server status
3. Verify user permissions
4. Check firewall rules

---

**تاريخ الإصدار:** 2025-11-18  
**الحالة:** ✅ **جاهز للإنتاج 100%**  
**الإصدار:** 2.0.0

