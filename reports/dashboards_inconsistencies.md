# تقرير التناقضات - Dashboards Masters Intake

**التاريخ**: 2 ديسمبر 2025

**عدد المشاكل المكتشفة**: 2

---

## 1. service_code_mismatch

**الخطورة**: `MEDIUM`

**الوصف**: تعارض service_code بين UNIVERSE و OAS

**العناصر المتأثرة**: 411

**التوصية**: [TBD] يحتاج قرار بشري

---

## 2. is_from_openapi_contradiction

**الخطورة**: `LOW`

**الوصف**: جميع العمليات لديها is_from_openapi=False رغم وجود OpenAPI

**العناصر المتأثرة**: 411

**التوصية**: [REFINE] تصحيح إلى True

---

