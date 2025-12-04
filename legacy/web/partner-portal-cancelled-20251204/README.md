# Partner Portal - Cancelled (ملغي)

**التاريخ / Date**: 2025-12-04  
**الحالة / Status**: ❌ **CANCELLED**  
**الموقع الأصلي / Original Location**: `web/partner-portal/`  
**الموقع الحالي / Current Location**: `legacy/web/partner-portal-cancelled-20251204/`

---

## سبب الإلغاء / Reason for Cancellation

تم إلغاء هذا التطبيق بسبب **ازدواجية غير ضرورية**. المنصة توفر بالفعل قناتين كاملتين للشركاء:

This application was cancelled due to **unnecessary duplication**. The platform already provides two complete Partner channels:

### ✅ البدائل الموجودة / Existing Alternatives

1. **تطبيق الشريك (APP-PARTNER)**
   - الموقع: `apps/app-partner/`
   - النوع: React Native (Expo)
   - الحالة: ✅ نشط ومكتمل
   - الشاشات: 25+ شاشة موثقة
   - الخدمات: DSH, ARB, WLT
   - الوظائف: إدارة الطلبات، المخزون، الحجوزات، الشؤون المالية

2. **لوحة الشريك الداخلية (DASH-PARTNER)**
   - الموقع: `web/dashboards/src/components/dashboards/hubs/partner/`
   - النوع: Dashboard Hub (للموظفين الداخليين)
   - الحالة: ✅ نشط - DRAFT
   - الشاشات: 100+ شاشة موثقة
   - الوظائف: مراقبة الشركاء، إدارة العمليات، التقارير

---

## حالة المشروع عند الإلغاء / Project Status at Cancellation

- **TRACEABILITY.json**: فارغ (no traces)
- **Master_SCREENS**: 0 شاشة مسجلة
- **الكود**: هيكل أساسي فقط (basic structure only)
- **التطوير**: لم يبدأ فعلياً (never started)

---

## المحتوى المؤرشف / Archived Contents

```
partner-portal-cancelled-20251204/
├── src/                      # Source code (basic structure)
│   ├── app/                  # Next.js App Router
│   ├── components/           # React components
│   ├── i18n/                 # Internationalization
│   └── messages/             # Translation files
├── package.json              # Dependencies
├── next.config.js            # Next.js configuration
├── tailwind.config.js        # Tailwind CSS config
├── tsconfig.json             # TypeScript config
├── TRACEABILITY.json         # (Empty)
└── README.md                 # This file
```

---

## المراجع / References

- **القرار الرسمي / Official Decision**: `decisions/DEC-PARTNER-PORTAL-CANCELLATION-2025-12-04.md`
- **سجل الموافقات / Approvals Log**: `registry/APPROVALS_LOG.md`
- **هيكل المستودع / Repository Structure**: `docs/REPO_STRUCTURE_AND_SSOT.md`

---

## ملاحظات / Notes

- ❌ **لا تستخدم هذا الكود / DO NOT USE THIS CODE**
- ❌ **لا تعيد هذا المجلد للكود النشط / DO NOT RESTORE TO ACTIVE CODEBASE**
- ✅ **استخدم APP-PARTNER بدلاً منه / Use APP-PARTNER instead**
- ✅ **للدعم الداخلي، استخدم DASH-PARTNER / For internal support, use DASH-PARTNER**

---

**الموافقة / Approval**:  
✅ Approved by Platform Governance Committee on 2025-12-04

**السبب الاستراتيجي / Strategic Reason**:  
Mobile-First Development + تجنب الازدواجية + تركيز الموارد

---

**للمزيد من المعلومات، راجع / For more information, see**:  
`decisions/DEC-PARTNER-PORTAL-CANCELLATION-2025-12-04.md`

