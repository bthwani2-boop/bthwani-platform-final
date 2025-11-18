# 🚀 البناء والنشر - دليل شامل

**التاريخ:** 2025-02-20  
**الإصدار:** 2.0.0  
**الحالة:** ✅ **جاهز للبناء والنشر**

---

## 📋 المحتويات

1. البناء المحلي
2. البناء مع Docker
3. النشر على Vercel
4. النشر مع Docker
5. النشر على Kubernetes
6. CI/CD Pipeline
7. Health Checks
8. Troubleshooting

---

## 🏗️ البناء المحلي

### المتطلبات

- Node.js 18+
- npm 9+

### الخطوات

```bash
# 1. الانتقال للمجلد
cd web/dashboards

# 2. تثبيت Dependencies
npm install

# 3. إعداد Environment Variables
cp .env.example .env.local
# تعديل .env.local حسب الحاجة

# 4. Type Check
npm run type-check

# 5. Lint
npm run lint

# 6. Tests
npm test

# 7. Build
npm run build

# 8. Start
npm start
```

### التحقق

```bash
# Health Check
curl http://localhost:3003/api/health

# أو
npm run health-check
```

---

## 🐳 البناء مع Docker

### Build Image

```bash
cd web/dashboards
docker build -t bthwani-dashboards:2.0.0 .
```

### أو باستخدام Script

```bash
npm run build:docker
```

### Run Container

```bash
docker run -p 3003:3003 \
  -e NEXT_PUBLIC_API_URL=https://api.bthwani.com \
  -e NEXT_PUBLIC_API_VERSION=v1 \
  bthwani-dashboards:2.0.0
```

### Docker Compose

```bash
docker-compose up -d
```

---

## ☁️ النشر على Vercel

### المتطلبات الأساسية

- Vercel CLI
- Vercel Account

### خطوات النشر

```bash
# 1. Install Vercel CLI
npm i -g vercel

# 2. Login
vercel login

# 3. Link Project
vercel link

# 4. Deploy to Staging
npm run deploy:staging

# 5. Deploy to Production
npm run deploy:production
```

### Environment Variables

في Vercel Dashboard:

- `NEXT_PUBLIC_API_URL`
- `NEXT_PUBLIC_API_VERSION`
- `NEXT_PUBLIC_AUTH_ENABLED`

---

## 🐳 النشر مع Docker

### Build & Push

```bash
# Build
docker build -t ghcr.io/bthwani/platform/dashboards:2.0.0 .

# Login
docker login ghcr.io

# Push
docker push ghcr.io/bthwani/platform/dashboards:2.0.0
```

### Deploy Script

```bash
# Linux/Mac
./scripts/deploy.sh production 2.0.0

# Windows (PowerShell)
bash scripts/deploy.sh production 2.0.0
```

---

## ☸️ النشر على Kubernetes

### Prerequisites

- kubectl configured
- Kubernetes cluster access

### Deploy

```bash
# 1. Apply Deployment
kubectl apply -f kubernetes/deployment.yaml

# 2. Apply Ingress
kubectl apply -f kubernetes/ingress.yaml

# 3. Check Status
kubectl get pods -n bthwani
kubectl get services -n bthwani
kubectl get ingress -n bthwani
```

### Update

```bash
# Update image
kubectl set image deployment/dashboards \
  dashboards=ghcr.io/bthwani/platform/dashboards:2.0.0 \
  -n bthwani

# Rollout status
kubectl rollout status deployment/dashboards -n bthwani
```

---

## 🔄 CI/CD Pipeline

### GitHub Actions

الـ workflow موجود في `.github/workflows/deploy.yml`

### التفعيل

- Push to `main` → Deploy to Staging
- Push to `production` → Deploy to Production

### Manual Trigger

```bash
# في GitHub Actions
Actions → Deploy Dashboards → Run workflow
```

---

## 🏥 Health Checks

### Endpoint

```http
GET /api/health
```

### Response

```json
{
  "status": "ok",
  "timestamp": "2025-02-20T10:00:00Z",
  "version": "2.0.0"
}
```

### Script

```bash
# Health Check Script
./scripts/health-check.sh

# أو
npm run health-check
```

---

## 🔧 Troubleshooting

### Build Fails

```bash
# Clean
rm -rf .next node_modules

# Reinstall
npm install

# Rebuild
npm run build
```

### Docker Build Fails

```bash
# Check Dockerfile
docker build --no-cache -t bthwani-dashboards:2.0.0 .

# Check logs
docker logs <container-id>
```

### Health Check Fails

```bash
# Check if running
curl http://localhost:3003/api/health

# Check logs
docker logs <container-id>
# أو
kubectl logs <pod-name> -n bthwani
```

### Port Already in Use

```bash
# Change port
npm run dev -- -p 3004

# أو في Docker
docker run -p 3004:3003 ...
```

---

## ✅ Checklist النشر

### قبل النشر

- [ ] Build ينجح محلياً
- [ ] Tests تمر
- [ ] Type check ينجح
- [ ] Lint ينجح
- [ ] Environment variables محددة
- [ ] Health check يعمل

### بعد النشر

- [ ] Health check endpoint يعمل
- [ ] المسارات تعمل (`/ar/dashboards`)
- [ ] Authentication يعمل
- [ ] RBAC يعمل
- [ ] Hub Grid يعمل
- [ ] Pinned/Recent يعمل

---

## 📊 URLs المتوقعة

### Development

- `http://localhost:3003/ar/dashboards`

### Staging

- `https://dashboards-stage.bthwani.com/ar/dashboards`

### Production

- `https://dashboards.bthwani.com/ar/dashboards`

---

## 🎯 Quick Commands

```bash
# Build
npm run build

# Docker Build
npm run build:docker

# Deploy Staging
npm run deploy:staging

# Deploy Production
npm run deploy:production

# Health Check
npm run health-check
```

---

## ✅ الحالة النهائية

**جميع ملفات البناء والنشر جاهزة!**

- ✅ Docker configuration
- ✅ CI/CD pipeline
- ✅ Kubernetes manifests
- ✅ Deployment scripts
- ✅ Vercel configuration
- ✅ Health checks
- ✅ Documentation

**جاهز للبناء والنشر!** 🚀
