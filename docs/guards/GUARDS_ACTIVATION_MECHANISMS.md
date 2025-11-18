# آليات تفعيل وتشغيل الحراس (Guards Activation Mechanisms)

**تاريخ الإنشاء:** 2025-01-15  
**الحالة:** توثيق شامل لآليات التفعيل والتشغيل  
**النطاق:** جميع الآليات المعتمدة للحراس

---

## 📋 نظرة عامة

يتم تفعيل وتشغيل الحراس في منصة BThwani عبر **5 آليات رئيسية**:

1. **Global Guards** - عبر `APP_GUARD` في NestJS
2. **Controller/Route Guards** - عبر `@UseGuards()` decorator
3. **YAML-Based Guards** - عبر ملفات YAML في CI/CD
4. **OPA (Open Policy Agent)** - عبر سياسات OPA
5. **Guards Control Plane** - عبر نظام إدارة مركزي (مخطط)

---

## 1. Global Guards (APP_GUARD)

### 1.1 الآلية

يتم تفعيل الحراس على مستوى التطبيق بالكامل عبر `APP_GUARD` في `CoreModule`.

**الملف:** `src/core/core.module.ts`

```typescript
@Global()
@Module({
  providers: [
    {
      provide: APP_GUARD,
      useClass: IdempotencyGuard,
    },
    {
      provide: APP_GUARD,
      useClass: RbacGuard,
    },
    {
      provide: APP_GUARD,
      useClass: StepUpGuard,
    },
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard,
    },
    {
      provide: APP_GUARD,
      useClass: RateLimitGuard,
    },
  ],
})
export class CoreModule {}
```

### 1.2 الحراس المفعلة حالياً

| الحارس | الملف | الوصف |
|--------|------|-------|
| **G-IDEMPOTENCY** | `src/core/guards/idempotency.guard.ts` | مفاتيح Idempotency |
| **G-RBAC** | `src/core/guards/rbac.guard.ts` | Role-Based Access Control |
| **G-STEPUP-GUARD** | `src/core/guards/step-up.guard.ts` | مصادقة معززة |
| **G-JWT-AUTH** | `src/core/guards/jwt-auth.guard.ts` | مصادقة JWT |
| **G-RATE-LIMIT** | `src/core/guards/rate-limit.guard.ts` | حدود المعدل |

### 1.3 آلية التنفيذ

1. **التسجيل:** يتم تسجيل الحراس في `CoreModule` عبر `APP_GUARD`
2. **التفعيل:** يتم تفعيل الحراس تلقائياً على جميع Routes
3. **الترتيب:** يتم تنفيذ الحراس بالترتيب المحدد في `providers`
4. **الاستثناء:** يمكن استثناء Routes معينة عبر `@Public()` decorator

### 1.4 مثال على التنفيذ

```typescript
// Guard Implementation
@Injectable()
export class IdempotencyGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const idempotencyKey = request.headers['idempotency-key'];
    
    if (!idempotencyKey) {
      throw new BadRequestException('Idempotency-Key header required');
    }
    
    // Check if key was used before
    // ...
    
    return true;
  }
}
```

---

## 2. Controller/Route Guards (@UseGuards)

### 2.1 الآلية

يتم تفعيل الحراس على مستوى Controller أو Route معين عبر `@UseGuards()` decorator.

**الاستخدام:**

```typescript
// Controller Level
@Controller('api/orders')
@UseGuards(JwtAuthGuard, RbacGuard)
export class OrdersController {
  // All routes in this controller are protected
}

// Route Level
@Controller('api/orders')
export class OrdersController {
  @Post()
  @UseGuards(IdempotencyGuard, StepUpGuard)
  async createOrder() {
    // Only this route has these guards
  }
}
```

### 2.2 أمثلة من الكود الحالي

#### مثال 1: Partner Portal Controller

```typescript
@Controller('api/partner')
@UseGuards(JwtAuthGuard)
export class PartnerPortalController {
  @Post('orders')
  @UseGuards(IdempotencyGuard)
  async createOrder() {
    // Protected by JWT + Idempotency
  }
}
```

#### مثال 2: Captain Earnings Controller

```typescript
@Controller('api/captain/earnings')
@UseGuards(JwtAuthGuard)
export class CaptainEarningsController {
  @Post('withdraw')
  @UseGuards(IdempotencyGuard, StepUpGuard)
  async withdraw() {
    // Protected by JWT + Idempotency + Step-Up
  }
}
```

### 2.3 ترتيب التنفيذ

1. **Global Guards** (من `APP_GUARD`) - يتم تنفيذها أولاً
2. **Controller Guards** (من `@UseGuards()` على Controller) - يتم تنفيذها ثانياً
3. **Route Guards** (من `@UseGuards()` على Route) - يتم تنفيذها أخيراً

### 2.4 استثناء Routes

يمكن استثناء Routes من Global Guards:

```typescript
// Create Public decorator
export const Public = () => SetMetadata('isPublic', true);

// In Guard
@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  canActivate(context: ExecutionContext) {
    const isPublic = this.reflector.getAllAndOverride<boolean>('isPublic', [
      context.getHandler(),
      context.getClass(),
    ]);
    
    if (isPublic) {
      return true; // Skip authentication
    }
    
    return super.canActivate(context);
  }
}

// Usage
@Get('public')
@Public()
async publicEndpoint() {
  // No authentication required
}
```

---

## 3. YAML-Based Guards (CI/CD)

### 3.1 الآلية

يتم تفعيل الحراس عبر ملفات YAML في CI/CD pipeline. هذه الحراس يتم فحصها قبل الدمج والنشر.

**الملف:** `dashboards/guards/guards.yml`

```yaml
version: 2025-11-14
service: SRV-DSH
wave: WAVE-DSH/00
checks:
  - id: G-IDEMPOTENCY
    description: All POST/PATCH/DELETE endpoints must require Idempotency-Key headers.
    evidence: dist/dsh/PARITY.csv
    status: pass
  - id: G-WEBHOOK-HMAC
    description: Webhooks must enforce HMAC signatures with anti-replay ≤300s.
    evidence: oas/services/dsh/openapi.yaml#/paths/~1api~1dls~1inbound~1messages/post
    status: pass
  - id: G-TRACE
    description: FE↔BE traceability coverage equals 1.00.
    evidence: dist/dsh/DSH_INVENTORY.md
    status: pass
  - id: G-PARITY
    description: BE/FE parity ≥0.90 for SRV-DSH surfaces.
    evidence: dist/dsh/PARITY.csv
    status: pass
  - id: G-OASDIFF
    description: Backward-compat diff against baseline passes with no errors.
    evidence: dist/dsh/OASDIFF_BREAKING.txt
    status: fail
    notes: Breaking changes detected
```

### 3.2 الحالات (Status)

| الحالة | الوصف | الإجراء |
|--------|-------|---------|
| **pass** | الحارس نجح | ✅ السماح بالدمج |
| **fail** | الحارس فشل | ❌ منع الدمج |
| **pending** | الحارس قيد الانتظار | ⏳ السماح مع تحذير |
| **blocked** | الحارس محظور | ⛔ منع الدمج |

### 3.3 آلية التنفيذ

1. **الفحص:** يتم فحص الحراس في CI/CD pipeline
2. **الأدلة:** كل حارس يحتاج إلى `evidence` (ملف أو مسار)
3. **التقرير:** يتم إنشاء تقرير بحالة كل حارس
4. **القرار:** يتم اتخاذ قرار الدمج بناءً على الحالات

### 3.4 ربط CI/CD

```yaml
# .github/workflows/guards.yml (مخطط)
name: Guards Check
on: [pull_request]
jobs:
  guards:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - name: Run Guards
        run: |
          python scripts/check_guards.py \
            --config dashboards/guards/guards.yml \
            --evidence dist/
      - name: Fail if guards fail
        if: failure()
        run: exit 1
```

---

## 4. OPA (Open Policy Agent)

### 4.1 الآلية

يتم تفعيل الحراس عبر OPA (Open Policy Agent) لفرض السياسات بشكل مركزي.

**الحالة:** ⏳ مخطط (pending)

**الملف:** `dashboards/guards/guards.yml`

```yaml
- id: G-OPA
  description: OPA policy evaluation for SRV-DSH dashboards.
  evidence: dashboards/guards/guards.yml
  status: pending
  notes: OPA runtime not provisioned in current environment.
```

### 4.2 آلية التنفيذ (مخطط)

1. **السياسات:** يتم تعريف السياسات في Rego (لغة OPA)
2. **التقييم:** يتم تقييم السياسات على كل طلب
3. **القرار:** يتم اتخاذ قرار السماح/الرفض بناءً على السياسات
4. **السجل:** يتم تسجيل جميع القرارات

### 4.3 مثال على سياسة OPA (مخطط)

```rego
# policies/dashboard.rego
package dashboard

import future.keywords.if

default allow = false

allow if {
    input.user.role == "admin"
}

allow if {
    input.user.role == "operator"
    input.action == "read"
}

deny if {
    input.resource.type == "sensitive"
    input.user.role != "admin"
}
```

### 4.4 التكامل مع NestJS (مخطط)

```typescript
// src/core/guards/opa.guard.ts (مخطط)
@Injectable()
export class OpaGuard implements CanActivate {
  constructor(private opaClient: OpaClient) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    
    const input = {
      user: request.user,
      resource: request.resource,
      action: request.method,
    };
    
    const result = await this.opaClient.evaluate('dashboard', input);
    
    if (!result.allow) {
      throw new ForbiddenException('OPA policy denied');
    }
    
    return true;
  }
}
```

---

## 5. Guards Control Plane (مخطط)

### 5.1 الآلية

نظام إدارة مركزي للحراس يتضمن:

1. **Guards Registry** - سجل موحّد لجميع الحراس
2. **Guards Profiles** - ربط الحراس بالبيئات والخدمات
3. **Guards Scheduler** - جدولة تنفيذ الحراس
4. **Guards Router** - توجيه الأحداث/الملفات للحراس المناسبة
5. **Guards Monitor** - مراقبة صحة الحراس

### 5.2 Guards Registry

**الملف:** `registry/GUARDS_REGISTRY.json` (مخطط)

```json
{
  "guards": [
    {
      "id": "G-DASH-IA",
      "name": "Dashboard Information Architecture",
      "category": "dashboard",
      "priority": "critical",
      "status": "active",
      "version": "1.0.0",
      "enabled": true,
      "environments": ["production", "staging"],
      "services": ["*"],
      "surfaces": ["dashboards/*"],
      "implementation": {
        "type": "runtime",
        "file": "src/core/guards/dashboard/dash-ia.guard.ts",
        "class": "DashIaGuard"
      },
      "config": {
        "strict": true,
        "requiredElements": ["title", "breadcrumbs", "tabs"]
      }
    }
  ]
}
```

### 5.3 Guards Profiles

**الملف:** `registry/GUARDS_PROFILES.json` (مخطط)

```json
{
  "profiles": [
    {
      "id": "profile-production",
      "environment": "production",
      "guards": [
        "G-DASH-IA",
        "G-DASH-GRID",
        "G-DASH-PERF",
        "G-BAR-A11Y"
      ],
      "enabled": true
    },
    {
      "id": "profile-staging",
      "environment": "staging",
      "guards": [
        "G-DASH-IA",
        "G-DASH-GRID"
      ],
      "enabled": true
    }
  ]
}
```

### 5.4 Guards Scheduler

**الملف:** `src/core/guards/scheduler/guards-scheduler.service.ts` (مخطط)

```typescript
@Injectable()
export class GuardsSchedulerService {
  constructor(
    private guardsRegistry: GuardsRegistryService,
    private guardsRouter: GuardsRouterService,
  ) {}

  async scheduleGuard(guardId: string, trigger: GuardTrigger) {
    const guard = await this.guardsRegistry.getGuard(guardId);
    
    if (guard.phase === 'pre-execution') {
      await this.executePreExecutionGuard(guard, trigger);
    } else if (guard.phase === 'during-execution') {
      await this.executeDuringExecutionGuard(guard, trigger);
    } else if (guard.phase === 'post-execution') {
      await this.executePostExecutionGuard(guard, trigger);
    }
  }
}
```

---

## 6. آلية تنفيذ الحراس (Execution Flow)

### 6.1 Runtime Guards (NestJS)

```
Request → Global Guards → Controller Guards → Route Guards → Handler
```

**مثال:**

```
POST /api/orders
  ↓
1. IdempotencyGuard (Global) - فحص Idempotency-Key
  ↓
2. JwtAuthGuard (Global) - فحص JWT Token
  ↓
3. RbacGuard (Global) - فحص الأدوار
  ↓
4. StepUpGuard (Route) - فحص Step-Up للعمليات الحساسة
  ↓
5. Handler - تنفيذ المنطق
```

### 6.2 CI/CD Guards (YAML)

```
PR Created → CI/CD Pipeline → Guards Check → Report → Merge Decision
```

**مثال:**

```
Pull Request #123
  ↓
1. G-IDEMPOTENCY Check - فحص Idempotency-Key headers
  ↓
2. G-TRACE Check - فحص Traceability coverage
  ↓
3. G-PARITY Check - فحص BE/FE parity
  ↓
4. Generate Report - إنشاء تقرير
  ↓
5. Merge Decision - قرار الدمج
```

### 6.3 OPA Guards (مخطط)

```
Request → OPA Input → Policy Evaluation → Decision → Response
```

**مثال:**

```
POST /api/dashboard/admin/users
  ↓
1. Build OPA Input - بناء مدخلات OPA
  ↓
2. Evaluate Policy - تقييم السياسة
  ↓
3. Decision - قرار السماح/الرفض
  ↓
4. Response - إرسال الاستجابة
```

---

## 7. آلية إدارة الحراس (Guard Management)

### 7.1 تفعيل/تعطيل الحراس

#### Runtime Guards

```typescript
// تفعيل حارس
@UseGuards(MyGuard)

// تعطيل حارس (استثناء)
@Public()
```

#### YAML Guards

```yaml
# تفعيل
- id: G-MY-GUARD
  status: pass

# تعطيل
- id: G-MY-GUARD
  status: disabled
```

#### Guards Registry (مخطط)

```json
{
  "id": "G-MY-GUARD",
  "enabled": true,  // تفعيل
  "enabled": false  // تعطيل
}
```

### 7.2 تكوين الحراس

#### Runtime Guards

```typescript
// عبر Constructor
@Injectable()
export class MyGuard implements CanActivate {
  constructor(
    @Inject('GUARD_CONFIG') private config: GuardConfig,
  ) {}

  canActivate(context: ExecutionContext): boolean {
    if (this.config.strict) {
      // منطق صارم
    }
    return true;
  }
}

// عبر SetMetadata
@SetMetadata('guard-config', { strict: true })
@UseGuards(MyGuard)
```

#### YAML Guards

```yaml
- id: G-MY-GUARD
  config:
    strict: true
    threshold: 0.9
    timeout: 5000
```

### 7.3 مراقبة الحراس

#### Metrics

```typescript
// في Guard
@Injectable()
export class MyGuard implements CanActivate {
  constructor(private metrics: MetricsService) {}

  canActivate(context: ExecutionContext): boolean {
    const start = Date.now();
    
    try {
      // منطق الحارس
      this.metrics.increment('guard.my_guard.success');
      return true;
    } catch (error) {
      this.metrics.increment('guard.my_guard.failure');
      throw error;
    } finally {
      this.metrics.histogram('guard.my_guard.duration', Date.now() - start);
    }
  }
}
```

#### Logging

```typescript
// في Guard
@Injectable()
export class MyGuard implements CanActivate {
  constructor(private logger: LoggerService) {}

  canActivate(context: ExecutionContext): boolean {
    this.logger.log('Guard executed', {
      guard: 'MyGuard',
      route: context.getHandler().name,
      user: context.switchToHttp().getRequest().user,
    });
    
    return true;
  }
}
```

---

## 8. أفضل الممارسات

### 8.1 اختيار الآلية المناسبة

| النوع | الآلية | متى تستخدم |
|------|--------|------------|
| **Security** | Global Guards | للأمان الأساسي (JWT, RBAC) |
| **Business Logic** | Route Guards | للقواعد الخاصة بكل Route |
| **Compliance** | YAML Guards | للامتثال والجودة |
| **Policy** | OPA Guards | للسياسات المعقدة |
| **Management** | Control Plane | للإدارة المركزي |

### 8.2 ترتيب الحراس

1. **Security Guards** أولاً (JWT, RBAC)
2. **Business Logic Guards** ثانياً (Idempotency, Step-Up)
3. **Validation Guards** أخيراً (Input Validation)

### 8.3 الأداء

- **Cache Results:** تخزين نتائج الحراس المكلفة
- **Async Guards:** استخدام Guards غير متزامنة للعمليات الطويلة
- **Early Exit:** الخروج مبكراً عند الفشل

### 8.4 الأخطاء

- **Clear Messages:** رسائل خطأ واضحة
- **Proper Status Codes:** رموز حالة HTTP صحيحة
- **Error Logging:** تسجيل الأخطاء بشكل صحيح

---

## 9. أمثلة عملية

### 9.1 Dashboard Guard (مخطط)

```typescript
// src/core/guards/dashboard/dash-ia.guard.ts
@Injectable()
export class DashIaGuard implements CanActivate {
  constructor(
    private reflector: Reflector,
    private logger: LoggerService,
  ) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const dashboard = request.body?.dashboard;

    // Check for required elements
    const requiredElements = ['title', 'breadcrumbs', 'tabs'];
    const missing = requiredElements.filter(
      element => !dashboard?.[element]
    );

    if (missing.length > 0) {
      this.logger.warn('Dashboard IA validation failed', {
        missing,
        route: context.getHandler().name,
      });
      
      throw new BadRequestException({
        code: 'DASH_IA_VALIDATION_FAILED',
        message: `Missing required elements: ${missing.join(', ')}`,
        missing,
      });
    }

    return true;
  }
}

// Usage
@Controller('api/dashboards')
@UseGuards(JwtAuthGuard, RbacGuard, DashIaGuard)
export class DashboardsController {
  @Post()
  async createDashboard(@Body() dashboard: DashboardDto) {
    // Dashboard IA is validated by DashIaGuard
  }
}
```

### 9.2 Performance Guard (مخطط)

```typescript
// src/core/guards/ui/bar-perf.guard.ts
@Injectable()
export class BarPerfGuard implements CanActivate {
  constructor(
    private metrics: MetricsService,
    private config: ConfigService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const start = Date.now();
    const request = context.switchToHttp().getRequest();
    
    // Set performance budget
    const budget = this.config.get<number>('PERF_BUDGET_MS', 150);
    
    // Monitor response time
    request.on('finish', () => {
      const duration = Date.now() - start;
      
      if (duration > budget) {
        this.metrics.increment('guard.bar_perf.exceeded');
        this.metrics.histogram('guard.bar_perf.duration', duration);
      }
    });
    
    return true;
  }
}
```

---

## 10. الخلاصة

### الآليات المعتمدة:

1. ✅ **Global Guards (APP_GUARD)** - مفعلة (5 حراس)
2. ✅ **Controller/Route Guards (@UseGuards)** - مفعلة
3. ✅ **YAML-Based Guards (CI/CD)** - مفعلة (11 حارس)
4. ⏳ **OPA (Open Policy Agent)** - مخطط
5. ⏳ **Guards Control Plane** - مخطط

### الخطوات التالية:

1. **تنفيذ Dashboard Guards** - استخدام `@UseGuards()` و `APP_GUARD`
2. **ربط YAML Guards** - إضافة Dashboard Guards إلى `guards.yml`
3. **إعداد OPA** - توفير OPA runtime
4. **بناء Control Plane** - إنشاء نظام إدارة مركزي

---

**آخر تحديث:** 2025-02-16  
**المسؤول:** فريق الحوكمة والأمان  
**الحالة:** جاهز للتنفيذ

