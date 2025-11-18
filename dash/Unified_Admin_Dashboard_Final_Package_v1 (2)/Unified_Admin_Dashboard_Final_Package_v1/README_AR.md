# الحزمة النهائية — لوحة التحكم الموحَّدة
الإصدار: v1.0 • التاريخ: 2025-10-30

هذه حزمة وثائق وتقنيات محايدة المزوّد وقابلة للنقل. لا تحتوي كودًا تنفيذيًا. لا تغيّر بنية أي منصة.
يمكن تطبيقها كما هي على منصّات متعددة ثم ربط الـAdapters محليًا.

## المحتويات العليا
- C4/* — مخططات C4: سياق، حاويات، مكوّنات للواجهة والخلفية، ونشر.
- SPECS/* — مواصفات واجهة المستخدم لكل Suite وHub.
- GOVERNANCE/* — سياسات Gates/Evidence/Decisions.
- SECURITY/* — MFA/Step-Up، Webhook توقيع، Idempotency.
- VARS/* — فهرس المتغيرات التشغيلية.
- ACCESS/* — RBAC/ABAC ومصفوفات الصلاحيات.
- OPERATIONS/* — Runbooks، Telemetry، Exports، Rollback، مسار نشر.
- ACCEPTANCE/* — معايير القبول، NFR، i18n.
- PORTABILITY_NOTES.md — ملاحظات القابلية للنقل.

## مبادئ
- Overrides هرمية: Subcategory > Category > Region > Global.
- Wallet=Ledger داخلي. الصرف بنكي فقط بتوقيعين وأثر تدقيقي.
- Step-Up MFA للتغييرات الواسعة/المالية/Brand Tokens.
- Evidence + Gates قبل أي نشر. Rollback خلال 24 ساعة.
