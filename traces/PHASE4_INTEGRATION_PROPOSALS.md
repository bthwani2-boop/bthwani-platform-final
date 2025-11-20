# اقتراحات التكامل - المرحلة 4
## Routes Parity & Traceability — اقتراحات التكامل مع النظام الحالي

**تاريخ الاقتراحات:** 2025-01-XX  
**المراجع:** AI Agent (Auto) - Backend Routes & Contracts Governor  
**الوضع:** ⚠️ **REVIEW_ONLY - DO NOT APPLY** (في انتظار الموافقة الصريحة)

---

## 📋 ملخص تنفيذي

### ✅ الاقتراحات الجاهزة

1. **Package.json Scripts:** إضافة 2 scripts جديدة
2. **run_meta_guards.ts:** إضافة Guard واحد جديد
3. **CI/CD Integration:** دليل شامل للتكامل

---

## 1. 📦 Package.json Scripts - الاقتراحات

### أ) إضافة إلى `package.json` - scripts section

**الموقع:** `package.json` → `scripts`

**الاقتراح:**

```json
{
  "scripts": {
    // ... existing scripts ...
    
    "check:routes-parity": "tsx scripts/check-routes-parity.ts",
    "guards:routes-parity": "tsx guards/META_GUARDS/guard-routes-parity.ts"
  }
}
```

**التفاصيل:**
- `check:routes-parity`: تشغيل Parity Check Script (يولد تقرير CSV)
- `guards:routes-parity`: تشغيل Routes Parity Guard (يولد GuardResult JSON)

**الاستخدام:**
```bash
# Run parity check
npm run check:routes-parity

# Run guard
npm run guards:routes-parity

# Run all guards (includes routes-parity)
npm run guards:meta
```

---

## 2. 🔗 Integration مع run_meta_guards.ts

### أ) تحديث `guards/META_GUARDS/run_meta_guards.ts`

**الموقع:** `guards/META_GUARDS/run_meta_guards.ts`

**التغييرات المطلوبة:**

#### 1. إضافة import

**بعد السطر 13:**
```typescript
import { runRoutesParityGuard } from './guard-routes-parity';
```

#### 2. إضافة Guard إلى runMetaGuards()

**بعد السطر 58 (بعد G-INTEGRATION-COMPLETE):**
```typescript
  // تشغيل G-ROUTES-PARITY
  console.log('  ✓ G-ROUTES-PARITY...');
  const routesParityResult = await runRoutesParityGuard();
  results.push(routesParityResult);
```

**الكود الكامل المقترح:**

```typescript
#!/usr/bin/env tsx
/**
 * تشغيل جميع حراس حكام
 */

import { runGuardsCoverageGuard } from './guard-guards-coverage';
import { runGuardsDuplicationGuard } from './guard-guards-duplication';
import { runGuardsHealthGuard } from './guard-guards-health';
import { runGuardsInventoryGuard } from './guard-guards-inventory';
import { runGuardsRegistryGuard } from './guard-guards-registry';
import { runPlatformCompletenessGuard } from './guard-platform-completeness';
import { runCodeQualityGuard } from './guard-code-quality';
import { runIntegrationCompleteGuard } from './guard-integration-complete';
import { runRoutesParityGuard } from './guard-routes-parity'; // ⭐ جديد
import { GuardResult } from '../TYPES/guard-issue.types';

async function runMetaGuards(): Promise<GuardResult[]> {
  const results: GuardResult[] = [];

  console.log('🔍 تشغيل حراس حكام...\n');

  // تشغيل G-GUARDS-COVERAGE
  console.log('  ✓ G-GUARDS-COVERAGE...');
  const coverageResult = await runGuardsCoverageGuard();
  results.push(coverageResult);

  // تشغيل G-GUARDS-DUPLICATION
  console.log('  ✓ G-GUARDS-DUPLICATION...');
  const duplicationResult = await runGuardsDuplicationGuard();
  results.push(duplicationResult);

  // تشغيل G-GUARDS-HEALTH
  console.log('  ✓ G-GUARDS-HEALTH...');
  const healthResult = await runGuardsHealthGuard();
  results.push(healthResult);

  // تشغيل G-GUARDS-INVENTORY
  console.log('  ✓ G-GUARDS-INVENTORY...');
  const inventoryResult = await runGuardsInventoryGuard();
  results.push(inventoryResult);

  // تشغيل G-GUARDS-REGISTRY
  console.log('  ✓ G-GUARDS-REGISTRY...');
  const registryResult = await runGuardsRegistryGuard();
  results.push(registryResult);

  // تشغيل G-PLATFORM-COMPLETENESS
  console.log('  ✓ G-PLATFORM-COMPLETENESS...');
  const completenessResult = await runPlatformCompletenessGuard();
  results.push(completenessResult);

  // تشغيل G-CODE-QUALITY
  console.log('  ✓ G-CODE-QUALITY...');
  const qualityResult = await runCodeQualityGuard();
  results.push(qualityResult);

  // تشغيل G-INTEGRATION-COMPLETE
  console.log('  ✓ G-INTEGRATION-COMPLETE...');
  const integrationResult = await runIntegrationCompleteGuard();
  results.push(integrationResult);

  // تشغيل G-ROUTES-PARITY ⭐ جديد
  console.log('  ✓ G-ROUTES-PARITY...');
  const routesParityResult = await runRoutesParityGuard();
  results.push(routesParityResult);

  console.log('\n✅ اكتمل تشغيل جميع حراس حكام\n');

  return results;
}

// ... rest of the file ...
```

---

## 3. 🔄 CI/CD Integration Examples

### أ) GitHub Actions

**الملف:** `.github/workflows/routes-parity-check.yml`

```yaml
name: Routes Parity Check

on:
  pull_request:
    paths:
      - 'oas/master/Master_OpenAPI.yaml'
      - 'traces/TRACE_TABLE.csv'
      - '**/TRACEABILITY.json'
      - 'traces/TRACE_EXCEPTIONS.yaml'
      - 'scripts/check-routes-parity.ts'
      - 'guards/META_GUARDS/guard-routes-parity.ts'

jobs:
  check-routes-parity:
    name: Routes Parity Check
    runs-on: ubuntu-latest
    
    steps:
      - name: Checkout code
        uses: actions/checkout@v3
      
      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '18'
          cache: 'npm'
      
      - name: Install dependencies
        run: npm ci
      
      - name: Run routes parity check
        run: npm run check:routes-parity
      
      - name: Run routes parity guard
        run: npm run guards:routes-parity
        continue-on-error: false
      
      - name: Upload parity report
        if: always()
        uses: actions/upload-artifact@v3
        with:
          name: routes-parity-report
          path: reports/routes_parity_report.csv
```

### ب) GitLab CI

**الملف:** `.gitlab-ci.yml` (أو إضافة job)

```yaml
routes-parity-check:
  stage: test
  image: node:18
  script:
    - npm ci
    - npm run check:routes-parity
    - npm run guards:routes-parity
  artifacts:
    reports:
      csv: reports/routes_parity_report.csv
  only:
    changes:
      - oas/master/Master_OpenAPI.yaml
      - traces/TRACE_TABLE.csv
      - '**/TRACEABILITY.json'
      - traces/TRACE_EXCEPTIONS.yaml
```

### ج) Pre-commit Hook (اختياري)

**الملف:** `.git/hooks/pre-commit` (أو `.husky/pre-commit`)

```bash
#!/bin/sh

# Routes Parity Check
echo "🔍 Running routes parity check..."
npm run check:routes-parity

if [ $? -ne 0 ]; then
  echo "❌ Routes parity check failed. Please fix the issues before committing."
  echo "   Run: npm run check:routes-parity"
  exit 1
fi

echo "✅ Routes parity check passed"
exit 0
```

---

## 4. 📊 Output Format

### أ) Parity Check Script Output

**Console Output:**
```
🔍 Routes Parity Check

============================================================

📊 Extracting data...
  ✓ OpenAPI operations: 250
  ✓ TRACE_TABLE rows: 66
  ✓ TRACEABILITY files: 1
  ✓ Exceptions: 21

🔍 Classifying operations...

============================================================
📊 Results Summary
============================================================

Total Operations:      250
✅ Matched:            180 (72.0%)
⚠️  Backend-only:       49 (19.6%)
🔔 Exceptions:         21 (8.4%)

📄 Detailed report: reports/routes_parity_report.csv

⚠️  Warnings:
  - 4 user-facing operations need traceability

⏱️  Execution time: 1234ms

❌ Parity check failed - user-facing operations missing traceability
```

**CSV Report:** `reports/routes_parity_report.csv`
```csv
operation_id,method,path,tags,classification,status,notes
dls_orders_list,GET,/api/dls/orders,"APP-USER",matched,OK,
dls_cap_orders_arrived_customer,POST,/api/dls/captain/orders/{order_id}/arrived-customer,"APP-CAPTAIN",backend-only,NEEDS_TRACEABILITY,user-facing
ops_dls_audit_logs_list,GET,/api/ops/dls/audit/logs,"DASH-OPS",exception,OK,
```

### ب) Guard Output (JSON)

**Console Output (JSON):**
```json
{
  "guard_id": "G-ROUTES-PARITY",
  "guard_name": "Routes Parity & Traceability Guard",
  "issues": [
    {
      "guard_id": "G-ROUTES-PARITY",
      "severity": "error_manual_dec",
      "file": "oas/master/Master_OpenAPI.yaml",
      "problem": "User-facing operation missing traceability: dls_cap_orders_arrived_customer",
      "explanation_ar": "العملية dls_cap_orders_arrived_customer (POST /api/dls/captain/orders/{order_id}/arrived-customer) مخصصة للمستخدم (APP-CAPTAIN) لكنها غير موثقة في TRACE_TABLE.csv أو TRACEABILITY.json. يجب إضافة traceability لهذه العملية.",
      "fix_hint_ar": "أضف صف في TRACE_TABLE.csv أو endpoint في TRACEABILITY.json للعملية dls_cap_orders_arrived_customer. إذا كانت العملية admin/webhook/internal، أضفها إلى TRACE_EXCEPTIONS.yaml بدلاً من ذلك.",
      "surface_type": "APP-CAPTAIN",
      "endpoint_id": "dls_cap_orders_arrived_customer",
      "decision_ref": "DEC-ROUTES-2025-11-19-A1"
    }
  ],
  "summary": {
    "total": 4,
    "errors": 4,
    "warnings": 0,
    "auto_fixable": 0,
    "manual_dec": 4
  },
  "execution_time_ms": 1234
}
```

---

## 5. ✅ Checklist للتطبيق

### قبل التطبيق:

- [ ] ✅ مراجعة `scripts/check-routes-parity.ts` - جاهز ✅
- [ ] ✅ مراجعة `guards/META_GUARDS/guard-routes-parity.ts` - جاهز ✅
- [ ] ⏸️ إضافة scripts إلى `package.json` - **في انتظار الموافقة**
- [ ] ⏸️ تحديث `run_meta_guards.ts` - **في انتظار الموافقة**
- [ ] ⏸️ اختبار السكربتات - **بعد التطبيق**
- [ ] ⏸️ إضافة إلى CI/CD - **اختياري بعد الاختبار**

---

## 6. 🔍 Testing Guide

### أ) اختبار Parity Check Script

```bash
# Test 1: Run parity check
npm run check:routes-parity

# Expected: Should generate reports/routes_parity_report.csv
# Expected: Should show summary in console
# Expected: Exit code 0 if no user-facing operations missing
# Expected: Exit code 1 if user-facing operations missing

# Test 2: Check CSV report
cat reports/routes_parity_report.csv

# Expected: Should contain all operations with classifications
```

### ب) اختبار Guard

```bash
# Test 1: Run guard directly
npm run guards:routes-parity

# Expected: Should output JSON with GuardResult
# Expected: Should list all issues (if any)
# Expected: Exit code 0 if no errors
# Expected: Exit code 1 if errors found

# Test 2: Run as part of meta guards
npm run guards:meta

# Expected: Should include G-ROUTES-PARITY in output
# Expected: Should show execution time
```

### ج) اختبار Integration

```bash
# Test 1: Verify scripts exist
npm run check:routes-parity --help 2>&1 | head -n 5
npm run guards:routes-parity --help 2>&1 | head -n 5

# Test 2: Verify imports
npx tsc --noEmit guards/META_GUARDS/guard-routes-parity.ts
npx tsc --noEmit scripts/check-routes-parity.ts

# Expected: No TypeScript errors
```

---

## 7. ⚠️ Notes

### Important Notes:

1. **Dependencies:**
   - `tsx` - متوفر بالفعل في `package.json` devDependencies
   - `yaml` - قد يحتاج إضافة (استخدم `js-yaml` أو `yaml`)
   - `glob` - قد يحتاج إضافة (استخدم `glob` package)

2. **File Structure:**
   - `scripts/check-routes-parity.ts` - ✅ موجود
   - `guards/META_GUARDS/guard-routes-parity.ts` - ✅ موجود
   - `reports/` - سيتم إنشاؤه تلقائياً

3. **Performance:**
   - المتوقع: ~1-3 ثواني للملفات الحالية
   - مع نمو OpenAPI: قد يحتاج تحسين

---

## ✅ الخلاصة

### جاهز للتطبيق:

1. ✅ **Parity Check Script** - `scripts/check-routes-parity.ts` ✅
2. ✅ **Guard Structure** - `guards/META_GUARDS/guard-routes-parity.ts` ✅
3. ✅ **Integration Proposals** - هذا الملف ✅

### في انتظار الموافقة:

1. ⏸️ إضافة scripts إلى `package.json`
2. ⏸️ تحديث `run_meta_guards.ts`
3. ⏸️ اختبار السكربتات

---

**تم إنشاء الاقتراحات بواسطة:** AI Agent (Auto) - Backend Routes & Contracts Governor  
**تاريخ الاقتراحات:** 2025-01-XX  
**الحالة:** ⚠️ **REVIEW_ONLY - DO NOT APPLY** (في انتظار الموافقة الصريحة)

