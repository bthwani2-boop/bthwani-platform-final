## DSH Delivery Pricing Specification (SRV-DSH-01 v2.2)

هذه الوثيقة تصف سياسة تسعير التوصيل في DSH كطبقات واضحة، مع توضيح ما هو **مُنفَّذ فعليًا في v2.2** وما هو **تصميم مستهدف** لنسخ قادمة.

### 1. Principles & Goals

- **Fairness**: السعر يعكس تكلفة الخدمة (مسافة/وقت/ظروف) بشكل منطقي، بدون قفزات عشوائية.
- **Customer Clarity**: العميل يرى رقم توصيل واحد واضح، بدون بند "Service Fee" منفصل.
- **Operational Flexibility**: ضبط التسعير عبر متغيّرات Runtime (`VAR_DSH_DELIV_*`) لكل مدينة/زون، بدون تعديل الكود.
- **Wallet = Ledger**: كل ريال من رسوم التوصيل يُسجَّل في Ledger واحد (حصة الكابتن، دعم الشريك، دعم المنصة).

---

### 2. Core Components of Delivery Price

#### 2.1 Base Delivery Fee

- **Var**: `VAR_DSH_DELIV_BASE_FEE_YER`  
- **Status**: **Implemented** (مستخدم في `PricingService.calculateDeliveryFee`)  
- **Description**: الحد الأدنى لتكلفة تشغيل رحلة توصيل بغض النظر عن المسافة القصيرة جدًا.

#### 2.2 Distance Component (Bands)

- **Vars**:
  - `VAR_DSH_DELIV_BAND1_MAX_KM` (default: 3 km)
  - `VAR_DSH_DELIV_BAND2_MAX_KM` (default: 7 km)
  - `VAR_DSH_DELIV_BAND3_MAX_KM` (default: 15 km)
  - `VAR_DSH_DELIV_PER_KM_BAND1_YER`
  - `VAR_DSH_DELIV_PER_KM_BAND2_YER`
  - `VAR_DSH_DELIV_PER_KM_BAND3_YER`
- **Status**: **Partially implemented**  
  - تستخدمها دالة `calculateDeliveryFee` في `src/shared/services/pricing.service.ts` لحساب مكوّن المسافة.
  - حساب المسافة الفعلية (من المتجر إلى العميل) ما زال Placeholder عبر `estimateDistanceKm()`، ويحتاج لاحقًا إلى Routing Engine أو تمرير مسافة جاهزة من DSH.

#### 2.3 Min/Max Delivery Fee

- **Vars**:
  - `VAR_DSH_DELIV_MIN_FEE_YER`
  - `VAR_DSH_DELIV_MAX_FEE_YER`
- **Status**: **Implemented** في `calculateDeliveryFee` كـ clamp على الرسوم النهائية:
  - `rawFee` يتم قصّه بين `MIN` و`MAX` عند تفعيل القيم (>0).

#### 2.4 Rider Net Protection

- **Var**: `VAR_DSH_MIN_NET_DELIVERY_TO_RIDER_YER`  
- **Status**: **Design-Only (v2.2)**  
  - معرف في `RUNTIME_VARS_CATALOG.csv`، لكن لم يُدمج بعد في منطق اقتسام الرسوم (Rider vs Platform).
  - الهدف: ضمان صافي حصة أدنى للكابتن من رسوم التوصيل بعد الخصومات.

---

### 3. Implementation Snapshot (v2.2)

#### 3.1 Shared PricingService

```startLine:endLine:src/shared/services/pricing.service.ts
async calculatePricing(request: PricingRequest): Promise<PricingResponse> {
  ...
  const deliveryFeeAmount = this.calculateDeliveryFee(request.deliveryAddress);
  const totalAmount = subtotalAmount + deliveryFeeAmount;
  ...
}

private calculateDeliveryFee(deliveryAddress?: PricingRequest['deliveryAddress']): number {
  const baseFee = parseInt(process.env.VAR_DSH_DELIV_BASE_FEE_YER || '500', 10) || 500;
  const band1MaxKm = parseFloat(process.env.VAR_DSH_DELIV_BAND1_MAX_KM || '3') || 3;
  const band2MaxKm = parseFloat(process.env.VAR_DSH_DELIV_BAND2_MAX_KM || '7') || 7;
  const band3MaxKm = parseFloat(process.env.VAR_DSH_DELIV_BAND3_MAX_KM || '15') || 15;
  const perKmBand1 = parseInt(process.env.VAR_DSH_DELIV_PER_KM_BAND1_YER || '150', 10) || 150;
  const perKmBand2 = parseInt(process.env.VAR_DSH_DELIV_PER_KM_BAND2_YER || '200', 10) || 200;
  const perKmBand3 = parseInt(process.env.VAR_DSH_DELIV_PER_KM_BAND3_YER || '250', 10) || 250;
  const minFee = parseInt(process.env.VAR_DSH_DELIV_MIN_FEE_YER || '0', 10) || 0;
  const maxFee = parseInt(process.env.VAR_DSH_DELIV_MAX_FEE_YER || '0', 10) || 0;

  const distanceKm = this.estimateDistanceKm(deliveryAddress) ?? band1MaxKm;

  let distanceComponent = 0;
  if (distanceKm <= band1MaxKm) {
    distanceComponent = Math.ceil(distanceKm * perKmBand1);
  } else if (distanceKm <= band2MaxKm) {
    distanceComponent = Math.ceil(distanceKm * perKmBand2);
  } else if (distanceKm <= band3MaxKm) {
    distanceComponent = Math.ceil(distanceKm * perKmBand3);
  } else {
    distanceComponent = Math.ceil(distanceKm * perKmBand3);
  }

  let rawFee = baseFee + distanceComponent;

  if (minFee > 0 && rawFee < minFee) {
    rawFee = minFee;
  }
  if (maxFee > 0 && rawFee > maxFee) {
    rawFee = maxFee;
  }

  return rawFee;
}
```

- **ملاحظات**:
  - هذا المنطق الآن مستخدم بواسطة DSH (وغيرها) عبر `DshOrdersService` عند الحساب الأولي لرسوم التوصيل.
  - المسافة الفعلية لم تُحسب بعد (placeholder)، لكن بنية المتغيرات والمعادلة أصبحت جاهزة وقابلة للتطوير بدون تغيير واجهات DSH.

#### 3.2 Integration with DSH Orders Flow

- `DshOrdersService` يستدعي `PricingService.calculatePricing`، ثم يمرر النتائج إلى:
  - `DshIncentivesService.applyIncentives` لتطبيق الحوافز والخصومات.
  - WLT للـauthorization (Wallet) أو تسجيل CoD (كاش).
- Guardrails على مستوى الطلب:
  - `VAR_DSH_MIN_NET_TOTAL_YER`
  - `VAR_DSH_MAX_TOTAL_DISCOUNT_PCT`
  - منع negative/zero totals
  مطبّقة في `DshIncentivesService.enforceGuardrails`.

---

### 4. Future Extensions (Design Targets)

هذه العناصر موثّقة كتصميم مستقبلي ولم تُنفَّذ بعد بالكامل في v2.2:

- **Time/Condition Surcharges**:
  - Night Surcharge: `VAR_DSH_DELIV_NIGHT_SURCHARGE_PCT`
  - Peak Surcharge: `VAR_DSH_DELIV_PEAK_SURCHARGE_PCT`
- **Rider Net Protection**:
  - استخدام `VAR_DSH_MIN_NET_DELIVERY_TO_RIDER_YER` داخل تسويات WLT لتأكيد أن حصة الكابتن لا تنخفض تحت الحد الأدنى بعد الخصومات.
- **Zone-Based Pricing**:
  - تخصيص قيم VAR_DSH_DELIV_* لكل Zone/City عبر Control Plane، مع أولوية `Zone > City > Region > Global`.

عند تنفيذ هذه العناصر لاحقًا، لن يتطلب الأمر تعديل واجهات DSH الأساسية، فقط:
- تحسين `PricingService` أو إضافة `DshPricingEngineService` مخصص.
- ضبط VARs عبر Control Plane.
- تحديث وثائق `srv-dsh.md` لتغيير حالة هذه البنود من Design إلى Implemented.


