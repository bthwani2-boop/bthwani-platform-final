# البدء السريع - Dashboard Hub Grid

## 5 دقائق للبدء

### 1. التثبيت (دقيقة واحدة)

```bash
cd web/dashboards
npm install
```

### 2. إعداد Environment (30 ثانية)

```bash
cp .env.example .env.local
```

### 3. التشغيل (30 ثانية)

```bash
npm run dev
```

### 4. فتح المتصفح (10 ثوان)

افتح: `http://localhost:3003/ar/dashboards`

---

## ✅ جاهز!

الآن لديك:
- ✅ Hub Grid مع 15 لوحة
- ✅ RBAC متكامل
- ✅ Pinned & Recent
- ✅ Search & Filter
- ✅ RTL support

---

## الخطوات التالية

1. **ربط مع Backend:**
   - عدّل `src/hooks/useAuth.ts`
   - أضف API endpoints

2. **تخصيص المحتوى:**
   - عدّل `pages/DashboardPage.tsx`
   - أضف محتوى حقيقي للتبويبات

3. **النشر:**
   - راجع `DEPLOYMENT.md`

---

## الدعم

- `README.md` - نظرة عامة
- `DEPLOYMENT.md` - النشر
- `BUILD_INSTRUCTIONS.md` - البناء

