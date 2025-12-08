# دليل إصلاح مشاكل Backend Endpoints

**تاريخ الإنشاء**: 2025-12-08  
**الحالة**: ✅ جاهز للتنفيذ

---

## 📋 ملخص المشاكل

### Issue 1: Endpoints بدون serviceCode
- **العدد**: 226 endpoint (26.2%)
- **الحالة**: ✅ تم تحسين منطق استنتاج serviceCode في السكربت
- **الإصلاح**: ✅ تم إصلاح serviceCode في التقارير

### Issue 2: Endpoints بدون operationId
- **العدد**: 593 endpoint (68.8%)
- **الحالة**: ✅ تم توليد تقرير operationIds المقترحة
- **الإصلاح**: ⏳ يحتاج إضافة يدوية في الكود

---

## ✅ الخطوات المكتملة

### الخطوة 1: تحسين منطق استنتاج serviceCode ✅

**الموقع**: `scripts/orchestrator/analysis/backend-controllers-discovery.ps1`

**التحسينات**:
1. **Priority 1**: من file path (الأكثر دقة)
2. **Priority 2**: من controller path (`@Controller()` decorator)
3. **Priority 3**: من class name (fallback)

**النتيجة**: تحسين دقة استنتاج serviceCode

---

### الخطوة 2: إصلاح serviceCode في التقارير ✅

**السكربت**: `scripts/orchestrator/run-fix-backend-issues.ps1`

**الأمر**:
```powershell
pwsh -NoProfile -ExecutionPolicy Bypass -File .\scripts\orchestrator\run-fix-backend-issues.ps1 -FixServiceCode
```

**النتائج**:
- `registry/orchestrator/reports/backend-endpoints-index-fixed.json`
- `registry/orchestrator/reports/backend-fixes-summary.json`

---

### الخطوة 3: توليد تقرير operationIds ✅

**السكربت**: `scripts/orchestrator/run-fix-backend-issues.ps1`

**الأمر**:
```powershell
pwsh -NoProfile -ExecutionPolicy Bypass -File .\scripts\orchestrator\run-fix-backend-issues.ps1 -GenerateOperationIdReport
```

**النتائج**:
- `registry/orchestrator/reports/backend-operationids-to-add.json`
- `registry/orchestrator/reports/backend-operationids-code-snippets.txt`

---

## 🛠️ الخطوات المتبقية

### الخطوة 4: إضافة operationIds في الكود (يدوي)

#### الطريقة 1: استخدام Code Snippets

1. افتح `registry/orchestrator/reports/backend-operationids-code-snippets.txt`
2. لكل snippet:
   - افتح الملف المحدد
   - ابحث عن الـ function
   - أضف `@ApiOperation` decorator قبل الـ method decorator

#### الطريقة 2: استخدام JSON Report

1. افتح `registry/orchestrator/reports/backend-operationids-to-add.json`
2. لكل endpoint:
   - افتح `ControllerFile`
   - ابحث عن `FunctionName` أو `FullPath`
   - أضف:
     ```typescript
     @ApiOperation({ 
       operationId: 'SuggestedOperationId',
       summary: '...' // TODO: Add summary
     })
     ```

#### مثال:

**قبل**:
```typescript
@Get('balance')
async getUserBalance(@Request() req): Promise<UserRewardsBalanceDto> {
  return this.rewardsService.getUserRewardsBalance(req.user.id);
}
```

**بعد**:
```typescript
@Get('balance')
@ApiOperation({ 
  operationId: 'dsh_rewards_balance_get',
  summary: 'Get user rewards balance'
})
async getUserBalance(@Request() req): Promise<UserRewardsBalanceDto> {
  return this.rewardsService.getUserRewardsBalance(req.user.id);
}
```

---

## 📊 التقارير المتاحة

### 1. backend-endpoints-issues-analysis.json
- تحليل شامل للمشاكل
- Suggested serviceCodes
- Suggested operationIds

### 2. backend-endpoints-issues.csv
- قائمة بجميع المشاكل
- سهولة التصفية والمراجعة

### 3. backend-operationids-to-add.json
- قائمة بجميع endpoints التي تحتاج operationId
- Suggested operationIds لكل endpoint

### 4. backend-operationids-code-snippets.txt
- Code snippets جاهزة للإضافة
- سهولة النسخ واللصق

### 5. backend-fixes-summary.json
- ملخص الإصلاحات المطبقة
- عدد endpoints المصلحة

---

## 🔄 إعادة تشغيل Discovery بعد الإصلاحات

بعد إضافة operationIds في الكود:

```powershell
# إعادة تشغيل Backend Controllers Discovery
pwsh -NoProfile -ExecutionPolicy Bypass -File .\scripts\orchestrator\run-backend-controllers-discovery.ps1

# التحقق من النتائج
pwsh -NoProfile -ExecutionPolicy Bypass -File .\scripts\orchestrator\run-analyze-backend-issues.ps1
```

---

## ✅ الخلاصة

**تم إكمال**:
- ✅ تحسين منطق استنتاج serviceCode
- ✅ إصلاح serviceCode في التقارير
- ✅ توليد تقرير operationIds المقترحة

**يحتاج إكمال**:
- ⏳ إضافة operationIds في الكود (يدوي)

**الخطوة التالية**: مراجعة التقارير وإضافة operationIds في الكود
