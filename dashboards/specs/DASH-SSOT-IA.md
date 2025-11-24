# DASH-SSOT-IA: لوحة تحكم Control Plane & Runtime Variables

## نظرة عامة

لوحة التحكم المركزية (Dash-SSOT) هي واجهة موحدة لإدارة جميع مفاتيح الضبط والسياسات والمتغيرات التشغيلية عبر المنصة. تعمل كـ Single Source of Truth (SSoT) لجميع الإعدادات مع حوكمة صارمة خاصة بالقرارات المالية والأمنية.

## البنية التنظيمية (IA Structure)

### 1. الصفحة الرئيسية (Dashboard Home)
```
DASH-SSOT/
├── Overview
├── Runtime Variables
├── Feature Flags
├── Security & Headers
├── Providers & Integrations
├── System Health
└── Audit Trail
```

### 2. تفاصيل الأقسام الرئيسية

#### 2.1 Runtime Variables
**المسار:** `/dash-ssot/runtime-vars`

**الوظائف الأساسية:**
- عرض/بحث/فلترة المتغيرات حسب الخدمة، النطاق، الحالة
- واجهة تعديل آمنة مع عرض التاريخ (diff + history)
- دعم الإصدارات والإدارة بالنطاقات (Global/Region/City/Zone)

**العرض الرئيسي:**
- جدول بأعمدة: var_key, scope, current_value, service_ref, status, last_updated
- فلاتر: Service, Scope Level, Status, Date Range
- أدوات: Search, Export CSV, Bulk Edit

**تفاصيل المتغير:**
- Current Value & History Timeline
- Scope Hierarchy (Zone > City > Region > Global)
- Effective/Sunset Dates
- Owner Role & Sensitivity Level
- Change Approval Status

#### 2.2 Feature Flags
**المسار:** `/dash-ssot/feature-flags`

**الوظائف:**
- تفعيل/تعطيل الميزات لكل خدمة/منطقة
- دعم الاستهداف التجريبي (ريشة من المستخدمين، بيئة staging فقط)
- Rollout Management مع Rollback capabilities

**العرض:**
- Feature Matrix: Service × Environment × Status
- Rollout Progress Bars
- A/B Testing Results
- Emergency Toggle (Kill Switch)

#### 2.3 Security & Headers
**المسار:** `/dash-ssot/security`

**الأقسام الفرعية:**
- Content Security Policy (CSP)
- Security Headers (HSTS, X-Frame-Options, etc.)
- Robots.txt & Sitemap Management
- CORS Policies

**لكل نطاق:**
- robots.txt Editor with Preview
- Sitemap URLs Management
- CSP Rules Builder
- Header Configuration Matrix

#### 2.4 Providers & Integrations
**المسار:** `/dash-ssot/providers`

**إدارة:**
- Payment Providers (Kuraimi, ePay, etc.)
- SMS/WhatsApp Providers
- Maps/Navigation Providers
- Media/CDN Providers
- Monitoring/Logging Providers

**لكل مزود:**
- Status & Health Checks
- Configuration Parameters
- Rate Limits & Quotas
- Fallback Settings

#### 2.5 System Health
**المسار:** `/dash-ssot/health`

**المؤشرات:**
- Service Availability Status
- SLO/SLA Compliance
- Error Rates & Performance Metrics
- Database Connection Status
- Cache Hit Rates

#### 2.6 Audit Trail
**المسار:** `/dash-ssot/audit`

**السجلات:**
- All Configuration Changes
- Approval Workflows
- Access Logs
- Incident Response Actions

## نمط التصميم (Design Patterns)

### 1. Navigation & Layout
- **Top Navigation:** Global actions (Search, Notifications, User Menu)
- **Left Sidebar:** Main sections with icons and counters
- **Main Content:** Tabbed interface for related views
- **Right Panel:** Context actions and quick access

### 2. Data Display Patterns
- **Master-Detail:** Table → Detail View → Edit Modal
- **Cards Grid:** For status overview and quick actions
- **Timeline:** For audit trails and change history
- **Forms:** Step-by-step wizards for complex configurations

### 3. Interaction Patterns
- **Bulk Operations:** Select multiple items → Apply action
- **Inline Editing:** Click to edit values directly in tables
- **Confirmation Flows:** Multi-step approvals for sensitive changes
- **Search & Filter:** Advanced filtering with saved views

## الحوكمة والأمان (Governance & Security)

### 1. الوصول والأدوار (RBAC/ABAC)
- **Viewer:** Read-only access to all configurations
- **Editor:** Can propose changes, requires approval
- **Approver:** Can approve/reject changes in their domain
- **Admin:** Full access with emergency override

### 2. تدفقات الموافقة (Approval Workflows)
- **Standard Changes:** Single approval required
- **Financial Changes:** Dual approval mandatory
- **Security Changes:** Triple approval + Step-Up authentication
- **Emergency Changes:** Admin override with audit trail

### 3. Step-Up Authentication
- **Triggers:** Financial configs, security headers, provider switches
- **Methods:** SMS OTP, Hardware Token, Biometric
- **Session:** 5-minute expiry with activity monitoring

## التكامل التقني (Technical Integration)

### 1. APIs Endpoints
```
GET    /api/control-plane/runtime-vars
POST   /api/control-plane/runtime-vars
PUT    /api/control-plane/runtime-vars/{id}
DELETE /api/control-plane/runtime-vars/{id}/deprecate

GET    /api/control-plane/feature-flags
POST   /api/control-plane/feature-flags/rollout
PUT    /api/control-plane/feature-flags/{id}/toggle

GET    /api/control-plane/providers
POST   /api/control-plane/providers/health-check
PUT    /api/control-plane/providers/{id}/config
```

### 2. WebSocket Real-time Updates
- Configuration changes broadcast
- Health status monitoring
- Approval workflow notifications
- Emergency alerts

### 3. Caching Strategy
- Runtime vars cached in Redis with TTL
- Feature flags cached with instant invalidation
- Provider configs cached with health-check validation

## متطلبات الأداء (Performance Requirements)

### 1. Response Times
- Page Load: < 2 seconds
- Search/Filter: < 500ms
- Configuration Update: < 1 second
- Bulk Operations: < 5 seconds for 100 items

### 2. Scalability
- Support 1000+ concurrent users
- Handle 10000+ configuration variables
- Real-time updates for critical changes

### 3. Reliability
- 99.9% uptime SLA
- Automatic failover for read operations
- Manual failover procedures documented

## إرشادات الاستخدام (Usage Guidelines)

### 1. للمطورين
- Use the Runtime Vars API for service configurations
- Implement feature flag checks at application startup
- Monitor audit trail for configuration changes

### 2. للعمليات (Ops)
- Regular review of runtime variables nearing expiry
- Monitor approval workflows for bottlenecks
- Use emergency procedures only when documented

### 3. للأمان (Security)
- All changes logged with full audit trail
- Step-up authentication for sensitive operations
- Regular security assessments of the control plane

## المخاطر والتخفيف (Risks & Mitigation)

### 1. Configuration Drift
- **Risk:** Services using stale configurations
- **Mitigation:** Real-time sync, health checks, alerts

### 2. Unauthorized Changes
- **Risk:** Malicious or accidental misconfigurations
- **Mitigation:** Multi-level approvals, audit trails, rollbacks

### 3. Performance Impact
- **Risk:** Control plane affecting service performance
- **Mitigation:** Efficient caching, async operations, rate limiting

---

**الإصدار:** 1.0
**التاريخ:** 2025-11-24
**المؤلف:** BThwani Platform Team
**الحالة:** Draft for Implementation
