# نظام مستويات الكباتن في DSH - ذهبي/فضي

## نظرة عامة

نظام Gamification متقدم للكباتن يعتمد على مقاييس الأداء الحقيقية لتصنيف الكباتن إلى مستويين: **فضي** (أساسي) و **ذهبي** (مميز). النظام يشجع على التحسين المستمر ويوفر مزايا تشغيلية دون أي تأثير مالي على Wallet=Ledger.

## 🎯 الأهداف الاستراتيجية

1. **رفع جودة الخدمة**: تحفيز الكباتن للالتزام بالمعايير العالية
2. **تقليل التأخيرات**: مكافأة الكباتن الذين يسلمون في الوقت المحدد
3. **تحسين تجربة العملاء**: ربط أداء الكابتن بتقييمات العملاء
4. **توزيع عادل للطلبات**: أولوية للأداء الأفضل

## 🏆 المستويات

### المستوى الفضي (Silver) - الأساسي
- **المستوى الافتراضي** لجميع الكباتن الجدد
- **لا متطلبات محددة** للحفاظ عليه
- **مزايا أساسية** عادية

### المستوى الذهبي (Gold) - المميز
- **مستوى متقدم** للكباتن ذوي الأداء المتميز
- **متطلبات صارمة** للترقية والحفاظ
- **مزايا إضافية** تشغيلية

## 📊 معايير التقييم

### متطلبات الترقية إلى ذهبي
```typescript
interface GoldTierRequirements {
  completedOrders30d: number;      // ≥ 120 طلب مكتمل
  averageRating: number;          // ≥ 4.7 نجمة
  acceptanceRate: number;         // ≥ 85%
  onTimeDeliveryRate: number;     // ≥ 90%
  maxViolations: number;          // ≤ 2 مخالفة
}
```

### أسباب الخفض إلى فضي
- انخفاض عدد الطلبات (< 100 في 30 يوم)
- انخفاض متوسط التقييم (< 4.5)
- زيادة المخالفات (> 3 في 30 يوم)
- رفض الطلبات بكثرة (< 80% معدل قبول)
- تأخيرات متكررة (< 85% تسليم في الوقت)

## ⚙️ آلية العمل التقنية

### التقييم اليومي التلقائي
```typescript
// يعمل كل يوم في الساعة 2 صباحاً
@Cron('0 2 * * *')
async evaluateCaptainTiers() {
  // 1. تقييم المؤهلين للترقية
  const eligible = await this.getEligibleForGoldUpgrade();

  // 2. ترقية المستحقين
  for (const captain of eligible) {
    await this.upgradeToGold(captain.id);
  }

  // 3. خفض من لا يستحق
  const shouldDowngrade = await this.getShouldDowngradeToSilver();
  for (const captain of shouldDowngrade) {
    await this.downgradeToSilver(captain.id);
  }
}
```

### حساب المقاييس
```typescript
async updateCaptainPerformanceMetrics(captainId: string) {
  const ratingStats = await this.getCaptainRatingStats(captainId, 30);

  const metrics = {
    currentRating: ratingStats.recentAverageRating,
    completedOrders30d: await this.calculateCompletedOrders30d(captainId),
    acceptanceRate30d: await this.calculateAcceptanceRate(captainId),
    onTimeDeliveryRate30d: await this.calculateOnTimeDeliveryRate(captainId),
    violationsCount30d: await this.calculateViolationsCount(captainId),
  };

  await this.updateTier(captainId, metrics);
}
```

## 🎖️ مزايا المستوى الذهبي

### 1. أولوية أعلى في توزيع الطلبات
```typescript
// في Dispatch Engine
const priority = captain.tier === 'gold' ? 1 : 2;
```

### 2. زيادة سقف الطلبات المتزامنة
```typescript
const maxConcurrentOrders = captain.tier === 'gold' ? 2 : 1;
```

### 3. أولوية في خدمة العملاء
- طلبات الدعم من الكباتن الذهبي تظهر بعلامة مميزة
- وقت استجابة أسرع

### 4. شارات وشارات مرئية
- شارة ذهبية بجانب اسم الكابتن في التطبيق
- إشعارات خاصة للإنجازات

### 5. إحصائيات أداء موسعة
```json
{
  "weeklyBreakdown": true,
  "performanceTrends": true,
  "comparisonWithPeers": true,
  "detailedAnalytics": true
}
```

## 📱 واجهات التطبيق

### شاشة الملف الشخصي
```json
{
  "captainId": "uuid",
  "tier": "ذهبي",
  "isGold": true,
  "currentRating": 4.8,
  "ratingStars": "⭐⭐⭐⭐⭐",
  "completedOrders30d": 145,
  "acceptanceRate": 92,
  "onTimeDeliveryRate": 96,
  "tierUpdatedAt": "2024-12-01T00:00:00Z",
  "daysSinceLastTierChange": 15
}
```

### شاشة الأداء التفصيلية
```json
{
  "currentPeriod": {
    "completedOrders": 145,
    "averageRating": 4.8,
    "acceptanceRate": 92,
    "onTimeDeliveryRate": 96,
    "violationsCount": 1
  },
  "ratingStats": {
    "totalRatings": 89,
    "averageRating": 4.6,
    "ratingDistribution": {"5": 45, "4": 32, "3": 8, "2": 3, "1": 1},
    "lowRatingsCount": 4,
    "highRatingsCount": 77
  },
  "trends": {
    "currentPeriod": {"avg": 4.8, "count": 45},
    "previousPeriod": {"avg": 4.6, "count": 44},
    "trend": "improving",
    "changePercentage": 4.3
  }
}
```

### شاشة مسار الترقية
```json
{
  "currentTier": "فضي",
  "upgradeProgress": {
    "completed": 3,
    "total": 5,
    "percentage": 60
  },
  "requirements": {
    "completedOrders30d": {"current": 95, "required": 120, "status": "pending"},
    "averageRating": {"current": 4.8, "required": 4.7, "status": "completed"},
    "acceptanceRate": {"current": 0.90, "required": 0.85, "status": "completed"},
    "onTimeDeliveryRate": {"current": 0.95, "required": 0.90, "status": "completed"},
    "violationsCount": {"current": 1, "required": 2, "status": "completed"}
  },
  "estimatedDaysToGold": 8
}
```

## ⭐ نظام التقييمات

### آلية التقييم
```typescript
interface RatingDetails {
  timeliness?: number;      // الالتزام بالوقت
  professionalism?: number; // الاحترافية
  communication?: number;   // التواصل
  package_condition?: number; // حالة الطرد
}
```

### الحساب المرجح
```typescript
// وزن: آخر أسبوع 40%, آخر شهر 35%, ما قبل شهر 25%
const weightedRating =
  (weekAvg * 0.4) +
  (monthAvg * 0.35) +
  (olderAvg * 0.25);
```

### التصرف في التقييمات السلبية
```typescript
if (rating <= 2) {
  // إنشاء تنبيه داخلي
  await createInternalAlert({
    captainId,
    type: 'negative_rating',
    severity: 'high',
    message: 'تقييم سلبي يتطلب متابعة',
    requiresAction: true
  });

  // إرسال إشعار للكابتن
  await sendCaptainNotification({
    title: 'تقييم منخفض',
    message: 'حصلت على تقييم منخفض، جرّب تتواصل مع العميل بلطف في الطلبات القادمة'
  });
}
```

## 📊 إحصائيات النظام

### مؤشرات الأداء الرئيسية
```json
{
  "totalCaptains": 1250,
  "goldCaptains": 387,
  "silverCaptains": 863,
  "averageRating": 4.3,
  "topPerformers": 45,
  "goldCaptainPercentage": 31,
  "tierUpgradeRate": 0.15,    // نسبة الترقيات شهرياً
  "tierDowngradeRate": 0.08    // نسبة الخفض شهرياً
}
```

### توزيع التقييمات
```json
{
  "ratingDistribution": {
    "5": 2341,
    "4": 1892,
    "3": 456,
    "2": 123,
    "1": 34
  },
  "negativeRatingsPercentage": 6.2,
  "positiveRatingsPercentage": 85.4
}
```

## 🔧 التكامل مع الأنظمة الأخرى

### ربط مع DSH Orders
```typescript
// في DSH Orders Service
async completeOrder(orderId: string, captainId: string) {
  // إكمال الطلب
  await this.updateOrderStatus(orderId, 'completed');

  // تحديث إحصائيات الكابتن
  await this.captainTiersService.updateCaptainPerformanceMetrics(captainId);

  // منح نقاط gamification
  await this.captainGamificationService.addPoints(captainId, 1, 'order_completed');
}
```

### ربط مع Dispatch Engine
```typescript
// في Dispatch Service
async assignOrderToCaptain(orderId: string): Promise<string> {
  const eligibleCaptains = await this.getEligibleCaptains(orderId);

  // ترتيب حسب المستوى والأداء
  const sortedCaptains = eligibleCaptains.sort((a, b) => {
    if (a.tier !== b.tier) {
      return a.tier === 'gold' ? -1 : 1;
    }
    return b.currentRating - a.currentRating;
  });

  return sortedCaptains[0].id;
}
```

## 🎮 نظام Gamification (إضافي مقترح)

### النقاط والمستويات
```typescript
enum GamificationActions {
  ORDER_COMPLETED = 1,
  HIGH_RATING = 2,        // 4-5 stars
  PERFECT_DELIVERY = 5,   // on-time + high rating
  MONTHLY_CHAMPION = 10,
}
```

### الإنجازات
```json
{
  "achievements": [
    {
      "type": "perfect_delivery",
      "badge": "gold",
      "earnedAt": "2024-12-01",
      "description": "تسليم مثالي",
      "points": 5
    }
  ]
}
```

## 📈 خطة التطوير المرحلي

### المرحلة 1: الإطلاق الأساسي ✅
- نظام المستويات الأساسي
- معايير التقييم الرئيسية
- المزايا الأساسية

### المرحلة 2: التحسينات المتقدمة 🔄
- نظام Gamification كامل
- تحليلات أداء متقدمة
- تنبيهات ذكية

### المرحلة 3: الذكاء الاصطناعي 📊
- توقعات الأداء
- توصيات تحسين مخصصة
- نظام مكافآت تلقائي

## 🔒 اعتبارات الأمان والحماية

### حماية البيانات
- التقييمات محمية من التلاعب
- مراجعة يدوية للتقييمات السلبية
- سجلات مراجعة شاملة

### عدالة النظام
- معايير واضحة ومنشورة
- إمكانية استئناف القرارات
- شفافية في التقييم

## 🎯 النتائج المتوقعة

### للكباتن
- **زيادة الدخل**: من خلال المزايا التشغيلية
- **تحسين المهارات**: من خلال التقييمات والملاحظات
- **شعور بالإنجاز**: من خلال المستويات والشارات

### للعملاء
- **خدمة أفضل**: من الكباتن ذوي الأداء العالي
- **تسليم أسرع**: من خلال الأولويات
- **موثوقية أعلى**: من خلال المقاييس الصارمة

### للمنصة
- **جودة خدمة محسنة**: مقاييس قابلة للقياس
- **رضا عملاء أعلى**: تقييمات أفضل
- **ولاء كباتن أقوى**: نظام عادل ومحفز

---

**🚀 النظام جاهز للتنفيذ والتطوير التدريجي مع إمكانية توسيع المزايا والمقاييس حسب الاحتياجات والنتائج.**
