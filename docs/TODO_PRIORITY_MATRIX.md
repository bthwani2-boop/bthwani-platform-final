# TODO/TBD Priority Matrix - BThwani Platform

**تاريخ الإنشاء**: 2025-01-XX  
**الهدف**: تصنيف وترتيب جميع TODO/TBD حسب الأولوية

---

## 📊 الإحصائيات

- **إجمالي TODO**: ~465 في 135 ملف
- **إجمالي TBD**: ~150 في ملفات متعددة
- **Critical**: ~50
- **Important**: ~200
- **Nice-to-have**: ~365

---

## 🔴 Critical (يجب إكمالها قبل الإنتاج)

### WLT Build Errors
- [ ] **WLT-001**: إصلاح optional property assignments (~30 ملف)
- [ ] **WLT-002**: إصلاح parameter ordering (~5 controllers)
- [ ] **WLT-003**: إصلاح interface mismatches (~10 ملفات)
- **الملفات**: `services/srv-wlt/src/**/*.ts`
- **التقدير**: 30-60 دقيقة
- **Blocker**: ✅ نعم - يمنع build

### AMN Critical Gaps
- [ ] **AMN-001**: توحيد Trip Status Enum (Entity vs OpenAPI)
- [ ] **AMN-002**: إكمال SOS Handling (notifications, DASH-OPS)
- [ ] **AMN-003**: إضافة Female Captain Guard
- [ ] **AMN-004**: إضافة Family/Mahram Validation
- [ ] **AMN-005**: إضافة Region/Zone Restriction Guard
- [ ] **AMN-006**: تطبيق Pricing Engine حسب SSOT (slabs, night, waiting, cancel)
- [ ] **AMN-007**: تطبيق Negotiation FSM (rounds, timeout, range)
- [ ] **AMN-008**: توحيد Runtime Variables (إزالة تعارضات الأسماء)
- [ ] **AMN-009**: توثيق Finance Invariants (WLT integration)
- **المرجع**: `docs/explainar/AMN_GAPS_AND_ACTION_PLAN.md`
- **التقدير**: 2-3 أسابيع (Waves 1-5)

### ESF Database
- [ ] **ESF-001**: إعداد PostgreSQL وإصلاح ECONNREFUSED
- [ ] **ESF-002**: تشغيل migrations (3 migrations جاهزة)
- [ ] **ESF-003**: تثبيت `@nestjs/schedule` وتفعيل Expiry Service
- **التقدير**: 2-4 ساعات

---

## 🟡 Important (يجب إكمالها قريباً)

### OpenAPI Parity
- [ ] **OAS-001**: إكمال WLT OpenAPI spec (حالياً Pending)
- [ ] **OAS-002**: إصلاح AMN OpenAPI (GAP-AMN-001)
- [ ] **OAS-003**: إكمال Tests للـ OpenAPI specs
- **التقدير**: 1 أسبوع

### Security & Supply Chain
- [ ] **SEC-001**: إعداد Docker build pipeline
- [ ] **SEC-002**: إضافة Hadolint checks
- [ ] **SEC-003**: إضافة Trivy scan
- [ ] **SEC-004**: إضافة SBOM generation
- [ ] **SEC-005**: إضافة SLSA Provenance
- **المرجع**: `WAVE-KWD-02-FINAL-STATUS.md` (Phase E: SKIPPED)
- **التقدير**: 1 أسبوع

### Observability & SLOs
- [ ] **OBS-001**: إضافة SLO Gates في `hard_gates.yml`
- [ ] **OBS-002**: إضافة Burn Rate monitoring (G-BURN-RATE-FREEZE)
- [ ] **OBS-003**: إضافة G-ALERT-RUNBOOK-LINK
- [ ] **OBS-004**: تطبيق SLO enforcement في CI/CD
- **التقدير**: 3-5 أيام

### AMN Matching & Integration
- [ ] **AMN-010**: تحسين Matching Service (proximity, ETA, load balancing)
- [ ] **AMN-011**: إصلاح Offer Flow (تعارض docs vs OpenAPI)
- [ ] **AMN-012**: توحيد Error Handling
- **التقدير**: 1 أسبوع

---

## 🟢 Nice-to-have (يمكن تأجيلها)

### PostGIS Optimization
- [ ] **ESF-004**: تثبيت PostGIS extension
- [ ] **ESF-005**: إضافة `location_geom` column
- [ ] **ESF-006**: تحديث repository لاستخدام PostGIS queries
- **الأولوية**: منخفضة (يمكن تأجيلها)
- **التقدير**: 3-5 أيام

### Documentation
- [ ] **DOC-001**: توثيق Family/Mahram UX flow
- [ ] **DOC-002**: توثيق Negotiation UI flow
- [ ] **DOC-003**: توثيق Web Landing specifics
- **التقدير**: 2-3 أيام

### Mobile Apps
- [ ] **APP-001**: قرار: تطوير app-captain أم لا
- [ ] **APP-002**: قرار: تطوير app-field أم لا
- [ ] **APP-003**: قرار: تطوير app-partner أم لا
- **ملاحظة**: حالياً metadata فقط (SCREENS_CATALOG.csv)
- **التقدير**: حسب القرار

### DR & FinOps
- [ ] **DR-001**: توثيق RPO/RTO
- [ ] **DR-002**: إنشاء DR Runbooks
- [ ] **DR-003**: توثيق Backup Strategy
- [ ] **FIN-001**: إعداد Cost Monitoring
- [ ] **FIN-002**: إعداد Resource Optimization
- [ ] **FIN-003**: إعداد Budget Alerts
- **التقدير**: 1-2 أسابيع

---

## 📋 TODO Items من الكود

### AMN Service
```typescript
// TODO: Send notifications to emergency services (AMN-002)
// TODO: Send notifications to platform admins (AMN-002)
// TODO: Implement negotiation FSM (AMN-007)
// TODO: Add proximity-based matching (AMN-010)
```

### ESF Service
```typescript
// TBD: PostGIS optimization (ESF-004)
// TODO: Add scheduled jobs for expiry (ESF-003) - مكتمل لكن يحتاج تثبيت
```

### Other Services
```typescript
// TODO: Add integration with Notifications service
// TODO: Add integration with Dashboards
// TODO: Add metrics collection
```

---

## 🎯 خطة التنفيذ

### Week 1-2: Critical Fixes
1. WLT Build Errors (30-60 دقيقة)
2. ESF Database Setup (2-4 ساعات)
3. AMN Wave-1 (Parity & Vars) (1-2 أيام)

### Week 3-4: Important Fixes
1. AMN Waves 2-5 (2-3 أسابيع)
2. OpenAPI Parity (1 أسبوع)
3. Security & Supply Chain (1 أسبوع)

### Week 5-6: Observability
1. SLO Enforcement (3-5 أيام)
2. DR Documentation (3-5 أيام)

### Week 7-8: Nice-to-have
1. PostGIS (إذا لزم الأمر)
2. Documentation improvements
3. Mobile Apps decision

---

## 📊 Progress Tracking

### Critical
- **Total**: 13 items
- **Completed**: 0
- **In Progress**: 0
- **Pending**: 13
- **Progress**: 0%

### Important
- **Total**: 12 items
- **Completed**: 0
- **In Progress**: 0
- **Pending**: 12
- **Progress**: 0%

### Nice-to-have
- **Total**: 15 items
- **Completed**: 0
- **In Progress**: 0
- **Pending**: 15
- **Progress**: 0%

---

**آخر تحديث**: 2025-01-XX

