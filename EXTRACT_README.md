# استخراج بيانات OpenAPI من المصدر الخارجي

## التنفيذ

### الطريقة 1: Python مباشرة
```bash
python extract-now.py
```

### الطريقة 2: من مجلد scripts
```bash
python scripts/orchestrator/analysis/extract-final.py
```

### الطريقة 3: PowerShell
```powershell
powershell -ExecutionPolicy Bypass -File scripts/orchestrator/analysis/extract-openapi-data.ps1
```

## المخرجات

جميع الملفات ستُحفظ في: `registry/orchestrator/extracted/`

### الملفات المستخرجة:

1. **Operations** (~777 عملية)
   - `operations/operations.json`

2. **Paths** (~664 مسار)
   - `paths/paths.json`

3. **Schemas** (جميع نماذج البيانات)
   - `schemas/schemas.json`

4. **Service Mapping** (15+ خدمة)
   - `services/service-mapping.json`

5. **Tags** (جميع التصنيفات)
   - `tags/tags.json`

6. **API Contracts** (عقود منفصلة لكل خدمة)
   - `contracts/{service}.openapi.yaml`

7. **TypeScript Types**
   - `typescript/types.ts`

8. **API Clients**
   - `clients/{service}.client.ts`

9. **Documentation**
   - `docs/{operationId}.md`

10. **Test Scenarios**
    - `tests/scenarios.json`

## المتطلبات

- Python 3.7+
- مكتبة `pyyaml`: `pip install pyyaml`

## ملاحظات

- السكربت يستخدم المسار النسبي من موقع الملف
- تأكد من وجود ملف `ىىىىىىىىىىىىىىىىىىىىىىىىىىى/Master_OpenAPI.yaml`
- جميع الملفات ستُحفظ بتنسيق UTF-8
