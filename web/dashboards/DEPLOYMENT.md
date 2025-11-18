# دليل النشر - Dashboard Hub Grid

## نظرة عامة

هذا الدليل يوضح كيفية نشر Dashboard Hub Grid في بيئات مختلفة.

---

## المتطلبات

- Node.js >= 18.0.0
- npm >= 9.0.0
- Next.js 16+

---

## البناء المحلي

### 1. التثبيت

```bash
cd web/dashboards
npm install
```

### 2. إعداد Environment Variables

```bash
cp .env.example .env.local
# تعديل .env.local بالقيم الصحيحة
```

### 3. البناء

```bash
# Development
npm run dev

# Production Build
npm run build

# Start Production Server
npm start
```

---

## النشر على Vercel

### 1. إعداد المشروع

```bash
# تثبيت Vercel CLI
npm i -g vercel

# تسجيل الدخول
vercel login

# ربط المشروع
vercel link
```

### 2. Environment Variables في Vercel

إضافة المتغيرات التالية في Vercel Dashboard:

```
NEXT_PUBLIC_API_URL=https://api.bthwani.com
NEXT_PUBLIC_API_VERSION=v1
NEXT_PUBLIC_AUTH_ENABLED=true
```

### 3. النشر

```bash
# Preview Deployment
vercel

# Production Deployment
vercel --prod
```

---

## النشر على Docker

### 1. إنشاء Dockerfile

```dockerfile
FROM node:18-alpine AS base

# Install dependencies only when needed
FROM base AS deps
RUN apk add --no-cache libc6-compat
WORKDIR /app
COPY package.json package-lock.json* ./
RUN npm ci

# Rebuild the source code only when needed
FROM base AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm run build

# Production image
FROM base AS runner
WORKDIR /app
ENV NODE_ENV production
RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

USER nextjs
EXPOSE 3003
ENV PORT 3003
ENV HOSTNAME "0.0.0.0"

CMD ["node", "server.js"]
```

### 2. Build & Run

```bash
# Build
docker build -t bthwani-dashboards .

# Run
docker run -p 3003:3003 \
  -e NEXT_PUBLIC_API_URL=https://api.bthwani.com \
  bthwani-dashboards
```

---

## النشر على Kubernetes

### 1. Deployment YAML

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: dashboards
spec:
  replicas: 3
  selector:
    matchLabels:
      app: dashboards
  template:
    metadata:
      labels:
        app: dashboards
    spec:
      containers:
      - name: dashboards
        image: bthwani/dashboards:2.0.0
        ports:
        - containerPort: 3003
        env:
        - name: NEXT_PUBLIC_API_URL
          value: "https://api.bthwani.com"
        resources:
          requests:
            memory: "256Mi"
            cpu: "250m"
          limits:
            memory: "512Mi"
            cpu: "500m"
---
apiVersion: v1
kind: Service
metadata:
  name: dashboards-service
spec:
  selector:
    app: dashboards
  ports:
  - port: 80
    targetPort: 3003
  type: LoadBalancer
```

---

## Health Checks

### Endpoint

```typescript
// app/api/health/route.ts
export async function GET() {
  return Response.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    version: '2.0.0',
  });
}
```

### Kubernetes Liveness Probe

```yaml
livenessProbe:
  httpGet:
    path: /api/health
    port: 3003
  initialDelaySeconds: 30
  periodSeconds: 10
```

---

## Monitoring

### 1. Error Tracking

```typescript
// إضافة Sentry أو similar
import * as Sentry from '@sentry/nextjs';

Sentry.init({
  dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,
  environment: process.env.NODE_ENV,
});
```

### 2. Analytics

```typescript
// إضافة Analytics
import { Analytics } from '@vercel/analytics/react';

export default function Layout({ children }) {
  return (
    <>
      {children}
      <Analytics />
    </>
  );
}
```

---

## Checklist قبل النشر

- [ ] Environment variables محددة
- [ ] API endpoints صحيحة
- [ ] Authentication يعمل
- [ ] RBAC متكامل
- [ ] Tests تمر بنجاح
- [ ] Build ينجح بدون أخطاء
- [ ] TypeScript types صحيحة
- [ ] Linter لا أخطاء
- [ ] Security headers مفعلة
- [ ] Health check endpoint يعمل

---

## Rollback Plan

### Vercel
```bash
vercel rollback [deployment-url]
```

### Kubernetes
```bash
kubectl rollout undo deployment/dashboards
```

---

## الدعم

- راجع `README.md` للنظرة العامة
- راجع `INTEGRATION_GUIDE.md` للتكامل
- راجع `ROUTING_SETUP.md` للـ Routing

