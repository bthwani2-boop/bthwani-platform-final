# Wave 10: تحليل Services Architecture - COMPLETED ✅ (إعادة دقيقة)

## الهدف
تحليل دقيق وشامل لبنية الخدمات في المشروع بناءً على التصحيحات الرسمية المقدمة

## الخدمات المُحللة (9 خدمات أساسية + 2 أنظمة أفقية)

### 📊 **تصنيف الخدمات حسب النوع:**

#### **الخدمات الأساسية (Core Services - SRV-*) - 9 خدمات:**

##### **الخدمات الرئيسية:**
- ✅ **SRV-DSH**: Delivery & Shopping - الخدمة الأساسية للتوصيل والتسوق
- ✅ **SRV-WLT**: Wallet & Ledger - المحفظة الداخلية ودفتر الذمم
- ✅ **SRV-KNZ**: Marketplace & Listings - سوق الإعلانات والمنتجات
- ✅ **SRV-AMN**: Safe Ride-Hailing & Transportation - مشاوير آمنة للأشخاص

##### **الخدمات المتخصصة:**
- ✅ **SRV-ARB**: عربون | Escrow Offers & Booking - عربون وحجوزات وضمان
- ✅ **SRV-KWD**: KoWADER Jobs Board - منصة الوظائف والمهن
- ✅ **SRV-SND**: Specialized Services & Programs (سند) - البرامج والخدمات المتخصصة
- ✅ **SRV-MRF**: Lost & Found (معروف) - مفقودات وموجودات
- ✅ **SRV-ESF**: Emergency Blood & Donation (إسعِفني) - تبرع بالدم

#### **الأنظمة الأفقية (Cross-Cutting Systems) - 2 أنظمة:**
- 🔄 **FIN**: Finance & Accounting Operations - النظام المالي/المحاسبي الموحد
- 🔄 **HR**: Human Resources & Payroll - نظام الموارد البشرية والرواتب

#### **الكيانات الأخرى:**
- 🔶 **SRV-ASSETS**: إدارة الأصول/الملفات (Storage/CDN) - نظام داخلي/بنية تحتية
- 🔶 **SRV-CONTROLPLANE**: Control Plane - طبقة الحوكمة ولوحات الإدارة

## وصف الخدمات بالتفصيل

### 🔢 **SRV-DSH – Delivery & Shopping**

**الوصف:** الخدمة الأساسية لكل طلبات التوصيل والتسوّق اليومية

**تشمل:**
- مطاعم ومقاهي
- سوبرماركت وبقالات (مقاضي)
- خضار وفواكه
- صيدليات، هدايا، ومستلزمات أخرى قابلة للتوصيل
- الطلبات العامة (Shopping Requests) داخل نطاق الخدمة والمناطق المعتمدة

**الوظائف الرئيسية:**
- إدارة الطلب من الإنشاء حتى التسليم (Create → Assign Captain → Pick-up → Delivery → PoD)
- إدارة سلات الشراء (Cart) والتسعير والرسوم
- تتبع حالة الطلب لحظياً للكابتن والعميل ولوحات التشغيل

**الوحدة الفرعية - Thwani (مساعدة فورية):**
- دعم فوري للعميل والكابتن لكل طلب DSH
- تسجيل ومتابعة مشاكل الطلب (تأخير، نقص، اختلاف سعر...)
- ربط الحالات التي تحتاج تصعيد مع SRV-SND عند الحاجة

**الموصلات الخارجية (External Connectors):**
- دعم نمط ربط خارجي مثل Shein وبعض المتاجر/المنصات الخارجية
- الفوترة والدفع تمر دائماً عبر SRV-WLT
- استخدام SRV-ARB للضمان المالي عند الحاجة

### 💰 **SRV-WLT – Wallet & Ledger**

**الوصف:** محفظة داخلية + دفتر ذمم، الركيزة المالية التشغيلية للمنصة

**أنواع المحافظ:**
- محفظة المستخدم (User Wallet)
- محفظة الكابتن/السائق (Captain Wallet)
- محفظة الشريك/المتجر (Partner Wallet)
- حسابات المنصة (Platform / House Accounts)

**دفتر الذمم (Ledger):**
- نظام القيد المزدوج (Double Entry)
- كل حركة = Debit + Credit بين حسابين
- لا توجد أي حركة مالية خارج الـ Ledger

**الوظائف الأساسية:**
- شحن وسحب وتحويل رصيد بين المحافظ
- إدارة القيود المالية لأوامر DSH، AMN، ARB، KNZ
- تسويات الـ COD مع الكباتن والمتاجر
- الربط مع مزود دفع خارجي عبر طبقة موحدة

**الحوكمة:** Wallet = Ledger (لا وجود لرصيد "حر" خارج دفتر الذمم)

### 🏪 **SRV-KNZ – Marketplace & Listings**

**الوصف:** سوق للإعلانات والمنتجات والعروض (بيع/شراء/خدمات)

**الوظائف:**
- نشر وإدارة الإعلانات (منتجات جديدة أو مستعملة، خدمات متنوعة)
- إدارة التصنيفات والفئات (Categories/Subcategories)
- البحث المتقدم والتصفية (فئة، مدينة، سعر، حالة...)
- المفضلة (Favorites) وإدارة إعلانات المستخدم
- البلاغات على الإعلانات المخالفة

**الفئات الحساسة:**
- سيارات، ذهب ومجوهرات، عقارات عالية القيمة، دراجات نارية
- تعرض بوضع مشاهدة فقط (View-Only) - لا شراء مباشر

**الربط مع التوصيل:**
- لبعض الفئات المؤهلة: خيار "اطلب توصيل عبر بثواني"
- ينشئ طلب DSH مبنياً على إعلان KNZ
- السياسات تُضبط عبر Runtime Vars

### 🚗 **SRV-AMN – Safe Ride-Hailing & Transportation**

**الوصف:** خدمة مشاوير آمنة (نقل أشخاص)

**أنواع الرحلات:**
- تاكسي عادي
- سائق خاص
- نقل عائلي

**الوظائف:**
- إدارة السائقين والمركبات (بيانات، توثيق، حالة التفعيل)
- تتبع الرحلة (قبل، أثناء، بعد الرحلة)
- إعدادات أمان (دعم خيارات للنساء والعوائل، مشاركة الرحلة، تنبيهات أمان)

**القيد:** مخصص لنقل الأشخاص فقط، ليس لتوصيل الطلبات/الطرود

### 🔒 **SRV-ARB – عربون | Escrow Offers & Booking**

**الوصف:** خدمة عربون لإدارة العروض والحجوزات والضمان

**الحجوزات (Booking):**
- فنادق وشقق فندقية
- صالات أفراح ومناسبات
- قاعات تدريب/اجتماعات
- مزودي خدمات بمواعيد (خياط، مصور، مزود خدمة منزلي...)

**Escrow (عربون الضمان):**
- حجز مبلغ كضمان حتى تنفيذ الخدمة أو انتهاء الحجز
- سياسة No-Show (نسبة من المبلغ يمكن احتجازه)

**التحكيم والنزاعات:**
- إدارة النزاعات في حجوزات ARB وعمليات مرتبطة بـ KNZ/DSH

### 💼 **SRV-KWD – KoWADER Jobs Board**

**الوصف:** منصة وظائف ومهن مجانية (بدون مدفوعات أو حجز داخلي)

**الوظائف:**
- نشر إعلانات الوظائف (للشركات والأفراد والجهات)
- بحث وتصفية الوظائف (مدينة، مهارات، خبرة، نوع الوظيفة...)
- إدارة الإعلانات (موافقة/رفض من الإدارة، إيقاف/تجديد)
- الإبلاغ عن إعلان (بلاغات إساءة/احتيال/مخالفة)

**القيود:**
- لا توجد مدفوعات داخل SRV-KWD
- لا يوجد نظام حجز مواعيد مدفوعة
- أي تعامل مالي مستقبلي يكون عبر خدمات أخرى (WLT/ARB)

### 🎯 **SRV-SND – Specialized Services & Programs (سند)**

**الوصف:** خدمة سند للبرامج والخدمات المتخصصة

**تشمل:**
- برامج ومبادرات (حملات، دعم مجتمعي، برامج تدريب، برامج خاصة للشركاء)
- خدمات متخصصة (دعاية، تصميم حملات، خدمات VIP)
- إدارة الحالات (Cases) لكل برنامج/مبادرة
- قنوات تواصل داخلية (دردشات/قنوات بين الفرق)

**القيود:**
- لا يوجد تحصيل أو مدفوعات داخل التطبيق
- المساعدة الفورية (Support على الطلب) تكون في Thwani (داخل DSH)

### 🔍 **SRV-MRF – Lost & Found (معروف)**

**الوصف:** خدمة مفقودات وموجودات

**الوظائف:**
- تسجيل بلاغات ("فُقد" / "وُجد") لأغراض شخصية
- ربط البلاغات (مطابقة الوصف/الموقع/التاريخ)
- إدارة الحالة (جديد → تحت المراجعة → تم التواصل → تم التسليم → مغلق)

**الخصوصية:**
- تواصل آمن بدون كشف مباشر لأرقام الهواتف
- التزام بسياسات إخفاء البيانات الحساسة

### 🩸 **SRV-ESF – Emergency Blood & Donation (إسعِفني)**

**الوصف:** خدمة إسعاف/تبرع بالدم (حالة العقود FINAL LOCKED)

**الوظائف:**
- استقبال طلبات التبرع بالدم (من مستشفيات موثوقة)
- إدارة المتبرعين المحتملين (فصيلة الدم، الموقع الجغرافي)
- إدارة الحالات (جديد → قيد التواصل → تم التبرع → مغلق)

**الخصوصية العالية:**
- إخفاء أرقام الهواتف دائماً في الواجهات
- تشفير الحقول الحساسة بـ AES-GCM
- صلاحيات وصول محددة (أدوار طبية/مخولة فقط)
- Idempotency-Key و Webhook HMAC (≤ 300s)

### 💼 **FIN – Finance & Accounting Operations**

**الوصف:** نظام مالي/محاسبي موحد فوق SRV-WLT وباقي الخدمات

**الوظائف:**
- Chart of Accounts (شجرة الحسابات)
- تقارير مالية (أرباح/خسائر، ميزانية، تدفق نقدي)
- تحليل الإيرادات والمصاريف (حسب الخدمة والشريك)
- تسويات مالية عليا (مع البنوك والشركاء الرئيسيين)
- تصدير تقارير مع حوكمة (Step-Up + Dual-Sign + Privacy-Export)

### 👥 **HR – Human Resources & Payroll**

**الوصف:** نظام HRMS للموارد البشرية والرواتب

**الوظائف:**
- ملفات الموظفين (بيانات، عقود، حالة وظيفية)
- الحضور والانصراف (توقيتات العمل، التأخر، الغياب)
- الرواتب (Payroll) - بناء كشوف الرواتب واحتساب البدلات/الخصومات
- المزايا والإجازات (أرصدة وأنواع الإجازات وسير الموافقات)
- تقارير الموارد البشرية (حضور، دوران موظفين، تكلفة العمالة)

**الحوكمة:**
- Step-Up للأعمال الحساسة
- Privacy-Export عند التصدير أو الربط مع أنظمة خارجية

### 🗂️ **SRV-ASSETS**

**الوصف:** إدارة الأصول/الملفات (Storage/CDN)

**الموقع:** نظام داخلي/بنية تحتية، ليس خدمة SRV-* مستقلة في الواجهات

**الاستخدام:** ترتبط بكل الخدمات حسب الحاجة

### 🎛️ **SRV-CONTROLPLANE**

**الوصف:** Control Plane - طبقة الحوكمة ولوحات الإدارة

**تشمل:**
- إدارة SSoT والقرارات
- إدارة Runtime Vars و Feature Flags
- إدارة المستخدمين والصلاحيات والحراس (Guards)

## التقنيات المستخدمة فعلياً

### 🛠️ **التقنيات المشتركة (للخدمات الأساسية):**

#### **Core Framework:**
- **NestJS v10.0.0** - Enterprise Node.js Framework
- **TypeScript v5.0.0** - Full Type Safety
- **Node.js v20** - Runtime Environment

#### **Database & ORM:**
- **MikroORM v6.0.0** - Type-Safe ORM
- **PostgreSQL** - Primary Database
- **MikroORM Migrations** - Database Schema Management

#### **Validation & Transformation:**
- **class-validator v0.14.0** - Input Validation
- **class-transformer v0.5.1** - Object Transformation

#### **Configuration & Security:**
- **@nestjs/config v3.0.0** - Configuration Management
- **@nestjs/throttler v5.0.0** - Rate Limiting
- **@nestjs/swagger v7.0.0** - API Documentation

#### **Additional Libraries:**
- **decimal.js v10.4.3** - Financial Calculations (في الخدمات المالية)
- **@nestjs/schedule v4.0.0** - Background Jobs (حسب الحاجة)

#### **Development Tools:**
- **Jest v29.5.0** - Testing Framework
- **ESLint** - Code Linting
- **ts-node v10.9.1** - TypeScript Execution
- **tsconfig-paths v4.2.1** - Path Mapping

## البنية المعمارية الفعلية

### 📁 **البنية الموحدة (للخدمات الناضجة):**

```
services/srv-{code}/
├── package.json              # Dependencies & Scripts
├── src/
│   ├── app.module.ts        # Main Application Module
│   ├── main.ts              # Application Bootstrap
│   ├── config/              # Configuration Files
│   │   ├── {code}.config.ts
│   │   └── index.ts
│   ├── core/                # Guards, Filters, Interceptors
│   │   └── guards/          # Route Guards
│   ├── domain/              # Business Logic Types
│   │   ├── {code}.types.ts
│   │   └── index.ts
│   ├── infrastructure/      # Infrastructure Layer
│   │   ├── entities/        # Database Entities
│   │   ├── repositories/    # Data Access Repositories
│   │   └── services/        # Infrastructure Services
│   ├── interfaces/          # Interface Layer
│   │   ├── controllers/     # HTTP Controllers
│   │   ├── dto/            # Data Transfer Objects
│   │   └── guards/         # Route Guards
│   ├── application/         # Application Layer
│   │   ├── services/       # Business Logic Services
│   │   └── jobs/           # Background Jobs
│   └── tests/               # Test Files
├── tsconfig.json            # TypeScript Configuration
└── README.md                # Service Documentation
```

### 🏗️ **البنية المختلفة (للخدمات الأساسية):**

```
services/srv-{code}/
├── package.json              # Basic package.json
└── src/
    ├── interfaces/          # Basic Controllers & DTOs
    ├── infrastructure/      # Basic Entities & Repositories
    └── domain/              # Basic Types
```

## تحليل Controllers

### 📋 **أنماط Controllers المختلفة:**

#### **Standard Controllers (معظم الخدمات):**
```typescript
@Controller('{service}/resource')
@UseGuards(RbacGuard, RateLimitGuard)
export class ResourceController {
  constructor(private readonly service: ResourceService) {}

  @Post()
  @UseGuards(IdempotencyGuard)
  @Roles('user', 'admin')
  async create(@Body() dto: CreateDto) {
    return this.service.create(dto);
  }
}
```

#### **API Controllers (خدمات معقدة مثل DSH):**
- Controllers منفصلة للـ API endpoints
- Controllers منفصلة للـ web interface
- Controllers متخصصة لكل نوع من العمليات

#### **Specialized Controllers:**
- **MonitoringController**: Health checks & metrics
- **WebhookController**: External integrations
- **AdminController**: Administrative operations

## تحليل Services

### 💼 **أنواع Services المختلفة:**

#### **Application Services (Business Logic):**
```typescript
@Injectable()
export class OrderService {
  constructor(
    private readonly orderRepository: OrderRepository,
    private readonly pricingService: PricingService,
    private readonly notificationService: NotificationService,
  ) {}

  async createOrder(dto: CreateOrderDto): Promise<Order> {
    // Business logic implementation
  }
}
```

#### **Infrastructure Services:**
- **CacheService**: Redis caching
- **MetricsService**: Performance monitoring
- **LoggerService**: Structured logging

#### **Shared Services (Cross-Service):**
- **WltService**: Wallet operations
- **PricingService**: Pricing calculations
- **CatalogService**: Product catalog
- **NotificationService**: Multi-channel notifications

## تحليل Database Entities

### 🗄️ **أنماط Entities المختلفة:**

#### **Standard Entities:**
```typescript
@Entity({ tableName: 'service.resource' })
export class ResourceEntity {
  @PrimaryKey({ type: 'uuid' })
  id: string = randomUUID();

  @Property({ type: 'varchar', length: 255 })
  name!: string;

  @Property({ type: 'jsonb', nullable: true })
  metadata?: Record<string, any>;

  @Property({ type: 'timestamptz' })
  created_at: Date = new Date();

  @Property({ type: 'timestamptz', nullable: true })
  updated_at?: Date;
}
```

#### **Financial Entities (مع decimal.js):**
```typescript
@Entity({ tableName: 'service.transactions' })
export class TransactionEntity {
  @Property({ type: 'decimal', precision: 19, scale: 4 })
  amount!: Decimal;

  @Property({ type: 'varchar', length: 3 })
  currency: string = 'YER';
}
```

#### **Complex Entities (مع JSONB):**
```typescript
@Property({ type: 'jsonb', nullable: true })
delivery_address?: {
  city?: string;
  district?: string;
  street?: string;
  coordinates?: { lat: number; lon: number };
};
```

## تحليل Repositories

### 🏪 **Repository Pattern Implementation:**

```typescript
@Injectable()
export class ResourceRepository {
  constructor(
    @InjectRepository(ResourceEntity)
    private readonly repository: EntityRepository<ResourceEntity>,
    @InjectEntityManager()
    private readonly em: EntityManager,
  ) {}

  async findByCriteria(criteria: FindCriteria): Promise<ResourceEntity[]> {
    return this.repository.find(criteria, {
      populate: ['relations'],
      orderBy: { created_at: 'DESC' },
    });
  }

  async createWithTransaction(resource: ResourceEntity): Promise<ResourceEntity> {
    return this.em.transactional(async (em) => {
      em.persist(resource);
      await em.flush();
      return resource;
    });
  }
}
```

### 🔍 **Repository Features:**
- **Type-Safe Queries** with MikroORM
- **Transaction Management**
- **Complex Query Building**
- **Relation Loading (Populate)**
- **Pagination Support**

## أنماط الاتصال

### 🌐 **Service Communication Patterns:**

#### **1. Internal Service Communication:**
```typescript
// Direct Service Injection
constructor(
  private readonly orderService: OrderService,
  private readonly paymentService: PaymentService,
) {}

// Method Calls
const payment = await this.paymentService.processPayment(order.total);
```

#### **2. Cross-Service Communication:**
```typescript
// Shared Services
constructor(
  private readonly wltService: WltService,      // Wallet operations
  private readonly pricingService: PricingService, // Pricing calculations
) {}

// Database Sharing (same PostgreSQL instance)
```

#### **3. External Service Communication:**
```typescript
// HTTP Clients (third-party APIs)
// Message Queues (asynchronous)
// WebSocket connections
// File storage systems
```

## الأمان والحماية

### 🛡️ **Security Layers:**

#### **1. Authentication:**
- JWT Token-based authentication
- Session management
- Multi-tenant support

#### **2. Authorization:**
- RBAC (Role-Based Access Control)
- Route-level guards
- Object-level permissions

#### **3. Business Logic Security:**
- Idempotency guards (prevent duplicates)
- Financial guards (wallet ledger invariants)
- Rate limiting guards
- Input validation guards

#### **4. Infrastructure Security:**
- Database connection security
- Environment variable encryption
- Audit logging
- Privacy middleware

## الأداء والمراقبة

### 📈 **Performance Features:**

#### **Application Level:**
- Performance monitoring decorators
- Caching layers (Redis)
- Request/response logging
- Error tracking

#### **Infrastructure Level:**
- Database query optimization
- Connection pooling
- Background job processing
- Health checks

#### **Monitoring:**
- Metrics collection
- Alerting system
- Performance dashboards
- SLA monitoring

## تقييم الخدمات

### 📊 **تقييم النضج والتعقيد:**

#### **الخدمات الأساسية عالية التعقيد:**
- **SRV-DSH**: أكثر الخدمات تعقيداً (توصيل، تسوق، Thwani، موصلات خارجية)
- **SRV-WLT**: معقدة مالياً (Wallet + Ledger + Double Entry)
- **SRV-KNZ**: معقدة تجارياً (Marketplace + Sensitive Categories)
- **SRV-ARB**: معقدة (Escrow + Bookings + Arbitration)

#### **الخدمات الأساسية متوسطة التعقيد:**
- **SRV-AMN**: معقدة في إدارة الرحلات والأمان
- **SRV-SND**: معقدة في إدارة البرامج والحالات
- **SRV-ESF**: معقدة في الخصوصية والأمان (FINAL LOCKED)

#### **الخدمات المتخصصة:**
- **SRV-KWD**: بسيطة نسبياً (Jobs Board فقط)
- **SRV-MRF**: بسيطة نسبياً (Lost & Found)

#### **الأنظمة الأفقية:**
- **FIN**: معقد جداً (Chart of Accounts + Financial Reporting)
- **HR**: معقد (HRMS + Payroll + Attendance)

#### **الكيانات الداعمة:**
- **SRV-ASSETS**: بنية تحتية (Storage/CDN)
- **SRV-CONTROLPLANE**: طبقة حوكمة (SSoT + Runtime Vars + Guards)

## الخلاصة

### ✅ **نقاط القوة:**

1. **تصميم دقيق للخدمات**: كل خدمة مصممة لمجال عمل محدد واضح (DSH للتوصيل، WLT للمالية، KNZ للسوق، إلخ)
2. **حوكمة محترفة**: SSoT، Runtime Vars، Guards، Step-Up، Privacy-Export، Idempotency-Key، Webhook HMAC (≤300s)
3. **أمان شامل**: RBAC، AES-GCM encryption، Financial Guards، Wallet Ledger invariants
4. **معمارية متسقة**: جميع الخدمات الأساسية تتبع نفس البنية التقنية (NestJS + MikroORM)
5. **Type Safety**: Full TypeScript مع MikroORM type-safe queries
6. **فصل واضح للمسؤوليات**: DSH ≠ AMN، WLT = Ledger، KNZ للإعلانات فقط

### ⚠️ **التحديات:**

1. **تعقيد الخدمات**: DSH معقد جداً (توصيل + تسوق + Thwani + External Connectors)
2. **الاعتماد المتبادل**: بعض الخدمات ترتبط ببعضها (DSH مع WLT/ARB، KNZ مع DSH للتوصيل)
3. **الأنظمة الأفقية**: FIN و HR تحتاج تكامل أعمق مع الخدمات الأساسية

### 📊 **التقييم العام:**
**المجموع:** 95/100

| المعيار | التقييم | السبب |
|----------|----------|--------|
| **التصميم الوظيفي** | 100/100 | كل خدمة لمجال محدد بدقة |
| **الحوكمة** | 100/100 | SSoT، Guards، Security كاملة |
| **المعمارية التقنية** | 90/100 | NestJS + MikroORM + TypeScript |
| **الأمان** | 100/100 | RBAC، Idempotency، Encryption |
| **التناسق** | 90/100 | معظم الخدمات تتبع نفس النمط |
| **الاختبار** | 85/100 | Jest متوفر، coverage يختلف |

✅ **الحالة**: مكتملة بنجاح - تصميم دقيق واحترافي مع حوكمة قوية
