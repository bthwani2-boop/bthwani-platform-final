# BThwani Dashboards - Production Application

**الإصدار:** 2.0.0  
**الحالة:** ✅ **Production Ready**

---

## نظرة عامة

تطبيق Next.js كامل لنظام Dashboard Hub Grid الموحد. يدمج 41 لوحة في 15 لوحة موحدة مع واجهة مستخدم حديثة ونظام RBAC متكامل.

---

## البداية السريعة

### التثبيت

```bash
cd web/dashboards
npm install
```

### إعداد Environment Variables

```bash
cp .env.example .env.local
# تعديل .env.local
```

### التشغيل

```bash
# Development
npm run dev

# Production Build
npm run build
npm start
```

---

## الهيكل

```
web/dashboards/
├── src/
│   ├── app/
│   │   ├── [locale]/
│   │   │   └── dashboards/
│   │   │       ├── layout.tsx      # Dashboard layout
│   │   │       ├── page.tsx        # Hub Grid page
│   │   │       └── [hubId]/
│   │   │           └── page.tsx    # Dynamic dashboard page
│   │   ├── api/
│   │   │   └── health/
│   │   │       └── route.ts        # Health check
│   │   ├── layout.tsx              # Root layout
│   │   └── globals.css            # Global styles
│   ├── hooks/
│   │   └── useAuth.ts             # Auth hook
│   └── middleware.ts              # Middleware
├── next.config.js
├── package.json
├── tsconfig.json
└── tailwind.config.js
```

---

## المسارات

- `/ar/dashboards` - Hub Grid (Arabic)
- `/en/dashboards` - Hub Grid (English)
- `/ar/dashboards/HUB_DASH_ADMIN` - Admin Dashboard
- `/en/dashboards/HUB_DASH_OPS` - Operations Dashboard
- ... (13 مسار آخر)

---

## الميزات

- ✅ 15 لوحة موحدة
- ✅ Hub Grid navigation
- ✅ RBAC integration
- ✅ Pinned & Recent dashboards
- ✅ Search & Filter
- ✅ RTL support
- ✅ Responsive design
- ✅ Production ready

---

## النشر

راجع `DEPLOYMENT.md` للتفاصيل الكاملة.

### Vercel

```bash
vercel --prod
```

### Docker

```bash
docker build -t bthwani-dashboards .
docker run -p 3003:3003 bthwani-dashboards
```

---

## الدعم

- راجع `../../dashboards/_lofi/optionC/README.md` للتوثيق الكامل
- راجع `DEPLOYMENT.md` لدليل النشر

