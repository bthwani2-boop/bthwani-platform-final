# تعليمات البناء - Dashboard Hub Grid

## البناء المحلي

### الخطوة 1: التثبيت

```bash
cd web/dashboards
npm install
```

### الخطوة 2: إعداد Environment Variables

```bash
cp .env.example .env.local
```

عدّل `.env.local`:

```env
NEXT_PUBLIC_API_URL=https://api.bthwani.com
NEXT_PUBLIC_API_VERSION=v1
NEXT_PUBLIC_AUTH_ENABLED=true
```

### الخطوة 3: البناء

```bash
# Development
npm run dev

# Production Build
npm run build

# Start Production Server
npm start
```

---

## التحقق من البناء

### 1. Type Check

```bash
npm run type-check
```

### 2. Lint

```bash
npm run lint
```

### 3. Tests

```bash
npm test
```

### 4. Build Test

```bash
npm run build
```

---

## المشاكل الشائعة

### المشكلة: Module not found

**الحل:**

```bash
# تأكد من المسارات في tsconfig.json
# تأكد من أن dashboards/_lofi/optionC موجود
```

### المشكلة: IA_MAP.json not found

**الحل:**

```bash
# تأكد من المسار في Sidebar.tsx
# يجب أن يكون: ../../../../IA_MAP.json
```

### المشكلة: Tailwind classes not working

**الحل:**

```bash
# تأكد من tailwind.config.js
# تأكد من content paths
```

---

## Production Build

### 1. Build

```bash
npm run build
```

### 2. Verify

```bash
# تحقق من .next/standalone
# تحقق من .next/static
```

### 3. Start

```bash
npm start
```

---

## Docker Build

```bash
docker build -t bthwani-dashboards:2.0.0 .
docker run -p 3003:3003 bthwani-dashboards:2.0.0
```

---

## Checklist قبل النشر

- [ ] `npm install` نجح
- [ ] `npm run type-check` لا أخطاء
- [ ] `npm run lint` لا أخطاء
- [ ] `npm test` جميع الاختبارات تمر
- [ ] `npm run build` ينجح
- [ ] Environment variables محددة
- [ ] API endpoints صحيحة
- [ ] Health check يعمل

---

## الدعم

- راجع `README.md`
- راجع `DEPLOYMENT.md`
- راجع `PRODUCTION_READY.md`
