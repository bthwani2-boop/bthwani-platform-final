# Dashboards Directory

## 🎯 اللوحات الرئيسية المدمجة

تم دمج جميع اللوحات في **لوحتين رئيسيتين** لتبسيط الهيكل والحوكمة:

### 1. **HUB_DASH_GOV_PLATFORM** - لوحة الحوكمة والمنصة
تدمج: إدارة المنصة + SSoT + الصلاحيات + الأمان + التدقيق + إعدادات عامة

**الملفات:**
- `HUB_DASH_GOV_PLATFORM_OpenAPI.yaml` (58 مسار، 62 عملية)
- `HUB_DASH_GOV_PLATFORM_SCREENS_CATALOG.csv` (22 شاشة)
- `HUB_DASH_GOV_PLATFORM_TRACEABILITY.csv` (62 تتبع)
- `HUB_DASH_GOV_PLATFORM_RUNTIME_VARS_CATALOG.json` (35 متغير)
- `HUB_DASH_GOV_PLATFORM_README.md`

### 2. **HUB_DASH_TECH_XP** - لوحة التقنية والتجربة
تدمج: إدارة الصفحة + المطورين + التقنية + تجارب المستخدم

**الملفات:**
- `HUB_DASH_TECH_XP_OpenAPI.yaml` (52 مسار، 56 عملية)
- `HUB_DASH_TECH_XP_SCREENS_CATALOG.csv` (18 شاشة)
- `HUB_DASH_TECH_XP_TRACEABILITY.csv` (56 تتبع)
- `HUB_DASH_TECH_XP_RUNTIME_VARS_CATALOG.json` (28 متغير)
- `HUB_DASH_TECH_XP_README.md`

---

Each subfolder (`admin/`, `bi/`, `finance/`, etc.) contains a `SCREENS_CATALOG.csv` describing widgets, tabs, and flows for that board. The `guards/` folder stores YAML guard definitions enforced by CI.

## 📚 Documentation

- **[DASHBOARD_ARCHITECTURE_DETAILED.md](./DASHBOARD_ARCHITECTURE_DETAILED.md)** - ✅ **الوثيقة المعتمدة** - شرح شامل ومفصل لجميع مكونات لوحة التحكم الرئيسية (845 سطر)
- **[dashboards/_shared/README.md](./_shared/README.md)** - المكونات المشتركة والقضبان
- **[dashboards/_lofi/optionC/README.md](./_lofi/optionC/README.md)** - Hub Grid Implementation

## Screen Catalog Fields

- `surface_id` / `screen_id`: unique identifiers used in traces and explainar outputs.
- `service_code`: ties the dashboard view to backend services and OAS operations.
- `rbac_role`: required role/capability for viewing or acting on the data.
- `kpi`, `notes`, or other custom columns capture metrics and governance context.

## Guard Files

- `dashboards/guards/guards.yml`: declarative guard settings referenced by `.github/workflows/gates.yml`.
- `dashboards/guards/hard_gates.yml`: non-negotiable guard thresholds.

## Workflow

1. Update the relevant `SCREENS_CATALOG.csv` when adding or modifying dashboards.
2. Sync traces (`traces/TRACE_TABLE.csv`) for any new surface actions.
3. Refresh explainar docs (`python scripts/generate_explainar.py`) to keep OAS ↔ dashboard linkage.
4. Adjust guard files when KPIs or enforcement levels change.

For the global view of how dashboards link to services and guards, see `docs/ARCHITECTURE.md` and `docs/Guidancefiles/DASHBOARDS_OVERVIEW.mdc`.
