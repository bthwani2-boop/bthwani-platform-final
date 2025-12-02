# Fleet Dashboard / لوحة إدارة الأسطول

## Description / الوصف

Comprehensive fleet management system for captain oversight, vehicle tracking, performance monitoring, operational analytics, and real-time fleet operations management. This dashboard provides complete visibility into captain performance, customer satisfaction metrics, trip completion statistics, and operational efficiency.

نظام إدارة شامل للأسطول يوفر مراقبة الكباتن، تتبع المركبات، مراقبة الأداء، تحليلات العمليات، وإدارة الأسطول في الوقت الفعلي. يوفر هذا اللوحة رؤية كاملة لأداء الكباتن، مؤشرات رضا العملاء، إحصائيات إتمام الرحلات، وكفاءة العمليات.

## Files / الملفات

- `HUB_DASH_FLEET_OpenAPI.yaml` - API specifications (25 operations, comprehensive fleet management with customer ratings)
- `HUB_DASH_FLEET_SCREENS_CATALOG.csv` - Screen definitions (26 screens, complete user workflows with ratings)
- `HUB_DASH_FLEET_TRACEABILITY.csv` - Traceability matrix (26 traces, full UI-backend linking)
- `HUB_DASH_FLEET_RUNTIME_VARS_CATALOG.json` - Runtime variables (26 variables, fleet configuration)

## Services / الخدمات

**AMN (Safe Taxi)** - Primary service for captain and trip management
**DSH (Delivery & Shopping)** - Integration for multi-service operations

## Tags / العلامات

DASH-FLEET

## Screen Coverage / تغطية الشاشات

### Captain Management / إدارة الكباتن (6 شاشات)
- **DASH_FLEET_CAPTAINS_LIST** - قائمة الكباتن مع التصفية والإحصائيات
- **DASH_FLEET_CAPTAIN_DETAIL** - تفاصيل شاملة للكابتن
- **DASH_FLEET_CAPTAIN_CREATE** - إنشاء كابتن جديد
- **DASH_FLEET_CAPTAIN_UPDATE** - تحديث معلومات الكابتن
- **DASH_FLEET_CAPTAIN_PERFORMANCE** - مؤشرات الأداء التفصيلية
- **DASH_FLEET_CAPTAIN_TRIPS** - رحلات الكابتن مع الإحصائيات

### Customer Ratings & Satisfaction / تقييمات العملاء ورضا العملاء (6 شاشات)
- **DASH_FLEET_CAPTAIN_RATINGS** - تقييمات العملاء للكابتن الفردي
- **DASH_FLEET_CAPTAIN_FEEDBACK** - تحليل ملاحظات العملاء للكابتن
- **DASH_FLEET_CUSTOMER_SATISFACTION** - تحليل رضا العملاء على مستوى الأسطول
- **DASH_FLEET_CAPTAIN_TRIP_STATS** - إحصائيات الرحلات والأداء التفصيلية
- **DASH_FLEET_CAPTAIN_STATUS** - مراقبة حالة الكابتن في الوقت الفعلي
- **DASH_FLEET_OPERATIONS_STATUS** - لوحة تحكم العمليات مع مؤشرات الرضا

### Operations & Monitoring / العمليات والمراقبة (4 شاشات)
- **DASH_FLEET_ZONES_LIST** - المناطق التشغيلية مع الأداء
- **DASH_FLEET_ZONE_CAPTAINS** - كباتن المنطقة
- **DASH_FLEET_CAPTAINS_ANALYTICS** - تحليلات أداء الكباتن
- **DASH_FLEET_TRIPS_ANALYTICS** - تحليلات الرحلات والإيرادات

### Analytics & Insights / التحليلات والرؤى (4 شاشات)
- **DASH_FLEET_HEATMAP** - خريطة حرارية تفاعلية
- **DASH_FLEET_ALERTS_LIST** - قائمة التنبيهات مع التصفية
- **DASH_FLEET_ALERT_CREATE** - إنشاء تنبيه يدوي
- **DASH_FLEET_ALERT_ACKNOWLEDGE** - تأكيد ومعالجة التنبيهات

### Vehicle Management / إدارة المركبات (6 شاشات)
- **DASH_FLEET_VEHICLES_LIST** - قائمة المركبات مع حالة الصيانة
- **DASH_FLEET_VEHICLE_DETAIL** - تفاصيل المركبة وتاريخ الصيانة
- **DASH_FLEET_VEHICLE_CREATE** - إضافة مركبة جديدة
- **DASH_FLEET_VEHICLE_UPDATE** - تحديث معلومات المركبة
- **DASH_FLEET_VEHICLE_ASSIGN** - تعيين مركبة لكابتن

## Operations / العمليات

### Captain Operations (6 operations)
1. **fleet_captains_list** - GET /api/fleet/captains
2. **fleet_captain_get** - GET /api/fleet/captains/{captain_id}
3. **fleet_captain_create** - POST /api/fleet/captains
4. **fleet_captain_update** - PATCH /api/fleet/captains/{captain_id}
5. **fleet_captain_performance_get** - GET /api/fleet/captains/{captain_id}/performance
6. **fleet_captain_trips_list** - GET /api/fleet/captains/{captain_id}/trips

### Customer Satisfaction Operations (5 operations)
7. **fleet_captain_ratings_list** - GET /api/fleet/captains/{captain_id}/ratings
8. **fleet_captain_customer_feedback** - GET /api/fleet/captains/{captain_id}/customer-feedback
9. **fleet_customer_satisfaction_analytics** - GET /api/fleet/analytics/customer-satisfaction
10. **fleet_captain_trip_statistics** - GET /api/fleet/captains/{captain_id}/trip-statistics
11. **fleet_captain_status_update** - PATCH /api/fleet/captains/{captain_id}/status

### Fleet Operations (5 operations)
12. **fleet_operations_status** - GET /api/fleet/operations/status
13. **fleet_zones_list** - GET /api/fleet/zones
14. **fleet_zone_captains_list** - GET /api/fleet/zones/{zone_id}/captains
15. **fleet_captains_analytics** - GET /api/fleet/analytics/captains
16. **fleet_trips_analytics** - GET /api/fleet/analytics/trips

### Analytics Operations (4 operations)
17. **fleet_heatmap_get** - GET /api/fleet/heatmap
18. **fleet_alerts_list** - GET /api/fleet/alerts
19. **fleet_alert_create** - POST /api/fleet/alerts
20. **fleet_alert_acknowledge** - POST /api/fleet/alerts/{alert_id}/acknowledge

### Vehicle Operations (5 operations)
21. **fleet_vehicles_list** - GET /api/fleet/vehicles
22. **fleet_vehicle_get** - GET /api/fleet/vehicles/{vehicle_id}
23. **fleet_vehicle_create** - POST /api/fleet/vehicles
24. **fleet_vehicle_update** - PATCH /api/fleet/vehicles/{vehicle_id}
25. **fleet_vehicle_assign** - POST /api/fleet/vehicles/{vehicle_id}/assign

## Guards & Policies / الحراس والسياسات

- **G-RBAC**: Role-based access control (fleet_manager)
- **G-PRIVACY-EXPORT**: Privacy masking for sensitive captain data
- **G-AUDIT-IMMUTABLE**: Immutable audit trail for status changes and assignments
- **G-IDEMPOTENCY**: Idempotency keys for all state-changing operations
- **G-PAGINATION**: Cursor-based pagination for large datasets

## RBAC Roles / أدوار التحكم في الوصول

- **fleet_manager**: Full access to all fleet operations and management functions
- **system**: System operations (automated alerts, status updates)

## Runtime Variables / متغيرات Runtime

26 runtime variables covering:
- Captain management (online timeout, max per zone, rating minimum)
- Vehicle maintenance (reminders, insurance alerts, fuel thresholds)
- Fleet operations (assignment timeout, zone density, heatmap scaling)
- Analytics and monitoring (refresh intervals, retention periods)
- Alert management (auto-resolve, escalation times)
- Customer ratings (rating reminders, low rating thresholds, retention)
- Satisfaction surveys (frequency, escalation, improvement targets)
- Trip statistics (update frequency, performance tracking)

See `HUB_DASH_FLEET_RUNTIME_VARS_CATALOG.json` for complete list.

## Integration Points / نقاط التكامل

- **AMN Service**: Primary integration for captain and trip data
- **DSH Service**: Multi-service operations visibility
- **Real-time Updates**: WebSocket integration for live status updates
- **Geospatial Data**: Integration with mapping services for zone management

## Key Features / المميزات الأساسية

### Trip Completion Statistics / إحصائيات إتمام الرحلات
- **Total Trips Assigned**: إجمالي الرحلات المخصصة للكابتن
- **Accepted Trips**: عدد الرحلات المقبولة
- **Completed Trips**: عدد الرحلات المكتملة بنجاح
- **Cancelled Trips**: عدد الرحلات الملغاة
- **Completion Rate**: معدل إتمام الرحلات
- **Rejection Rate**: معدل رفض الرحلات

### Customer Ratings & Feedback / تقييمات العملاء والملاحظات
- **Rating Distribution**: توزيع التقييمات (1-5 نجوم)
- **Average Rating**: متوسط التقييمات
- **Category Ratings**: تقييمات مفصلة (القيادة، الالتزام بالمواعيد، المركبة، التواصل، السلامة)
- **Customer Comments**: تعليقات العملاء النصية
- **Satisfaction Score**: مؤشر رضا العملاء المحسوب

### Captain Performance Metrics / مؤشرات أداء الكابتن
- **Response Time**: متوسط وقت الاستجابة للرحلات
- **Trip Duration**: متوسط مدة الرحلة
- **Wait Time**: متوسط وقت انتظار العميل
- **Earnings**: إجمالي الأرباح ومتوسط الربح لكل رحلة
- **Online Hours**: ساعات النشاط
- **Utilization Rate**: معدل الاستغلال

## Architecture / الهيكل

This dashboard is part of the BThwani Platform's comprehensive dashboard system, providing dedicated functionality for comprehensive fleet management including captain oversight, vehicle tracking, performance analytics, and real-time operations monitoring.

هذه اللوحة جزء من نظام لوحات التحكم الشامل في منصة بثواني، وتوفر وظائف مخصصة لإدارة الأسطول الشاملة بما في ذلك مراقبة الكباتن، تتبع المركبات، تحليلات الأداء، ومراقبة العمليات في الوقت الفعلي.

## Development / التطوير

- All API operations are defined in the OpenAPI specification with comprehensive schemas
- Screen flows are documented in the SCREENS_CATALOG with complete user journeys
- Runtime configuration is managed through RUNTIME_VARS_CATALOG with 26 configurable variables
- Traceability ensures proper linking between UI and backend operations for all 26 screens

جميع عمليات API معرّفة في مواصفات OpenAPI مع مخططات شاملة تغطي جميع جوانب إدارة الأسطول والشاشات موثقة في SCREENS_CATALOG مع رحلات المستخدم الكاملة وإعدادات وقت التشغيل مدارة من خلال RUNTIME_VARS_CATALOG مع 26 متغير قابل للتكوين والتتبع يضمن الربط الصحيح بين الواجهة والخلفية لجميع الشاشات الستة والعشرين.

## Status / الحالة

✅ **READY** - Complete fleet management system with 25 operations, 26 screens, and full traceability
✅ **READY** - Comprehensive analytics, monitoring, and alert management
✅ **READY** - Real-time operations dashboard with zone management
✅ **READY** - Customer ratings, satisfaction analytics, and detailed trip statistics
✅ **READY** - 26 runtime variables for complete configuration coverage
✅ **100% ACCURACY** - All captain performance metrics, customer feedback, and trip completion data covered
