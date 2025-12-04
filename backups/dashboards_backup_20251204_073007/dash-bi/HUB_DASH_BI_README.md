# Business Intelligence Dashboard / لوحة ذكاء الأعمال

## Description / الوصف

Advanced analytics, reporting, and data insights dashboard across all platform services (DSH, WLT, ARB, KNZ, SND, KWD, AMN, ESF, MRF). Provides executive summaries, service-level metrics, financial overviews, cross-service analytics, and comprehensive data management for data-driven decision making.

لوحة تحليلات وتقارير متقدمة ورؤى بيانات عبر جميع خدمات المنصة. توفر ملخصات تنفيذية ومؤشرات على مستوى الخدمة ونظرة عامة مالية وتحليلات عبر الخدمات وإدارة بيانات شاملة لاتخاذ قرارات مدفوعة بالبيانات.

## Files / الملفات

- `HUB_DASH_BI_OpenAPI.yaml` - API specifications (50+ operations, comprehensive analytics and data management endpoints)
- `HUB_DASH_BI_SCREENS_CATALOG.csv` - Screen definitions (40+ screens, comprehensive BI and data management features)
- `HUB_DASH_BI_TRACEABILITY.csv` - Traceability matrix (65+ traces, complete analytics and data operations linking)
- `HUB_DASH_BI_RUNTIME_VARS_CATALOG.json` - Runtime configuration (17 variables, BI behavior control)

## Services / الخدمات

All platform services: DSH, WLT, ARB, KNZ, SND, KWD, AMN, ESF, MRF

## Tags / العلامات

DASH-BI

## Architecture / الهيكل

This dashboard is part of the BThwani Platform's comprehensive dashboard system, providing advanced business intelligence and analytics capabilities. It integrates with all platform services to provide unified analytics, reporting, insights, and data management.

هذه اللوحة جزء من نظام لوحات التحكم الشامل في منصة بثواني، وتوفر قدرات ذكاء أعمال وتحليلات متقدمة. تدمج مع جميع خدمات المنصة لتوفير تحليلات وتقارير ورؤى وإدارة بيانات موحدة.

## Key Screens / الشاشات الرئيسية

### Executive Summary / الملخص التنفيذي
- **DASH_BI_EXEC_SUMMARY** - Platform-wide KPIs and high-level metrics
- Executive dashboard with total orders, revenue, active users
- Trend analysis (week-over-week, month-over-month, year-over-year)
- Service health monitoring
- Revenue and growth forecasting

### Service Metrics / مؤشرات الخدمات
- **DASH_BI_SERVICE_METRICS** - KPIs for all platform services
- Service-level performance metrics
- Service comparison and trends
- Service health indicators

### Service Analytics / تحليلات الخدمة
- **DASH_BI_SERVICE_ANALYTICS** - Detailed analytics for specific services
- Deep-dive analytics per service (DSH, WLT, ARB, KNZ, SND, KWD, AMN, ESF, MRF)
- Service-specific KPIs and metrics
- Performance trends and analysis

### Financial Overview / النظرة المالية
- **DASH_BI_FINANCIAL_OVERVIEW** - Financial metrics and overview
- Total platform revenue
- Revenue by service breakdown
- Financial trends and forecasts

### Revenue Analysis / تحليل الإيرادات
- **DASH_BI_FINANCIAL_REVENUE** - Revenue analysis by service
- Revenue breakdown by service
- Commission and fee analysis
- Revenue trends and projections

### Settlement Analytics / تحليلات التسويات
- **DASH_BI_FINANCIAL_SETTLEMENTS** - Settlement and payout analytics
- Settlement batch volume and processing time
- Partner payout trends
- Bank reconciliation status

### Cross-Service Analytics / تحليلات عبر الخدمات
- **DASH_BI_CROSS_SERVICE** - Analytics across all services
- Platform-wide metrics
- Service comparison
- Operational efficiency analysis

### User Journey / رحلة المستخدم
- **DASH_BI_USER_JOURNEY** - User journey analysis across services
- User engagement metrics
- Service adoption rates
- Cross-service usage patterns
- User retention and churn analysis

### Expansion & Growth / التوسع والنمو
- **DASH_BI_EXPANSION_GROWTH** - Growth rates, market trends, expansion opportunities
- Growth rate analysis by service and region
- Market trend identification
- Expansion opportunity scoring
- Investment recommendations

- **DASH_BI_EXPANSION_GEOGRAPHIC** - Geographic expansion analytics
- Regional performance analysis
- Geographic expansion opportunities
- Density analysis and market saturation
- Heatmap visualization

- **DASH_BI_MARKET_OPPORTUNITY** - Market opportunity analysis
- New market identification
- Promising sector analysis
- Growth point discovery
- Market entry strategies

### Market Analysis / تحليل السوق
- **DASH_BI_MARKET_COMPETITION** - Competition analysis
- Market share analysis
- Performance comparison with competitors
- Competitive strengths and weaknesses
- Competitive positioning

- **DASH_BI_MARKET_SEGMENTATION** - Market segmentation
- Customer segment identification
- Purchasing behavior analysis
- Preference mapping
- Segment targeting strategies

### Profitability Analysis / تحليل الربحية
- **DASH_BI_PROFITABILITY_ANALYSIS** - Profitability analysis
- Profit margin analysis by service
- Profitability trends
- Break-even analysis
- Profitability optimization insights

- **DASH_BI_COST_ANALYSIS** - Cost analysis
- Operational cost breakdown
- Cost per transaction analysis
- Cost by service analysis
- Cost optimization opportunities

- **DASH_BI_ROI_ANALYSIS** - ROI analysis
- Return on investment for projects
- ROI by service
- Investment analysis and recommendations
- ROI optimization strategies

### Customer Analytics / تحليلات العملاء
- **DASH_BI_CUSTOMER_ANALYTICS** - Customer analytics
- Customer behavior analysis
- Usage pattern identification
- Engagement metrics
- Customer insights

- **DASH_BI_CUSTOMER_SEGMENTATION** - Customer segmentation
- Customer segment identification
- Value by segment analysis
- Segment behavior patterns
- Segment targeting strategies

- **DASH_BI_CUSTOMER_LTV** - Customer lifetime value (LTV)
- LTV calculations
- LTV trends analysis
- LTV optimization insights
- LTV by segment

- **DASH_BI_CUSTOMER_CHURN** - Customer churn analysis
- Churn rate tracking
- Churn reason analysis
- Retention strategies
- At-risk customer identification

### Risk Analysis / تحليل المخاطر
- **DASH_BI_RISK_ANALYSIS** - Comprehensive risk analysis
- Financial and operational risk assessment
- Risk mitigation strategies
- Risk scoring and prioritization
- Risk monitoring

- **DASH_BI_FINANCIAL_RISK** - Financial risk analysis
- Credit risk assessment
- Liquidity risk analysis
- Settlement risk evaluation
- Financial risk mitigation

- **DASH_BI_OPERATIONAL_RISK** - Operational risk analysis
- SLA risk assessment
- Service risk evaluation
- Operational risk mitigation
- Risk monitoring and alerts

### Operational Efficiency / الكفاءة التشغيلية
- **DASH_BI_OPERATIONAL_EFFICIENCY** - Operational efficiency analysis
- Operational efficiency metrics
- Resource utilization analysis
- Performance optimization insights
- Efficiency improvement recommendations

- **DASH_BI_SLA_COMPLIANCE** - SLA compliance analysis
- SLA compliance rates
- SLA violation tracking
- Compliance improvement insights
- SLA performance trends

- **DASH_BI_RESOURCE_UTILIZATION** - Resource utilization analysis
- Infrastructure usage analysis
- Server load monitoring
- Database performance
- Resource optimization recommendations

### Forecasting & Planning / التنبؤ والتخطيط
- **DASH_BI_FORECAST_REVENUE** - Revenue forecasts
- Revenue projections (1 month, 3 months, 6 months, 1 year)
- Revenue scenarios (optimistic, realistic, pessimistic)
- Budget planning support
- Revenue forecasting accuracy

- **DASH_BI_FORECAST_GROWTH** - Growth forecasts
- Growth projections by service
- Expected growth rates
- Growth scenarios
- Growth planning support

- **DASH_BI_FORECAST_DEMAND** - Demand forecasts
- Demand projections
- Demand pattern analysis
- Capacity planning support
- Demand forecasting accuracy

### Strategic Planning / التخطيط الاستراتيجي
- **DASH_BI_STRATEGIC_PLANNING** - Strategic planning dashboard
- Strategic objectives tracking
- Strategic KPIs monitoring
- Progress tracking
- Strategic goal alignment

- **DASH_BI_STRATEGIC_SCENARIOS** - Strategic scenarios
- What-if scenario analysis
- Sensitivity analysis
- Scenario planning
- Strategic decision support

### Widgets & Dashboards / الويدجت واللوحات
- **DASH_BI_WIDGET_CHART** - Widget chart data
- Chart data for specific BI widgets
- Multiple chart types (line, bar, pie, area)
- Time period filtering

- **DASH_BI_DASHBOARDS** - BI dashboards management
- List published dashboards
- View dashboard details with widget layout
- Dashboard metadata

### Alerts / التنبيهات
- **DASH_BI_ALERTS** - BI alerts management
- Create, update, and list BI alerts
- Alert threshold configuration
- Alert delivery settings

### Data Exports / تصدير البيانات
- **DASH_BI_EXPORTS** - Data export management
- Create asynchronous export jobs
- Track export job status
- Download export results

### Metrics & Queries / المقاييس والاستعلامات
- **DASH_BI_METRICS** - BI metrics
- Summary metric cards
- Metric trends
- Analytics scope selection

- **DASH_BI_QUERIES** - BI queries management
- List saved analytic queries
- Run saved or ad-hoc queries
- Query results preview

### Reports Management / إدارة التقارير
- **DASH_BI_REPORTS_MANAGE** - Scheduled BI reports
- List scheduled reports
- Create new scheduled reports
- Report delivery settings

### DLS KPIs / مؤشرات DLS
- **DASH_BI_DLS_KPIS** - DLS service KPIs
- Orders per day
- Cancellation rate
- Average ETA
- Revenue metrics

### Reports Export / تصدير التقارير
- **DASH_BI_REPORTS_EXPORT** - Custom report export
- Export formats: CSV, Excel, JSON, PDF
- Custom report generation
- Scheduled exports

## Development / التطوير

- All API operations are defined in the OpenAPI specification (50+ operations)
- Screen flows are documented in the SCREENS_CATALOG (40+ screens)
- Runtime configuration is managed through RUNTIME_VARS_CATALOG (17 variables)
- Traceability ensures proper linking between UI and backend operations (65+ traces)

جميع عمليات API معرّفة في مواصفات OpenAPI (50+ عملية) والشاشات موثقة في SCREENS_CATALOG (40+ شاشة) وإعدادات وقت التشغيل مدارة من خلال RUNTIME_VARS_CATALOG (17 متغير) والتتبع يضمن الربط الصحيح بين الواجهة والخلفية (65+ تتبع).

## Security & Guards / الأمان والحماية

- **RBAC**: Role-based access control (bi role required for all screens)
- **Privacy**: All PII masked in analytics and reports (G-PRIVACY-EXPORT guard)
- **Step-Up**: Required for unmasked exports and sensitive financial data
- **Audit Logging**: All BI access and export actions logged with full context
- **Data Retention**: Analytics data retained per entity retention policies

## Runtime Variables / متغيرات وقت التشغيل

### Core Variables / المتغيرات الأساسية
- `VAR_BI_DATA_REFRESH_INTERVAL_MIN` - Data refresh interval (default: 15 minutes)
- `VAR_BI_EXPORT_MASKING_ENABLED` - Export masking flag (default: true)
- `VAR_BI_RETENTION_DAYS` - Analytics data retention (default: 365 days)
- `VAR_BI_STEP_UP_REQUIRED_EXPORT` - Step-Up requirement for unmasked exports
- `VAR_BI_FORECAST_ENABLED` - Forecasting and predictive analytics
- `VAR_BI_CROSS_SERVICE_ANALYTICS_ENABLED` - Cross-service analytics features
- `VAR_BI_USER_JOURNEY_ENABLED` - User journey analysis
- `VAR_BI_EXPORT_FORMATS` - Available export formats
- `VAR_BI_AUDIT_LOG_EXPORTS` - Audit log all export actions
- `VAR_BI_PRIVACY_EXPORT_GUARD_ENABLED` - G-PRIVACY-EXPORT guard

### Advanced Analytics Variables / متغيرات التحليلات المتقدمة
- `VAR_BI_EXPANSION_ANALYTICS_ENABLED` - Expansion and growth analytics
- `VAR_BI_MARKET_ANALYTICS_ENABLED` - Market and competition analytics
- `VAR_BI_PROFITABILITY_ANALYTICS_ENABLED` - Profitability and cost analytics
- `VAR_BI_CUSTOMER_ANALYTICS_ENABLED` - Advanced customer analytics
- `VAR_BI_RISK_ANALYTICS_ENABLED` - Risk analysis
- `VAR_BI_OPERATIONAL_ANALYTICS_ENABLED` - Operational efficiency analytics
- `VAR_BI_STRATEGIC_PLANNING_ENABLED` - Strategic planning and scenarios

All runtime variables are documented in `HUB_DASH_BI_RUNTIME_VARS_CATALOG.json`.

## Features & Capabilities / الميزات والقدرات

### Executive Summary
- Platform KPIs (total orders, revenue, active users)
- Trend analysis (week-over-week, month-over-month, year-over-year)
- Service health monitoring
- Revenue and growth forecasting

### Service-Level Metrics
- DSH Analytics: Order volume, partner performance, SLA compliance
- WLT Analytics: Transaction volume, settlements, payouts
- ARB Analytics: Booking volume, escrow, dispute resolution
- Other Services: KNZ, KWD, AMN, ESF, MRF, SND metrics

### Financial Analytics
- Revenue analysis by service, trends, forecasts
- Settlement analytics (batch volume, processing time)
- Financial forecasting (revenue projections, cash flow analysis)
- Budget tracking (budget vs. actual comparisons)

### Cross-Service Analytics
- User journey analysis (engagement across services)
- Operational efficiency (platform-wide SLA compliance)
- Cost analysis (cost per transaction, resource utilization)
- Trend analysis (cross-service usage patterns)

### Data Export & Reporting
- Export formats: CSV, Excel, JSON, PDF
- Privacy controls (all exports masked by default)
- Step-Up required for unmasked exports
- Audit logging for all export actions
- Data retention compliance

## Advanced Analytics for Management Decisions / تحليلات متقدمة لقرارات الإدارة

### Expansion & Growth Analytics / تحليلات التوسع والنمو
- **Growth Rate Analysis**: Track growth rates by service, region, and time period
- **Market Trend Identification**: Identify emerging trends and market shifts
- **Expansion Opportunity Scoring**: Score and prioritize expansion opportunities
- **Geographic Expansion**: Analyze regional performance and expansion potential
- **Market Opportunity Discovery**: Identify new markets and promising sectors
- **Investment Recommendations**: Data-driven investment recommendations for expansion

### Market & Competition Analysis / تحليل السوق والمنافسة
- **Market Share Analysis**: Track market share and competitive positioning
- **Performance Comparison**: Compare performance with competitors
- **Competitive Intelligence**: Analyze competitive strengths and weaknesses
- **Market Segmentation**: Identify and analyze market segments
- **Competitive Strategy**: Support competitive strategy development

### Profitability & Cost Analysis / تحليل الربحية والتكاليف
- **Profit Margin Analysis**: Analyze profit margins by service and region
- **Cost Breakdown**: Detailed cost analysis and cost optimization opportunities
- **ROI Analysis**: Return on investment analysis for projects and services
- **Break-Even Analysis**: Break-even point analysis and optimization
- **Profitability Optimization**: Insights for improving profitability

### Customer Analytics / تحليلات العملاء
- **Customer Segmentation**: Advanced customer segmentation and analysis
- **Lifetime Value (LTV)**: Calculate and optimize customer lifetime value
- **Churn Analysis**: Identify churn patterns and retention strategies
- **Customer Behavior**: Analyze customer behavior and preferences
- **Engagement Metrics**: Track customer engagement across services

### Risk Management / إدارة المخاطر
- **Comprehensive Risk Analysis**: Financial and operational risk assessment
- **Risk Scoring**: Risk scoring and prioritization
- **Mitigation Strategies**: Risk mitigation strategy recommendations
- **Risk Monitoring**: Continuous risk monitoring and alerts
- **Financial Risk**: Credit, liquidity, and settlement risk analysis
- **Operational Risk**: SLA, service, and operational risk evaluation

### Operational Efficiency / الكفاءة التشغيلية
- **Efficiency Metrics**: Track operational efficiency across services
- **Resource Utilization**: Monitor and optimize resource utilization
- **SLA Compliance**: Track SLA compliance and identify improvement opportunities
- **Performance Optimization**: Identify performance optimization opportunities
- **Capacity Planning**: Support capacity planning decisions

### Forecasting & Strategic Planning / التنبؤ والتخطيط الاستراتيجي
- **Revenue Forecasting**: Multi-scenario revenue forecasting
- **Growth Forecasting**: Growth projections and scenarios
- **Demand Forecasting**: Demand projections and capacity planning
- **Strategic Planning**: Strategic objectives tracking and progress monitoring
- **Scenario Analysis**: What-if scenario analysis and sensitivity analysis
- **Strategic Decision Support**: Data-driven support for strategic decisions

## Management Decision Support / دعم قرارات الإدارة

### Expansion Decisions / قرارات التوسع
- **Where to Expand**: Geographic expansion recommendations
- **When to Expand**: Timing recommendations based on market conditions
- **How to Expand**: Expansion strategy recommendations
- **Investment Prioritization**: Prioritize expansion investments
- **Risk Assessment**: Assess expansion risks and mitigation strategies

### Strategic Planning / التخطيط الاستراتيجي
- **Goal Setting**: Data-driven goal setting and tracking
- **Scenario Planning**: Multiple scenario analysis for strategic planning
- **Resource Allocation**: Optimize resource allocation across services
- **Performance Tracking**: Track progress toward strategic objectives
- **Decision Support**: Comprehensive data for strategic decision making

### Financial Planning / التخطيط المالي
- **Budget Planning**: Revenue and cost forecasting for budget planning
- **Investment Analysis**: ROI analysis for investment decisions
- **Profitability Optimization**: Identify opportunities to improve profitability
- **Financial Risk Management**: Manage financial risks effectively
- **Cash Flow Planning**: Support cash flow planning and management

### Operational Optimization / تحسين العمليات
- **Efficiency Improvement**: Identify and implement efficiency improvements
- **Resource Optimization**: Optimize resource utilization
- **SLA Management**: Improve SLA compliance and performance
- **Capacity Planning**: Plan capacity based on demand forecasts
- **Cost Optimization**: Reduce operational costs while maintaining quality

## Merged Features / الميزات المدمجة

This dashboard combines Business Intelligence (BI) analytics with Data & Analytics management features:

- **Analytics & Reporting**: Executive summaries, service metrics, financial analysis, forecasting
- **Data Management**: Widgets, dashboards, queries, metrics, alerts
- **Export & Reports**: Data exports, scheduled reports, custom report generation
- **Service Integration**: DLS KPIs and service-specific analytics

هذه اللوحة تجمع بين تحليلات ذكاء الأعمال (BI) وميزات إدارة البيانات والتحليلات:

- **التحليلات والتقارير**: الملخصات التنفيذية، مؤشرات الخدمات، التحليل المالي، التنبؤ
- **إدارة البيانات**: الويدجت، اللوحات، الاستعلامات، المقاييس، التنبيهات
- **التصدير والتقارير**: تصدير البيانات، التقارير المجدولة، إنشاء تقارير مخصصة
- **تكامل الخدمات**: مؤشرات DLS والتحليلات الخاصة بالخدمات

