# WEBAPP

> This documentation was automatically migrated from dashboards/ folder
> Source: dashboards/HUB_WEBAPP_README.md
> Migration Date: 2025-12-02

---

# BThwani Platform - Web Application Dashboard
## لوحة تحكم تطبيق الويب - منصة بثواني

### نظرة عامة
تطبيق الويب هو الواجهة الرقمية الرئيسية لمنصة بثواني، يوفر تجربة شاملة للمستخدمين عبر الإنترنت للوصول إلى جميع خدمات المنصة. يدعم التطبيق جميع الخدمات الأساسية (DSH, AMN, KNZ, KWD, MRF, ESF, SND, WLT) مع واجهة سهلة الاستخدام ومتجاوبة.

### الميزات الأساسية

#### 🏠 لوحة التحكم الرئيسية
- **اللوحة الشخصية**: عرض مخصص للمستخدم مع الإجراءات السريعة
- **الخدمات النشطة**: عرض الخدمات المتاحة حسب الموقع والوقت
- **الطلبات الأخيرة**: تاريخ الطلبات السريع
- **العروض النشطة**: عرض العروض والخصومات المتاحة

#### 🔐 نظام المصادقة والأمان
- **تسجيل الدخول الآمن**: دعم رقم الهاتف مع OTP
- **إدارة الجلسات**: دعم الجلسات المتعددة والأجهزة
- **استعادة كلمة المرور**: عملية آمنة لاستعادة الحساب
- **التحقق الثنائي**: دعم 2FA للحسابات عالية الأمان

#### 👤 إدارة الملف الشخصي
- **البيانات الأساسية**: الاسم، رقم الهاتف، البريد الإلكتروني
- **الإعدادات**: تفضيلات اللغة والإشعارات
- **الأمان**: تغيير كلمة المرور وإعدادات الأمان
- **الخصوصية**: إدارة البيانات الشخصية

#### 🍕 خدمة التوصيل الشاملة (DSH)
- **استكشاف المتاجر**: بحث وتصفية المتاجر حسب الموقع والنوع
- **عرض المنتجات**: تفاصيل شاملة للمنتجات مع الصور والتقييمات
- **إدارة السلة**: إضافة وتعديل وحذف العناصر
- **عملية الدفع**: تدفق دفع آمن مع خيارات متعددة
- **تتبع الطلب**: تتبع فوري للطلبات مع تحديثات مباشرة
- **الدردشة المباشرة**: تواصل مع المتجر والسائق
- **التقييم والتعليق**: تقييم الخدمة بعد التسليم

#### 🚖 خدمة الأمانة الآمنة (AMN)
- **طلب رحلة**: واجهة بسيطة لطلب سيارة أمانة
- **تتبع السائق**: تحديثات فورية لموقع السائق
- **معلومات السائق**: تقييمات ومعلومات الاتصال
- **إدارة الرحلة**: تعديل الوجهة وإلغاء الرحلة
- **الدفع الآمن**: خيارات دفع متعددة
- **التاريخ**: سجل شامل للرحلات

#### 🛒 خدمة السوق التجارية (KNZ)
- **استكشاف المنتجات**: تصفح شامل للمنتجات
- **البحث المتقدم**: فلاتر وترتيب متقدم
- **المفضلة**: حفظ المنتجات المفضلة
- **السلة**: إدارة شاملة للسلة
- **الدفع**: عملية دفع آمنة
- **تتبع الطلب**: تحديثات فورية

#### 💼 خدمة الوظائف (KWD)
- **البحث عن وظائف**: بحث متقدم بالكلمات المفتاحية
- **تصفية النتائج**: حسب الموقع والراتب والخبرة
- **حفظ الوظائف**: حفظ الوظائف المفضلة
- **التقديم**: عملية تقديم سهلة
- **تتبع الطلبات**: متابعة حالة الطلبات

#### 🔍 خدمة الضياع والعثور (MRF)
- **الإبلاغ عن فقدان**: نموذج شامل للإبلاغ
- **البحث**: أدوات بحث متقدمة
- **التواصل**: ربط المالكين بالمفقودات
- **التحقق**: نظام تحقق للأصالة

#### 🩸 خدمة التبرع بالدم (ESF)
- **جدولة التبرع**: حجز مواعيد التبرع
- **تتبع الحملات**: المشاركة في حملات التبرع
- **التواصل**: ربط المتبرعين بالمحتاجين
- **التاريخ**: سجل التبرعات

#### 🤝 خدمة المساعدة الاجتماعية (SND)
- **طلب المساعدة**: واجهة سهلة لطلب المساعدة
- **التطوع**: فرص التطوع في المجتمع
- **التبرع**: نظام تبرع آمن
- **التتبع**: متابعة تأثير المساعدات

#### 💰 نظام المحفظة (WLT)
- **الرصيد**: عرض الرصيد المتاح والمعلق
- **الشحن**: شحن المحفظة بطرق متعددة
- **السحب**: سحب الأموال بأمان
- **التاريخ**: سجل شامل للمعاملات
- **طرق الدفع**: إدارة طرق الدفع المحفوظة

### المتغيرات التشغيلية

#### متغيرات عامة
- `WEBAPP_API_BASE_URL`: رابط API الأساسي
- `WEBAPP_ENVIRONMENT`: بيئة التطبيق (development/staging/production)
- `WEBAPP_VERSION`: إصدار التطبيق الحالي
- `WEBAPP_DEFAULT_LANGUAGE`: اللغة الافتراضية (ar/en)
- `WEBAPP_SUPPORTED_LANGUAGES`: اللغات المدعومة
- `WEBAPP_TIMEZONE`: المنطقة الزمنية الافتراضية

#### متغيرات المصادقة
- `WEBAPP_AUTH_SESSION_TIMEOUT`: مهلة انتهاء الجلسة
- `WEBAPP_AUTH_OTP_TIMEOUT`: مهلة صلاحية OTP
- `WEBAPP_AUTH_MAX_LOGIN_ATTEMPTS`: الحد الأقصى لمحاولات الدخول
- `WEBAPP_AUTH_PASSWORD_MIN_LENGTH`: الحد الأدنى لطول كلمة المرور

#### متغيرات خدمة التوصيل
- `WEBAPP_DSH_MAX_CART_ITEMS`: الحد الأقصى لعناصر السلة
- `WEBAPP_DSH_DELIVERY_RADIUS_KM`: نطاق التوصيل بالكيلومتر
- `WEBAPP_DSH_MINIMUM_ORDER_AMOUNT`: الحد الأدنى للطلب
- `WEBAPP_DSH_DELIVERY_FEE`: رسوم التوصيل الأساسية
- `WEBAPP_DSH_PREPARATION_TIME_MIN`: وقت التحضير الافتراضي

#### متغيرات خدمة الأمانة
- `WEBAPP_AMN_BASE_FARE`: الأجرة الأساسية
- `WEBAPP_AMN_PER_KM_RATE`: السعر لكل كيلومتر
- `WEBAPP_AMN_PER_MINUTE_RATE`: السعر لكل دقيقة
- `WEBAPP_AMN_MINIMUM_FARE`: الحد الأدنى للأجرة
- `WEBAPP_AMN_CANCELLATION_FEE`: رسوم الإلغاء

#### متغيرات المحفظة
- `WEBAPP_WLT_MIN_TOPUP_AMOUNT`: الحد الأدنى للشحن
- `WEBAPP_WLT_MAX_TOPUP_AMOUNT`: الحد الأقصى للشحن
- `WEBAPP_WLT_MIN_WITHDRAWAL_AMOUNT`: الحد الأدنى للسحب
- `WEBAPP_WLT_WITHDRAWAL_FEE`: رسوم السحب
- `WEBAPP_WLT_DAILY_WITHDRAWAL_LIMIT`: الحد اليومي للسحب

#### متغيرات الأداء
- `WEBAPP_CACHE_TTL_SECONDS`: مهلة التخزين المؤقت
- `WEBAPP_PAGINATION_DEFAULT_LIMIT`: الحد الافتراضي للصفحات
- `WEBAPP_MAX_FILE_UPLOAD_SIZE_MB`: الحد الأقصى لحجم الملفات
- `WEBAPP_REQUEST_TIMEOUT_SECONDS`: مهلة طلبات API

#### متغيرات الخرائط والموقع
- `WEBAPP_MAP_API_KEY`: مفتاح API الخرائط
- `WEBAPP_MAP_DEFAULT_ZOOM`: التكبير الافتراضي للخرائط
- `WEBAPP_LOCATION_ACCURACY_METERS`: دقة تحديد الموقع
- `WEBAPP_LOCATION_UPDATE_INTERVAL_MS`: فترة تحديث الموقع

### تدفق الشاشات

#### تدفق المصادقة
1. **شاشة البداية**: عرض الخدمات والدخول السريع
2. **تسجيل الدخول**: إدخال رقم الهاتف
3. **التحقق من OTP**: إدخال رمز التحقق
4. **إكمال الملف**: إضافة البيانات الأساسية (اختياري)

#### تدفق خدمة التوصيل
1. **الصفحة الرئيسية**: عرض المتاجر المميزة والفئات
2. **قائمة المتاجر**: تصفح وبحث المتاجر
3. **صفحة المتجر**: عرض منتجات المتجر
4. **تفاصيل المنتج**: معلومات شاملة عن المنتج
5. **السلة**: مراجعة وتعديل الطلب
6. **تأكيد الطلب**: اختيار العنوان والدفع
7. **تتبع الطلب**: متابعة حالة الطلب
8. **تقييم الخدمة**: تقييم بعد التسليم

#### تدفق خدمة الأمانة
1. **طلب رحلة**: إدخال نقطة البداية والنهاية
2. **اختيار نوع السيارة**: عرض الخيارات المتاحة
3. **تأكيد الطلب**: مراجعة التفاصيل والدفع
4. **انتظار السائق**: عرض حالة البحث عن سائق
5. **رحلة نشطة**: تتبع السائق والرحلة
6. **إنهاء الرحلة**: الدفع والتقييم

#### تدفق المحفظة
1. **لوحة المحفظة**: عرض الرصيد والمعاملات الأخيرة
2. **الشحن**: اختيار المبلغ وطريقة الدفع
3. **السحب**: طلب سحب الأموال
4. **تاريخ المعاملات**: عرض جميع المعاملات
5. **إدارة طرق الدفع**: إضافة وتعديل طرق الدفع

### عمليات API

#### المصادقة والمستخدمين
- `webappAuthLogin`: تسجيل الدخول
- `webappAuthVerifyOtp`: التحقق من OTP
- `webappAuthRegister`: التسجيل الجديد
- `webappAuthForgotPassword`: نسيان كلمة المرور
- `webappAuthResetPassword`: إعادة تعيين كلمة المرور
- `webappProfileView`: عرض الملف الشخصي
- `webappProfileEdit`: تعديل الملف الشخصي
- `webappProfileSettings`: إعدادات المستخدم

#### خدمة التوصيل (DSH)
- `webappDshHome`: الصفحة الرئيسية لخدمة التوصيل
- `webappDshStoresList`: قائمة المتاجر
- `webappDshStoreSearch`: البحث في المتاجر
- `webappDshCategories`: الفئات المتاحة
- `webappDshProductsList`: قائمة المنتجات
- `webappDshCartView`: عرض السلة
- `webappDshCartAddItem`: إضافة عنصر للسلة
- `webappDshCartUpdateItem`: تحديث عنصر في السلة
- `webappDshCartRemoveItem`: حذف عنصر من السلة
- `webappDshCheckout`: تأكيد الطلب
- `webappDshOrdersList`: قائمة الطلبات
- `webappDshOrderDetails`: تفاصيل الطلب
- `webappDshOrderTracking`: تتبع الطلب
- `webappDshOrderStatus`: حالة الطلب
- `webappDshOrderTimeline`: جدول زمني للطلب
- `webappDshOrderEta`: الوقت المقدر للوصول
- `webappDshOrderChat`: الدردشة للطلب
- `webappDshOrderCancel`: إلغاء الطلب
- `webappDshOrderFeedback`: تقييم الطلب

#### خدمة الأمانة (AMN)
- `webappAmnHome`: الصفحة الرئيسية للأمانة
- `webappAmnRequestRide`: طلب رحلة
- `webappAmnRideOptions`: خيارات الرحلة
- `webappAmnRideStatus`: حالة الرحلة
- `webappAmnRideTracking`: تتبع الرحلة
- `webappAmnRideCancel`: إلغاء الرحلة
- `webappAmnRideHistory`: تاريخ الرحلات
- `webappAmnDriverInfo`: معلومات السائق
- `webappAmnRideFeedback`: تقييم الرحلة

#### خدمة السوق (KNZ)
- `webappKnzHome`: الصفحة الرئيسية للسوق
- `webappKnzProducts`: قائمة المنتجات
- `webappKnzProductDetails`: تفاصيل المنتج
- `webappKnzCategories`: الفئات
- `webappKnzSearch`: البحث في المنتجات
- `webappKnzFavorites`: المفضلة
- `webappKnzCart`: السلة
- `webappKnzCheckout`: الدفع
- `webappKnzOrders`: الطلبات

#### خدمة الوظائف (KWD)
- `webappKwdHome`: الصفحة الرئيسية للوظائف
- `webappKwdJobsList`: قائمة الوظائف
- `webappKwdJobDetails`: تفاصيل الوظيفة
- `webappKwdJobSearch`: البحث عن وظائف
- `webappKwdJobApply`: التقديم على وظيفة
- `webappKwdApplications`: طلباتي
- `webappKwdSavedJobs`: الوظائف المحفوظة

#### خدمة الضياع والعثور (MRF)
- `webappMrfHome`: الصفحة الرئيسية
- `webappMrfReportLost`: الإبلاغ عن فقدان
- `webappMrfReportFound`: الإبلاغ عن عثور
- `webappMrfSearch`: البحث
- `webappMrfItemDetails`: تفاصيل العنصر
- `webappMrfMatches`: المطابقات المحتملة

#### خدمة التبرع بالدم (ESF)
- `webappEsfHome`: الصفحة الرئيسية
- `webappEsfScheduleDonation`: جدولة التبرع
- `webappEsfDonationHistory`: تاريخ التبرعات
- `webappEsfCampaigns`: الحملات
- `webappEsfBloodRequests`: طلبات الدم
- `webappEsfEligibilityCheck`: فحص الأهلية

#### خدمة المساعدة الاجتماعية (SND)
- `webappSndHome`: الصفحة الرئيسية
- `webappSndRequestHelp`: طلب مساعدة
- `webappSndVolunteer`: التطوع
- `webappSndDonate`: التبرع
- `webappSndHelpHistory`: تاريخ المساعدات

#### نظام المحفظة (WLT)
- `webappWltWalletHome`: لوحة المحفظة
- `webappWltWalletBalance`: الرصيد
- `webappWltWalletTransactions`: المعاملات
- `webappWltTransactionDetails`: تفاصيل المعاملة
- `webappWltPaymentMethods`: طرق الدفع
- `webappWltPaymentMethodAdd`: إضافة طريقة دفع
- `webappWltPaymentIntent`: إنشاء نية دفع
- `webappWltPaymentConfirm`: تأكيد الدفع
- `webappWltWalletTopup`: شحن المحفظة
- `webappWltWalletWithdraw`: سحب من المحفظة

### الهندسة المعمارية

#### الطبقات التقنية
- **Frontend**: Next.js 14 مع App Router
- **UI Framework**: React 18 مع TypeScript
- **Styling**: Tailwind CSS مع shadcn/ui
- **State Management**: Zustand للحالة العامة
- **Data Fetching**: TanStack Query للبيانات
- **Routing**: Next.js App Router
- **Internationalization**: next-i18next
- **Forms**: React Hook Form مع Zod

#### هيكل المشروع
```
web/webapp/
├── app/                    # App Router
│   ├── [locale]/          # Localized routes
│   ├── (auth)/            # Authentication routes
│   ├── (dashboard)/       # Protected dashboard routes
│   └── api/               # API routes
├── components/            # Reusable components
│   ├── ui/               # Base UI components
│   ├── forms/            # Form components
│   ├── layout/           # Layout components
│   └── services/         # Service-specific components
├── hooks/                # Custom React hooks
├── lib/                  # Utility libraries
├── stores/               # State management
├── types/                # TypeScript types
└── utils/                # Helper functions
```

#### أنماط التصميم
- **Component Composition**: استخدام composition over inheritance
- **Atomic Design**: تصميم المكونات على مستويات مختلفة
- **Custom Hooks**: استخراج المنطق المعقد إلى hooks مخصصة
- **Compound Components**: مكونات مركبة للوظائف المعقدة

### التطوير والنشر

#### متطلبات البيئة
- Node.js 18+
- npm أو yarn أو pnpm
- Git لإدارة النسخ

#### إعداد المشروع
```bash
# تثبيت التبعيات
pnpm install

# تشغيل الخادم المحلي
pnpm dev

# بناء للإنتاج
pnpm build

# تشغيل الاختبارات
pnpm test
```

#### متغيرات البيئة
```env
NEXT_PUBLIC_API_BASE_URL=https://api.bthwani.com
NEXT_PUBLIC_ENVIRONMENT=production
NEXT_PUBLIC_VERSION=1.0.0
NEXT_PUBLIC_DEFAULT_LANGUAGE=ar
NEXTAUTH_SECRET=your-secret-here
NEXTAUTH_URL=https://app.bthwani.com
```

#### عملية النشر
1. **التطوير**: فرع feature/* للميزات الجديدة
2. **المراجعة**: إنشاء Pull Request للمراجعة
3. **الاختبار**: CI/CD يقوم بتشغيل الاختبارات
4. **الدمج**: دمج إلى main بعد الموافقة
5. **النشر**: النشر التلقائي إلى staging ثم production

### الحماية والأمان

#### حماية API
- **JWT Authentication**: مصادقة آمنة للمستخدمين
- **Rate Limiting**: تحديد عدد الطلبات لكل مستخدم
- **Input Validation**: التحقق من صحة المدخلات
- **CORS Policy**: سياسة CORS محكمة
- **HTTPS Only**: تشفير جميع الاتصالات

#### حماية البيانات
- **Data Encryption**: تشفير البيانات الحساسة
- **PCI Compliance**: الامتثال لمعايير PCI DSS
- **GDPR Compliance**: الامتثال لقوانين حماية البيانات
- **Audit Logging**: تسجيل جميع العمليات الأمنية

#### حماية المستخدم
- **Secure Authentication**: عملية مصادقة متعددة العوامل
- **Session Management**: إدارة آمنة للجلسات
- **Password Policies**: سياسات كلمات مرور قوية
- **Account Recovery**: عملية آمنة لاستعادة الحساب

### الأداء والقياس

#### مقاييس الأداء
- **Core Web Vitals**: LCP, FID, CLS
- **Page Load Time**: وقت تحميل الصفحات
- **API Response Time**: وقت استجابة API
- **Error Rate**: معدل الأخطاء
- **User Engagement**: تفاعل المستخدمين

#### التحسينات
- **Code Splitting**: تقسيم الكود لتحميل أسرع
- **Image Optimization**: تحسين الصور تلقائياً
- **Caching Strategy**: استراتيجية تخزين مؤقت ذكية
- **Lazy Loading**: تحميل المكونات عند الحاجة
- **Service Worker**: دعم العمل دون اتصال

### الاختبار والجودة

#### أنواع الاختبارات
- **Unit Tests**: اختبار الوحدات الفردية
- **Integration Tests**: اختبار التكامل بين المكونات
- **E2E Tests**: اختبار شامل للمستخدم
- **Performance Tests**: اختبار الأداء
- **Accessibility Tests**: اختبار إمكانية الوصول

#### أدوات الاختبار
- **Jest**: إطار عمل الاختبارات
- **React Testing Library**: اختبار مكونات React
- **Playwright**: اختبارات E2E
- **Lighthouse**: قياس الأداء
- **Storybook**: توثيق المكونات

### الامتثال والمتطلبات

#### معايير الامتثال
- **WCAG 2.1 AA**: إمكانية الوصول للجميع
- **ISO 27001**: أمن المعلومات
- **PCI DSS**: أمان بيانات البطاقات
- **GDPR**: حماية البيانات الأوروبية
- **Local Regulations**: الامتثال للقوانين المحلية

#### الخصوصية والأمان
- **Data Minimization**: جمع البيانات الأساسية فقط
- **User Consent**: موافقة المستخدم على جمع البيانات
- **Data Retention**: سياسات حفظ البيانات
- **Right to be Forgotten**: حق حذف البيانات
- **Data Portability**: نقل البيانات بين المنصات

### الدعم والصيانة

#### دعم المستخدمين
- **24/7 Support**: دعم على مدار 24 ساعة
- **Multi-channel**: دعم عبر الهاتف، الدردشة، البريد
- **Self-service**: قاعدة معرفة شاملة
- **Feedback System**: نظام تقييم الخدمة

#### الصيانة التقنية
- **Monitoring**: مراقبة الأداء والأخطاء
- **Logging**: تسجيل شامل للأحداث
- **Backup**: نسخ احتياطي منتظم
- **Updates**: تحديثات أمنية منتظمة
- **Scaling**: قابلية التوسع حسب الحاجة

### الخطط المستقبلية

#### الميزات القادمة
- **Progressive Web App**: تطبيق ويب تقدمي
- **Offline Mode**: دعم العمل دون اتصال
- **AI Recommendations**: توصيات ذكية
- **Voice Commands**: أوامر صوتية
- **Biometric Auth**: مصادقة بيومترية

#### التحسينات التقنية
- **Micro Frontends**: بنية مجهرية للواجهات
- **Edge Computing**: معالجة على الحافة
- **AI/ML Integration**: تكامل الذكاء الاصطناعي
- **Blockchain**: تقنيات البلوكشين للأمان
- **IoT Integration**: تكامل أجهزة إنترنت الأشياء

---

*هذا التوثيق شامل ومفصل لتطبيق الويب في منصة بثواني. يغطي جميع جوانب التطبيق من الميزات والعمليات إلى الهندسة المعمارية والأمان.*
