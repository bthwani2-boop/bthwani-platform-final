# مواصفات الخريطة الحرارية - Heatmap Specification
## Heatmap for Orders & Captains

**تاريخ الإصدار**: 2025-01-15  
**الإصدار**: 1.0.0  
**الحالة**: DRAFT → READY

---

## 1. نظرة عامة / Overview

الخريطة الحرارية (Heatmap) هي ميزة تحليلية أساسية تعرض كثافة الطلبات والكباتن على الخريطة باستخدام نظام مربعات (Tiles/Grids) مع احترام الخصوصية والأداء.

The Heatmap is a core analytical feature that displays order and captain density on a map using a tile/grid system while respecting privacy and performance requirements.

---

## 2. أنواع الخرائط الحرارية / Heatmap Types

### 2.1 خريطة حرارية للطلبات (Demand Heatmap)

تعرض كثافة الطلبات في المناطق حسب:

- **عدد الطلبات** في فترة زمنية محددة
- **نوع الخدمة** (DSH, AMN, SND)
- **حالة الطلب** (pending, accepted, in_progress, completed, cancelled)
- **نوع الطلب** (restaurant, supermarket, pharmacy, etc.)

**مثال على الاستخدام**:
- معرفة الأحياء التي فيها طلب أعلى من العرض
- تحديد مناطق تحتاج كباتن إضافيين
- تحليل أنماط الطلب حسب الوقت

### 2.2 خريطة حرارية للكباتن (Supply Heatmap)

تعرض أماكن تواجد الكباتن المتصلين:

- **عدد الكباتن النشطين** في كل منطقة
- **نسبة الكباتن الفاضيين** مقابل المشغولين
- **نوع الخدمة** (DSH-only, AMN-only, Both)
- **حالة الكابتن** (online, busy, offline)

**مثال على الاستخدام**:
- معرفة الأحياء التي فيها كباتن أكثر من الطلب
- توجيه الكباتن لمناطق فيها فرص أعلى
- تحليل تغطية الأسطول

### 2.3 خريطة الموازنة (Balance Heatmap)

تعرض الفجوة بين الطلب والعرض:

- **نسبة الطلب/العرض** في كل منطقة
- **مناطق ساخنة** (طلب > عرض)
- **مناطق باردة** (عرض > طلب)
- **مناطق متوازنة** (طلب ≈ عرض)

**مثال على الاستخدام**:
- تحديد مناطق تحتاج تحفيز كباتن
- تحديد مناطق يمكن نقل كباتن منها
- تحليل فعالية التوزيع

---

## 3. الأماكن التي تظهر فيها / Where Heatmaps Appear

### 3.1 لوحات التحكم الداخلية (DASH-OPS / DASH-FLEET)

**الشاشة**: `DASH_OPS_HEATMAP` / `DASH_FLEET_HEATMAP`

**الميزات**:
- ✅ اختيار نوع الخريطة: (طلبات / كباتن / موازنة)
- ✅ اختيار الزمن: الآن، آخر 15 دقيقة، آخر ساعة، اليوم، الأسبوع
- ✅ فلترة حسب الخدمة: DSH فقط، أو AMN، أو الكل
- ✅ فلترة حسب المدينة/المنطقة
- ✅ عرض تفاصيل المربع عند النقر
- ✅ تصدير البيانات (مجمعة فقط، بدون PII)

**RBAC**: `ops`, `fleet` roles only

### 3.2 تطبيق الكابتن (APP-CAPTAIN)

**الشاشة**: `screen.captain_heatmap`

**الميزات** (مبسطة):
- ✅ عرض مناطق "حارة" (طلب > عرض) بخلفية متدرجة
- ✅ توجيه بسيط: "هذه المنطقة فيها فرص أعلى"
- ✅ تحديث تلقائي كل 60 ثانية
- ✅ لا تظهر بيانات حساسة (أرقام هواتف، أسماء، عناوين دقيقة)

**RBAC**: `captain` role

**الخصوصية**:
- لا تظهر مواقع دقيقة للطلبات
- لا تظهر أسماء أو أرقام هواتف
- فقط أعداد مجمعة في مربعات

### 3.3 تطبيق الشريك / شريك برو (APP-PARTNER Pro)

**الشاشة**: `PARTNER_PRO_HEATMAP` (Pro feature only)

**الميزات**:
- ✅ عرض المناطق التي يخرج منها أغلب الزبائن
- ✅ مقارنة الأيام/الأوقات (مثلاً: الخميس مساءً)
- ✅ تحليل أنماط الطلب حول المتجر
- ✅ دعم قرارات التوسع والمواعيد

**RBAC**: `partner` role with `PRO` subscription

**الخصوصية**:
- بيانات مجمعة فقط
- لا تظهر بيانات منافسين
- فقط بيانات المتجر الخاص بالشريك

---

## 4. التنفيذ التقني / Technical Implementation

### 4.1 نظام المربعات (Tiles/Grids)

بدل إظهار موقع كل طلب بدقة، نقسم المدينة إلى مربعات:

**حجم المربع**: `VAR_HEATMAP_TILE_SIZE_M` (default: 500m × 500m)

**الحسابات لكل مربع**:
```json
{
  "tile_id": "tile_12345",
  "bounds": {
    "north": 15.3523,
    "south": 15.3473,
    "east": 44.2067,
    "west": 44.2017
  },
  "demand": {
    "total_orders": 25,
    "pending_orders": 5,
    "in_progress_orders": 15,
    "completed_orders": 5,
    "by_service": {
      "dsh": 20,
      "amn": 5
    }
  },
  "supply": {
    "total_captains": 8,
    "available_captains": 3,
    "busy_captains": 5,
    "by_service": {
      "dsh": 6,
      "amn": 2
    }
  },
  "balance": {
    "demand_supply_ratio": 3.125,
    "status": "hot" // hot, cold, balanced
  },
  "timestamp": "2025-01-15T10:30:00Z"
}
```

### 4.2 الطبقات (Layers)

يمكن عرض طبقات متعددة:

1. **Layer الطلبات** (Demand Layer)
   - لون: أحمر (كلما زاد العدد، كلما كان أغمق)
   - Opacity: 0.3 - 0.8 حسب الكثافة

2. **Layer الكباتن** (Supply Layer)
   - لون: أزرق (كلما زاد العدد، كلما كان أغمق)
   - Opacity: 0.3 - 0.8 حسب الكثافة

3. **Layer الموازنة** (Balance Layer)
   - لون: أحمر (طلب > عرض)، أخضر (عرض > طلب)، أصفر (متوازن)
   - Opacity: 0.4 - 0.9 حسب الفجوة

### 4.3 التحديث الزمني (Time Buckets)

**الفترات المدعومة**:
- `now` - الآن (آخر 5 دقائق)
- `15m` - آخر 15 دقيقة
- `1h` - آخر ساعة
- `today` - اليوم
- `week` - الأسبوع

**التحديث التلقائي**:
- DASH-OPS/FLEET: كل `VAR_HEATMAP_REFRESH_SEC` (default: 60s)
- APP-CAPTAIN: كل `VAR_HEATMAP_REFRESH_SEC` (default: 60s)
- APP-PARTNER: كل `VAR_HEATMAP_REFRESH_SEC_PRO` (default: 300s)

### 4.4 الخصوصية والأمن / Privacy & Security

**حُرّاس الخصوصية**:
- ✅ `G-PRIVACY-EXPORT`: لا تصدير بيانات خام تكشف مواقع دقيقة
- ✅ `G-NO-SECRETS`: لا أرقام هواتف ولا أسماء في الخريطة
- ✅ `G-BAR-PERF≤150ms`: استعلامات محسّنة (Materialized Views)

**قواعد الخصوصية**:
1. **حدّ الخصوصية**: `VAR_HEATMAP_PRIVACY_MIN_POINTS` (default: 5)
   - لا نعرض أي مربع فيه أقل من 5 طلبات/كباتن
   - نعرض "غير متاح" بدلاً من البيانات

2. **التجميع الإجباري**:
   - جميع البيانات مجمّعة (Aggregated)
   - لا مواقع دقيقة للأفراد
   - لا PII في الاستجابات

3. **التصدير**:
   - التقارير تُبنى على بيانات مجمّعة فقط
   - لا يمكن تصدير بيانات خام

---

## 5. Runtime Variables

### 5.1 متغيرات التكوين الأساسية

| Variable | Default | Scope | Description |
|----------|---------|-------|-------------|
| `VAR_HEATMAP_TILE_SIZE_M` | 500 | Global | حجم المربع بالأمتار |
| `VAR_HEATMAP_REFRESH_SEC` | 60 | Global | فترة التحديث بالثواني (DASH-OPS/FLEET/CAPTAIN) |
| `VAR_HEATMAP_REFRESH_SEC_PRO` | 300 | Global | فترة التحديث للشريك برو |
| `VAR_HEATMAP_PRIVACY_MIN_POINTS` | 5 | Global | الحد الأدنى للنقاط لإظهار المربع |
| `VAR_HEATMAP_ENABLED` | true | Global | تفعيل/تعطيل الخريطة الحرارية |
| `VAR_HEATMAP_MAX_TILES` | 1000 | Global | الحد الأقصى لعدد المربعات في الاستعلام |

### 5.2 متغيرات الأداء

| Variable | Default | Scope | Description |
|----------|---------|-------|-------------|
| `VAR_HEATMAP_CACHE_TTL_SEC` | 30 | Global | مدة تخزين الكاش |
| `VAR_HEATMAP_MATERIALIZED_VIEW_REFRESH_MIN` | 5 | Global | فترة تحديث Materialized View |

### 5.3 متغيرات الخصوصية

| Variable | Default | Scope | Description |
|----------|---------|-------|-------------|
| `VAR_HEATMAP_PRIVACY_MASK_RADIUS_M` | 100 | Global | نصف قطر الإخفاء (لا تظهر مواقع ضمن X متر من موقع دقيق) |

---

## 6. API Endpoints

### 6.1 DASH-OPS / DASH-FLEET

#### GET /api/ops/heatmap

**Description**: الحصول على بيانات الخريطة الحرارية للعمليات

**Query Parameters**:
- `type`: `demand` | `supply` | `balance` (required)
- `service`: `dsh` | `amn` | `all` (default: `all`)
- `time_bucket`: `now` | `15m` | `1h` | `today` | `week` (default: `now`)
- `city_code`: string (optional)
- `bounds`: `north,south,east,west` (optional, for specific area)

**Response**:
```json
{
  "tiles": [
    {
      "tile_id": "tile_12345",
      "bounds": { "north": 15.3523, "south": 15.3473, "east": 44.2067, "west": 44.2017 },
      "demand": { "total_orders": 25, "pending": 5, "in_progress": 15, "completed": 5 },
      "supply": { "total_captains": 8, "available": 3, "busy": 5 },
      "balance": { "ratio": 3.125, "status": "hot" },
      "timestamp": "2025-01-15T10:30:00Z"
    }
  ],
  "metadata": {
    "total_tiles": 150,
    "time_bucket": "now",
    "service": "all",
    "generated_at": "2025-01-15T10:30:05Z"
  }
}
```

**RBAC**: `ops`, `fleet` roles

**Guards**:
- `G-BAR-PERF≤150ms`: يجب أن يكون الاستعلام محسّن
- `G-PRIVACY-EXPORT`: لا PII في الاستجابة

### 6.2 APP-CAPTAIN

#### GET /api/captain/heatmap

**Description**: الحصول على الخريطة الحرارية المبسطة للكابتن

**Query Parameters**:
- `service`: `dsh` | `amn` | `all` (default: `all`)
- `bounds`: `north,south,east,west` (required, current viewport)

**Response**:
```json
{
  "hot_zones": [
    {
      "tile_id": "tile_12345",
      "bounds": { "north": 15.3523, "south": 15.3473, "east": 44.2067, "west": 44.2017 },
      "heat_level": "high", // low, medium, high
      "opportunity_score": 0.85, // 0-1, higher = more opportunities
      "message": "هذه المنطقة فيها فرص أعلى"
    }
  ],
  "metadata": {
    "generated_at": "2025-01-15T10:30:05Z",
    "refresh_in_sec": 60
  }
}
```

**RBAC**: `captain` role

**Guards**:
- `G-PRIVACY-EXPORT`: لا بيانات حساسة
- `G-BAR-PERF≤150ms`: استعلام محسّن

### 6.3 APP-PARTNER Pro

#### GET /api/partner/heatmap/pro

**Description**: الحصول على الخريطة الحرارية للشريك برو

**Query Parameters**:
- `time_bucket`: `today` | `week` | `month` (default: `week`)
- `partner_id`: string (from JWT, auto-included)

**Response**:
```json
{
  "customer_origins": [
    {
      "tile_id": "tile_12345",
      "bounds": { "north": 15.3523, "south": 15.3473, "east": 44.2067, "west": 44.2017 },
      "order_count": 45,
      "peak_hours": ["18:00", "19:00", "20:00"],
      "peak_days": ["thursday", "friday"],
      "average_order_value": 12500
    }
  ],
  "metadata": {
    "partner_id": "partner_123",
    "time_bucket": "week",
    "generated_at": "2025-01-15T10:30:05Z"
  }
}
```

**RBAC**: `partner` role with `PRO` subscription

**Guards**:
- `G-PRIVACY-EXPORT`: بيانات الشريك فقط
- `G-BAR-PERF≤150ms`: استعلام محسّن

---

## 7. الأداء والتحسين / Performance & Optimization

### 7.1 Materialized Views

لضمان الأداء (`G-BAR-PERF≤150ms`)، نستخدم Materialized Views:

```sql
CREATE MATERIALIZED VIEW heatmap_tiles_demand AS
SELECT
  tile_id,
  COUNT(*) as total_orders,
  COUNT(*) FILTER (WHERE status = 'pending') as pending_orders,
  COUNT(*) FILTER (WHERE status = 'in_progress') as in_progress_orders,
  COUNT(*) FILTER (WHERE service = 'dsh') as dsh_orders,
  COUNT(*) FILTER (WHERE service = 'amn') as amn_orders,
  time_bucket('15 minutes', created_at) as time_bucket
FROM orders
WHERE created_at >= NOW() - INTERVAL '1 week'
GROUP BY tile_id, time_bucket;

CREATE INDEX idx_heatmap_tiles_demand ON heatmap_tiles_demand(tile_id, time_bucket);
```

**التحديث**: كل `VAR_HEATMAP_MATERIALIZED_VIEW_REFRESH_MIN` دقائق

### 7.2 Caching Strategy

- **Redis Cache**: TTL = `VAR_HEATMAP_CACHE_TTL_SEC` (default: 30s)
- **Cache Key**: `heatmap:{type}:{service}:{time_bucket}:{city_code}:{bounds_hash}`
- **Invalidation**: عند تحديث Materialized View

### 7.3 Query Optimization

- استخدام `LIMIT` بناءً على `VAR_HEATMAP_MAX_TILES`
- استخدام `bounds` لتقليل عدد المربعات
- استخدام Indexes على `tile_id`, `time_bucket`, `service`

---

## 8. الاستخدامات العملية / Practical Use Cases

### 8.1 للفريق التشغيلي (Ops/Fleet)

**القرارات**:
- تحريك الحوافز (Incentives) لمناطق معينة
- تعديل Zones أو تقسيم المدينة
- ضبط ساعات العمل أو عدد الكباتن في فترات الذروة

**التحليل**:
- معرفة أين يوجد طلب أكثر من الكباتن ⇒ نقص في التغطية
- معرفة أين يوجد كباتن أكثر من الطلب ⇒ يمكن نقل/تحفيز الكباتن

### 8.2 للكباتن (APP-CAPTAIN)

**التوجيه**:
- "المناطق الحارة الآن" تظهر له بخلفية متدرجة
- يساعده يختار المكان الأنسب للوقوف/الدوران
- زيادة فرص الحصول على طلبات

### 8.3 للشريك برو (APP-PARTNER Pro)

**القرارات**:
- تقديم عروض في أوقات معيّنة
- فتح فرع جديد في حي معيّن
- تعديل ساعات التشغيل
- تحليل أنماط الطلب حول المتجر

---

## 9. ربطها بمفهوم SSoT والحُرّاس / SSoT & Guards Integration

### 9.1 SSoT (Single Source of Truth)

الخريطة الحرارية **ليست مصدر بيانات**، بل **عرض (View)** على:
- **SRV-DSH**: بيانات الطلبات
- **SRV-AMN**: بيانات الرحلات والكباتن
- **Routing & Dispatch**: بيانات توفر الكباتن

**القاعدة**: لا تخزين بيانات مكررة، فقط تجميع وعرض

### 9.2 الحُرّاس المطبقة

| Guard | التطبيق |
|-------|---------|
| `G-BAR-PERF≤150ms` | استعلامات محسّنة + Materialized Views + Cache |
| `G-PRIVACY-EXPORT` | تجميع إجباري + حدّ الخصوصية + لا PII |
| `G-NO-SECRETS` | لا أرقام هواتف ولا أسماء في الاستجابات |
| `G-TRACE=1.0` | جميع الاستعلامات موثقة ومتتبعة |
| `G-RBAC/ABAC` | صلاحيات مختلفة حسب الدور |

---

## 10. التخطيط المستقبلي / Future Enhancements

### 10.1 ميزات إضافية محتملة

- **التنبؤ**: توقع مناطق ساخنة بناءً على التاريخ
- **التنبيهات**: إشعارات تلقائية عند اختلال التوازن
- **التقارير**: تقارير أسبوعية/شهرية للمناطق
- **التكامل**: ربط مع أنظمة الحوافز (Incentives)

### 10.2 تحسينات الأداء

- **WebSocket**: تحديثات مباشرة للـ dashboards
- **CDN**: تخزين مؤقت للخرائط الثابتة
- **Compression**: ضغط البيانات للاستجابات الكبيرة

---

## 11. المراجع / References

- **Screens**: `dashboards/dash-ops/SCREENS_CATALOG.csv`, `dashboards/dash-fleet/SCREENS_CATALOG.csv`, `apps/app-captain/SCREENS_CATALOG.csv`, `apps/app-partner/SCREENS_CATALOG.csv`
- **Runtime Variables**: `runtime/RUNTIME_VARS_CATALOG.csv`
- **Guards**: `docs/Guidancefiles/guards/`
- **SSoT**: `registry/SSOT_INDEX.json`

---

**تم إعداد هذه المواصفات بواسطة**: AI Assistant  
**آخر تحديث**: 2025-01-15  
**الإصدار**: 1.0.0

