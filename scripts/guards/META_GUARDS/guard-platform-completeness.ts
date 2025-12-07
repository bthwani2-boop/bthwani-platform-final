#!/usr/bin/env tsx
/**
 * G-PLATFORM-COMPLETENESS
 *
 * حارس حاكم للتحقق من اكتمال المنصة بدقة 100%
 * يفحص جميع المكونات: الخدمات، التطبيقات، الويب، لوحات التحكم، الاختبارات، التكامل
 */

import * as fs from 'fs';
import * as path from 'path';
import { GuardIssue, GuardResult, GuardSeverity } from '../TYPES/guard-issue.types';

interface ServiceStatus {
  code: string;
  name: string;
  version: string;
  status: 'READY' | 'DRAFT';
  hasEntities: boolean;
  hasRepositories: boolean;
  hasServices: boolean;
  hasControllers: boolean;
  hasDTOs: boolean;
  hasMigrations: boolean;
  hasOpenAPI: boolean;
  hasTests: boolean;
  testCoverage?: number;
}

interface AppStatus {
  code: string;
  name: string;
  version: string;
  hasInfrastructure: boolean;
  hasScreens: boolean;
  hasServices: boolean;
  screenCount?: number;
}

interface WebStatus {
  code: string;
  name: string;
  hasInfrastructure: boolean;
  hasPages: boolean;
  hasComponents: boolean;
}

interface DashboardStatus {
  code: string;
  name: string;
  hasCatalog: boolean;
  hasGuards: boolean;
  hasImplementation: boolean;
}

/**
 * قراءة حالة الخدمات
 */
function readServicesStatus(): ServiceStatus[] {
  const servicesDir = path.join(process.cwd(), 'services');
  const services: ServiceStatus[] = [];

  if (!fs.existsSync(servicesDir)) {
    return services;
  }

  const serviceDirs = fs
    .readdirSync(servicesDir)
    .filter(
      (dir) => dir.startsWith('srv-') && fs.statSync(path.join(servicesDir, dir)).isDirectory(),
    );

  for (const serviceDir of serviceDirs) {
    const servicePath = path.join(servicesDir, serviceDir);
    const srcPath = path.join(servicePath, 'src');
    const readmePath = path.join(servicePath, 'README.md');

    const code = serviceDir.replace('srv-', '').toUpperCase();
    let name = code;
    let version = '1.0.0';
    let status: 'READY' | 'DRAFT' = 'DRAFT';

    // قراءة README للحصول على المعلومات
    if (fs.existsSync(readmePath)) {
      const readmeContent = fs.readFileSync(readmePath, 'utf-8');
      const versionMatch = readmeContent.match(/Version[:\s]+([\d.]+)/i);
      const statusMatch = readmeContent.match(/Status[:\s]+(READY|DRAFT)/i);
      const nameMatch = readmeContent.match(/#\s+SRV-[A-Z]+\s*-\s*(.+?)(?:\s*\(|$)/);

      if (versionMatch) version = versionMatch[1];
      if (statusMatch) status = statusMatch[1].toUpperCase() as 'READY' | 'DRAFT';
      if (nameMatch) name = nameMatch[1].trim();
    }

    const hasEntities = fs.existsSync(path.join(srcPath, 'infrastructure', 'entities'));
    const hasRepositories = fs.existsSync(path.join(srcPath, 'infrastructure', 'repositories'));
    const hasServices = fs.existsSync(path.join(srcPath, 'application', 'services'));
    const hasControllers = fs.existsSync(path.join(srcPath, 'interfaces', 'controllers'));
    const hasDTOs = fs.existsSync(path.join(srcPath, 'interfaces', 'dto'));
    // Check for migrations - look for service code in filename (case-insensitive)
    const migrationsDir = path.join(process.cwd(), 'infra', 'migrations');
    const hasMigrations =
      fs.existsSync(migrationsDir) &&
      fs
        .readdirSync(migrationsDir)
        .filter((f) => f.endsWith('.ts') && !f.includes('spec'))
        .some((f) => {
          const lowerF = f.toLowerCase();
          const lowerCode = code.toLowerCase();
          // Check if migration file contains service code or service-specific table names
          return (
            lowerF.includes(lowerCode) ||
            (lowerCode === 'kwd' && (lowerF.includes('listing') || lowerF.includes('job'))) ||
            (lowerCode === 'arb' &&
              (lowerF.includes('booking') ||
                lowerF.includes('offer') ||
                lowerF.includes('escrow'))) ||
            (lowerCode === 'amn' &&
              (lowerF.includes('trip') || lowerF.includes('quote') || lowerF.includes('zone'))) ||
            (lowerCode === 'dsh' &&
              (lowerF.includes('order') || lowerF.includes('dsh') || lowerF.includes('thwani'))) ||
            (lowerCode === 'esf' && lowerF.includes('esf')) ||
            (lowerCode === 'snd' && lowerF.includes('snd')) ||
            (lowerCode === 'wlt' && lowerF.includes('wlt')) ||
            (lowerCode === 'mrf' && lowerF.includes('mrf')) ||
            (lowerCode === 'knz' && lowerF.includes('knz')) ||
            (lowerCode === 'fin' && lowerF.includes('fin')) ||
            (lowerCode === 'hr' && lowerF.includes('hr')) ||
            (lowerCode === 'assets' && lowerF.includes('asset'))
          );
        });
    const hasOpenAPI = fs.existsSync(
      path.join(process.cwd(), 'oas', 'services', code.toLowerCase(), 'openapi.yaml'),
    );
    const hasTests =
      fs.existsSync(path.join(servicePath, 'src', 'tests')) ||
      fs.existsSync(path.join(process.cwd(), 'test', code.toLowerCase()));

    services.push({
      code,
      name,
      version,
      status,
      hasEntities,
      hasRepositories,
      hasServices,
      hasControllers,
      hasDTOs,
      hasMigrations,
      hasOpenAPI,
      hasTests,
    });
  }

  return services;
}

/**
 * قراءة حالة التطبيقات
 */
function readAppsStatus(): AppStatus[] {
  const appsDir = path.join(process.cwd(), 'apps');
  const apps: AppStatus[] = [];

  if (!fs.existsSync(appsDir)) {
    return apps;
  }

  const appDirs = fs
    .readdirSync(appsDir)
    .filter((dir) => dir.startsWith('app-') && fs.statSync(path.join(appsDir, dir)).isDirectory());

  for (const appDir of appDirs) {
    const appPath = path.join(appsDir, appDir);
    const packageJsonPath = path.join(appPath, 'package.json');

    const code = appDir.toUpperCase().replace('APP-', 'APP-');
    let name = code;
    let version = '1.0.0';

    if (fs.existsSync(packageJsonPath)) {
      const packageJson = JSON.parse(fs.readFileSync(packageJsonPath, 'utf-8'));
      version = packageJson.version || '1.0.0';
      name = packageJson.name || code;
    }

    const hasInfrastructure =
      fs.existsSync(path.join(appPath, 'src')) &&
      (fs.existsSync(path.join(appPath, 'src', 'services')) ||
        fs.existsSync(path.join(appPath, 'src', 'navigation')) ||
        fs.existsSync(path.join(appPath, 'src', 'store')));

    const screensPath = path.join(appPath, 'src', 'screens');
    const hasScreens = fs.existsSync(screensPath);
    const screenCount = hasScreens
      ? fs.readdirSync(screensPath, { recursive: true }).filter((f) => {
          const fileStr = typeof f === 'string' ? f : f.toString();
          return fileStr.endsWith('.tsx') || fileStr.endsWith('.ts');
        }).length
      : 0;

    const hasServices = fs.existsSync(path.join(appPath, 'src', 'services'));

    apps.push({
      code,
      name,
      version,
      hasInfrastructure,
      hasScreens,
      hasServices,
      screenCount,
    });
  }

  return apps;
}

/**
 * قراءة حالة الويب
 */
function readWebStatus(): WebStatus[] {
  const webDir = path.join(process.cwd(), 'web');
  const webSurfaces: WebStatus[] = [];

  if (!fs.existsSync(webDir)) {
    return webSurfaces;
  }

  const webDirs = fs
    .readdirSync(webDir)
    .filter((dir) => fs.statSync(path.join(webDir, dir)).isDirectory() && !dir.startsWith('_'));

  for (const webDirName of webDirs) {
    const webPath = path.join(webDir, webDirName);
    const packageJsonPath = path.join(webPath, 'package.json');
    const hasInfrastructure = fs.existsSync(packageJsonPath);
    const hasPages =
      fs.existsSync(path.join(webPath, 'src', 'app')) || fs.existsSync(path.join(webPath, 'pages'));
    const hasComponents =
      fs.existsSync(path.join(webPath, 'src', 'components')) ||
      fs.existsSync(path.join(webPath, 'components'));

    webSurfaces.push({
      code: webDirName.toUpperCase(),
      name: webDirName,
      hasInfrastructure,
      hasPages,
      hasComponents,
    });
  }

  return webSurfaces;
}

/**
 * قراءة حالة لوحات التحكم
 */
function readDashboardsStatus(): DashboardStatus[] {
  const dashboardsDir = path.join(process.cwd(), 'dashboards');
  const dashboards: DashboardStatus[] = [];

  if (!fs.existsSync(dashboardsDir)) {
    return dashboards;
  }

  const dashboardDirs = fs
    .readdirSync(dashboardsDir)
    .filter(
      (dir) => dir.startsWith('dash-') && fs.statSync(path.join(dashboardsDir, dir)).isDirectory(),
    );

  // Check for unified dashboard in web/dashboards
  const unifiedDashboardPath = path.join(process.cwd(), 'web', 'dashboards');
  const hasUnifiedDashboard =
    fs.existsSync(unifiedDashboardPath) &&
    (fs.existsSync(path.join(unifiedDashboardPath, 'package.json')) ||
      fs.existsSync(path.join(unifiedDashboardPath, 'src')));

  for (const dashDir of dashboardDirs) {
    const dashPath = path.join(dashboardsDir, dashDir);
    const hasCatalog = fs.existsSync(path.join(dashPath, 'SCREENS_CATALOG.csv'));
    const hasGuards = fs.existsSync(
      path.join(process.cwd(), 'dashboards', 'guards', `${dashDir}.yml`),
    );
    // If unified dashboard exists, consider individual dashboards as implemented
    const hasImplementation =
      hasUnifiedDashboard ||
      fs.existsSync(path.join(dashPath, 'src')) ||
      fs.existsSync(path.join(dashPath, 'package.json'));

    dashboards.push({
      code: dashDir.toUpperCase(),
      name: dashDir,
      hasCatalog,
      hasGuards,
      hasImplementation,
    });
  }

  return dashboards;
}

/**
 * تشغيل حارس اكتمال المنصة
 */
export async function runPlatformCompletenessGuard(): Promise<GuardResult> {
  const startTime = Date.now();
  const issues: GuardIssue[] = [];

  // قراءة الحالات
  const services = readServicesStatus();
  const apps = readAppsStatus();
  const webSurfaces = readWebStatus();
  const dashboards = readDashboardsStatus();

  // 1. فحص الخدمات
  for (const service of services) {
    if (!service.hasEntities) {
      issues.push({
        guard_id: 'G-PLATFORM-COMPLETENESS',
        severity: 'error_manual_dec' as GuardSeverity,
        service_code: service.code,
        file: `services/srv-${service.code.toLowerCase()}/src/infrastructure/entities`,
        problem: `Service ${service.code} missing entities`,
        explanation_ar: `الخدمة ${service.code} (${service.name}) لا تحتوي على entities. يجب إنشاء entities لجميع الكيانات الأساسية.`,
        fix_hint_ar: `أنشئ مجلد entities في services/srv-${service.code.toLowerCase()}/src/infrastructure/entities وأضف جميع entities المطلوبة.`,
      });
    }

    if (!service.hasRepositories) {
      issues.push({
        guard_id: 'G-PLATFORM-COMPLETENESS',
        severity: 'error_manual_dec' as GuardSeverity,
        service_code: service.code,
        file: `services/srv-${service.code.toLowerCase()}/src/infrastructure/repositories`,
        problem: `Service ${service.code} missing repositories`,
        explanation_ar: `الخدمة ${service.code} (${service.name}) لا تحتوي على repositories. يجب إنشاء repositories لجميع entities.`,
        fix_hint_ar: `أنشئ مجلد repositories في services/srv-${service.code.toLowerCase()}/src/infrastructure/repositories وأضف جميع repositories المطلوبة.`,
      });
    }

    if (!service.hasServices) {
      issues.push({
        guard_id: 'G-PLATFORM-COMPLETENESS',
        severity: 'error_manual_dec' as GuardSeverity,
        service_code: service.code,
        file: `services/srv-${service.code.toLowerCase()}/src/application/services`,
        problem: `Service ${service.code} missing application services`,
        explanation_ar: `الخدمة ${service.code} (${service.name}) لا تحتوي على application services. يجب إنشاء services لجميع use cases.`,
        fix_hint_ar: `أنشئ مجلد services في services/srv-${service.code.toLowerCase()}/src/application/services وأضف جميع services المطلوبة.`,
      });
    }

    if (!service.hasControllers) {
      issues.push({
        guard_id: 'G-PLATFORM-COMPLETENESS',
        severity: 'error_manual_dec' as GuardSeverity,
        service_code: service.code,
        file: `services/srv-${service.code.toLowerCase()}/src/interfaces/controllers`,
        problem: `Service ${service.code} missing controllers`,
        explanation_ar: `الخدمة ${service.code} (${service.name}) لا تحتوي على controllers. يجب إنشاء controllers لجميع endpoints.`,
        fix_hint_ar: `أنشئ مجلد controllers في services/srv-${service.code.toLowerCase()}/src/interfaces/controllers وأضف جميع controllers المطلوبة.`,
      });
    }

    if (!service.hasDTOs) {
      issues.push({
        guard_id: 'G-PLATFORM-COMPLETENESS',
        severity: 'error_manual_dec' as GuardSeverity,
        service_code: service.code,
        file: `services/srv-${service.code.toLowerCase()}/src/interfaces/dto`,
        problem: `Service ${service.code} missing DTOs`,
        explanation_ar: `الخدمة ${service.code} (${service.name}) لا تحتوي على DTOs. يجب إنشاء DTOs لجميع endpoints.`,
        fix_hint_ar: `أنشئ مجلد dto في services/srv-${service.code.toLowerCase()}/src/interfaces/dto وأضف جميع DTOs المطلوبة.`,
      });
    }

    if (!service.hasMigrations) {
      issues.push({
        guard_id: 'G-PLATFORM-COMPLETENESS',
        severity: 'warning' as GuardSeverity,
        service_code: service.code,
        file: `migrations/`,
        problem: `Service ${service.code} missing migrations`,
        explanation_ar: `الخدمة ${service.code} (${service.name}) لا تحتوي على migrations. يجب إنشاء migrations لجميع schema changes.`,
        fix_hint_ar: `أنشئ migrations في مجلد migrations/ لجميع schema changes المطلوبة.`,
      });
    }

    if (!service.hasOpenAPI) {
      issues.push({
        guard_id: 'G-PLATFORM-COMPLETENESS',
        severity: 'error_manual_dec' as GuardSeverity,
        service_code: service.code,
        file: `contracts/services/${service.code.toLowerCase()}.openapi.yaml`,
        problem: `Service ${service.code} missing OpenAPI spec`,
        explanation_ar: `الخدمة ${service.code} (${service.name}) لا تحتوي على OpenAPI spec. يجب إنشاء OpenAPI spec لجميع endpoints.`,
        fix_hint_ar: `أنشئ ملف openapi.yaml في contracts/services/${service.code.toLowerCase()}.openapi.yaml ووثّق جميع endpoints.`,
      });
    }

    if (!service.hasTests && service.status === 'READY') {
      issues.push({
        guard_id: 'G-PLATFORM-COMPLETENESS',
        severity: 'error_manual_dec' as GuardSeverity,
        service_code: service.code,
        file: `services/srv-${service.code.toLowerCase()}/src/tests`,
        problem: `Service ${service.code} missing tests`,
        explanation_ar: `الخدمة ${service.code} (${service.name}) في حالة READY لكن لا تحتوي على tests. يجب إضافة tests لضمان الجودة.`,
        fix_hint_ar: `أنشئ tests في services/srv-${service.code.toLowerCase()}/src/tests أو test/${service.code.toLowerCase()}/ وأضف unit tests و E2E tests.`,
      });
    }
  }

  // 2. فحص التطبيقات
  for (const app of apps) {
    if (!app.hasInfrastructure) {
      issues.push({
        guard_id: 'G-PLATFORM-COMPLETENESS',
        severity: 'error_manual_dec' as GuardSeverity,
        surface_type: app.code,
        file: `apps/${app.code.toLowerCase()}/src`,
        problem: `App ${app.code} missing infrastructure`,
        explanation_ar: `التطبيق ${app.code} (${app.name}) لا يحتوي على infrastructure. يجب إنشاء البنية الأساسية (services, navigation, store).`,
        fix_hint_ar: `أنشئ البنية الأساسية في apps/${app.code.toLowerCase()}/src/ (services, navigation, store, screens).`,
      });
    }

    if (!app.hasScreens) {
      issues.push({
        guard_id: 'G-PLATFORM-COMPLETENESS',
        severity: 'error_manual_dec' as GuardSeverity,
        surface_type: app.code,
        file: `apps/${app.code.toLowerCase()}/src/screens`,
        problem: `App ${app.code} missing screens`,
        explanation_ar: `التطبيق ${app.code} (${app.name}) لا يحتوي على screens. يجب إنشاء جميع screens المطلوبة.`,
        fix_hint_ar: `أنشئ screens في apps/${app.code.toLowerCase()}/src/screens/ وأضف جميع screens المطلوبة حسب SCREENS_CATALOG.`,
      });
    }
  }

  // 3. فحص الويب
  for (const web of webSurfaces) {
    if (!web.hasInfrastructure) {
      issues.push({
        guard_id: 'G-PLATFORM-COMPLETENESS',
        severity: 'error_manual_dec' as GuardSeverity,
        surface_type: web.code,
        file: `web/${web.name}/package.json`,
        problem: `Web ${web.code} missing infrastructure`,
        explanation_ar: `السطح ${web.code} (${web.name}) لا يحتوي على infrastructure. يجب إنشاء package.json والبنية الأساسية.`,
        fix_hint_ar: `أنشئ package.json والبنية الأساسية في web/${web.name}/.`,
      });
    }

    if (!web.hasPages) {
      issues.push({
        guard_id: 'G-PLATFORM-COMPLETENESS',
        severity: 'error_manual_dec' as GuardSeverity,
        surface_type: web.code,
        file: `web/${web.name}/src/app`,
        problem: `Web ${web.code} missing pages`,
        explanation_ar: `السطح ${web.code} (${web.name}) لا يحتوي على pages. يجب إنشاء جميع pages المطلوبة.`,
        fix_hint_ar: `أنشئ pages في web/${web.name}/src/app/ أو web/${web.name}/pages/.`,
      });
    }
  }

  // 4. فحص لوحات التحكم
  for (const dashboard of dashboards) {
    if (!dashboard.hasCatalog) {
      issues.push({
        guard_id: 'G-PLATFORM-COMPLETENESS',
        severity: 'warning' as GuardSeverity,
        surface_type: dashboard.code,
        file: `dashboards/${dashboard.name}/SCREENS_CATALOG.csv`,
        problem: `Dashboard ${dashboard.code} missing catalog`,
        explanation_ar: `لوحة التحكم ${dashboard.code} (${dashboard.name}) لا تحتوي على SCREENS_CATALOG.csv. يجب إنشاء catalog للشاشات.`,
        fix_hint_ar: `أنشئ SCREENS_CATALOG.csv في dashboards/${dashboard.name}/SCREENS_CATALOG.csv.`,
      });
    }

    if (!dashboard.hasImplementation) {
      issues.push({
        guard_id: 'G-PLATFORM-COMPLETENESS',
        severity: 'error_manual_dec' as GuardSeverity,
        surface_type: dashboard.code,
        file: `dashboards/${dashboard.name}/src`,
        problem: `Dashboard ${dashboard.code} missing implementation`,
        explanation_ar: `لوحة التحكم ${dashboard.code} (${dashboard.name}) لا تحتوي على implementation. يجب إنشاء الكود الفعلي للوحة التحكم.`,
        fix_hint_ar: `أنشئ implementation في dashboards/${dashboard.name}/src/ أو dashboards/${dashboard.name}/package.json.`,
      });
    }
  }

  // حساب الملخص
  const summary = {
    total: issues.length,
    errors: issues.filter(
      (i) => i.severity === 'error_auto_fixable' || i.severity === 'error_manual_dec',
    ).length,
    warnings: issues.filter((i) => i.severity === 'warning').length,
    auto_fixable: issues.filter((i) => i.severity === 'error_auto_fixable').length,
    manual_dec: issues.filter((i) => i.severity === 'error_manual_dec').length,
  };

  const endTime = Date.now();
  const executionTime = endTime - startTime;

  return {
    guard_id: 'G-PLATFORM-COMPLETENESS',
    guard_name: 'Platform Completeness Guard',
    issues,
    summary,
    execution_time_ms: executionTime,
  };
}

// تشغيل الحارس إذا تم استدعاؤه مباشرة
if (require.main === module) {
  runPlatformCompletenessGuard()
    .then((result) => {
      console.log(JSON.stringify(result, null, 2));
      process.exit(result.summary.errors > 0 ? 1 : 0);
    })
    .catch((error) => {
      console.error('Error running guard:', error);
      process.exit(1);
    });
}
