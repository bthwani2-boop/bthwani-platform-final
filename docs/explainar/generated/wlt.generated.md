# WLT - بيانات مولدة

## مسارات OpenAPI

| method | path                                        | summary                                                              |
| ------ | ------------------------------------------- | -------------------------------------------------------------------- |
| POST   | /api/wlt/intents                            | إنشاء نية دفع جديدة لطلب تابع لخدمة DSH أو خدمة أخرى.                |
| GET    | /api/wlt/intents/{intent_id}                | استعلام حالة نية الدفع الحالية.                                      |
| POST   | /api/wlt/intents/{intent_id}/confirm        | تأكيد نية الدفع بعد رد مزود الدفع.                                   |
| POST   | /api/wlt/intents/{intent_id}/capture-adjust | تعديل قيمة الالتقاط بعد تغييرات في الطلب (مثل الاستبدال أو الإرجاع). |
| POST   | /api/wlt/inbound/refunds                    | Webhook لاستلام أحداث الاسترداد أو الـ chargeback من مزود الدفع.     |
| GET    | /wallet/accounts/{account_id}/balance       | استعلام رصيد حساب محفظة محدد.                                        |
| GET    | /wallet/accounts/{account_id}/transactions  | قائمة المعاملات المالية للحساب.                                      |
| POST   | /wallet/transfers                           | تحويل داخلي بين حسابات المحفظة.                                      |
| POST   | /wallet/holds                               | إنشاء حجز (escrow/hold) على حساب.                                     |
| POST   | /wallet/holds/{hold_id}/release             | إطلاق حجز إلى الرصيد أو حساب مستهدف.                                  |
| POST   | /pay/providers/{provider_code}/charge       | شحن عبر مقدم خدمة الدفع الخارجي.                                      |
| POST   | /pay/providers/{provider_code}/webhook      | Webhook لإشعارات مقدم الخدمة.                                         |
| GET    | /wallet/settlements                         | قائمة دفعات التسوية.                                                 |
| POST   | /wallet/settlements                         | إنشاء دفعة تسوية جديدة.                                               |
| POST   | /wallet/settlements/{batch_id}/approve      | الموافقة على دفعة تسوية (dual-sign).                                  |
| POST   | /wallet/exports/statements                  | تصدير بيانات مالية.                                                  |
| GET    | /wallet/partner/finance/overview            | نظرة عامة على الوضع المالي للشريك.                                    |
| GET    | /wallet/partner/ledger                      | دفتر الأستاذ للشريك.                                                  |
| GET    | /wallet/partner/settlements                 | قائمة تسويات الشريك.                                                 |
| GET    | /wallet/partner/settlements/{settlement_id} | تفاصيل تسوية شريك محدد.                                               |
| POST   | /wallet/partner/exports                     | تصدير تقرير مالي للشريك.                                              |
| GET    | /subscriptions/status                       | حالة الاشتراك الحالية للشريك.                                         |
| GET    | /subscriptions/plans                        | قائمة خطط الاشتراك المتاحة.                                           |
| POST   | /subscriptions/checkout                     | إتمام شراء اشتراك.                                                    |
| GET    | /wallet/cod/captains/{captain_id}/limits    | حدود COD للكابتن.                                                     |
| GET    | /wallet/admin/config                        | استرجاع إعدادات WLT.                                                  |
| PATCH  | /wallet/admin/config                        | تحديث إعدادات WLT.                                                    |
| POST   | /wallet/admin/config/publish                | نشر إعدادات مسودة.                                                    |
| POST   | /wallet/admin/config/rollback               | التراجع عن إعدادات منشورة.                                            |
| GET    | /wallet/support/accounts/{account_id}/snapshot | لقطة محجوبة للحساب للتشخيص.                                        |

_source_sha256: [TO_BE_GENERATED]_
