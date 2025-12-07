# Pre-Deployment Validation Script

## نظرة عامة / Overview

سكريبت شامل ودقيق وعميق لفحص كل شيء في المنصة من أجل الإغلاق النهائي والنشر النهائي.

A comprehensive, accurate, and deep validation script for everything in the platform for final closure and deployment.

## الاستخدام / Usage

### Windows (PowerShell)

```powershell
# Full validation
.\scripts\pre-deployment-validation.ps1

# Quick validation (skip optional checks)
.\scripts\pre-deployment-validation.ps1 --quick

# Strict mode (fail on warnings)
.\scripts\pre-deployment-validation.ps1 --strict

# Skip specific phases
.\scripts\pre-deployment-validation.ps1 --skip-tests --skip-build

# Verbose output
.\scripts\pre-deployment-validation.ps1 --verbose
```

### Linux/Mac (Bash)

```bash
# Full validation
./scripts/pre-deployment-validation.sh

# Quick validation
./scripts/pre-deployment-validation.sh --quick

# Skip specific phases
./scripts/pre-deployment-validation.sh --skip-tests --skip-build
```

### Via npm

```bash
# Full validation
npm run validate:pre-deployment

# Quick validation
npm run validate:pre-deployment:quick

# Strict mode
npm run validate:pre-deployment:strict
```

## الخيارات / Options

| Option | Description |
|--------|-------------|
| `--skip-tests` | Skip all test phases (unit, e2e, integration, performance) |
| `--skip-build` | Skip build phase |
| `--skip-security` | Skip security scans (secrets, gitleaks, semgrep, npm audit) |
| `--skip-migrations` | Skip database migrations checks |
| `--skip-guards` | Skip guards execution |
| `--skip-web` | Skip web surfaces validation |
| `--verbose` | Enable verbose output with detailed logs |
| `--quick` | Quick validation mode (skip optional checks) |
| `--strict` | Strict mode (fail on warnings) |

## مراحل الفحص / Validation Phases

### Phase 1: Environment & Dependencies
- Node.js version check (18+)
- npm installation
- Git installation and working directory status
- package.json validation
- Dependencies installation (`npm ci`)
- Critical dependencies verification
- Dependency tree integrity

### Phase 2: Code Quality & Static Analysis
- TypeScript configuration validation
- TypeScript strict mode check
- TypeScript compilation (`tsc --noEmit`)
- ESLint validation
- Prettier format check
- TODO/FIXME comments detection (optional)
- Large file detection (optional)

### Phase 3: Build
- Clean build directory
- Production build (`npm run build`)
- Build artifacts verification

### Phase 4: Testing
- Unit tests with coverage (`npm run test:cov`)
- Coverage threshold validation (Lines: 85%, Functions: 90%, Branches: 85%)
- E2E tests (`npm run test:e2e`)
- Integration tests (`npm run test:integration`)
- Performance tests (`npm run test:performance`)

### Phase 5: OpenAPI & Contracts
- OpenAPI build (`npm run build:openapi`)
- OpenAPI metadata validation
- Spectral linting (`npm run contracts`)
- OpenAPI servers validation (API allowlist only)

### Phase 6: Database & Migrations
- Pending migrations check
- Migration dry-run
- Seed dry-run

### Phase 7: Security & Privacy
- Secrets scan (`scripts/guard_secrets.mjs`)
- Gitleaks scan (if available)
- Semgrep security scan (if available)
- npm audit

### Phase 8: Guards & Validation
- Run all guards (`npm run guards:run`)
- Meta guards (`npm run guards:meta`)
- Guard coverage (`npm run guards:coverage`)
- Code quality guard (`npm run guards:quality`)
- Platform completeness guard (`npm run guards:completeness`)
- Integration complete guard (`npm run guards:integration`)
- OpenAPI guard (`scripts/guard_openapi.mjs`)
- Routes parity guard (`scripts/guard_routes_parity.mjs`)

### Phase 9: Configuration & Environment
- `.env.example` existence
- Environment schema validation (`src/config/env.schema.ts`)
- Placeholder detection

### Phase 10: Documentation
- Critical documentation files check:
  - `README.md`
  - `docs/DEV_COMMANDS.md`
  - `.github/Cursor/rules/BTHWANI_PLATFORM_RULES.mdc`

### Phase 11: Nx Workspace
- `nx.json` existence
- Nx workspace validation (if available)

### Phase 12: Web Surfaces
- Web applications detection:
  - `web/website`
  - `web/webapp`
  - `web/dashboards`
- Web app build validation (optional)

### Phase 13: Final Summary
- Total checks count
- Pass/fail statistics
- Pass rate calculation
- Warnings summary
- Performance metrics
- Detailed report generation

## التقارير / Reports

جميع التقارير والملفات السجلية يتم حفظها في:

All reports and log files are saved in:

```
dist/pre-deployment-reports/{SESSION_ID}/
```

### الملفات الرئيسية / Main Files

- `VALIDATION_REPORT.md` - تقرير شامل بجميع النتائج
- `01_dependencies_install.log` - سجل تثبيت التبعيات
- `02_typescript_check.log` - سجل فحص TypeScript
- `03_eslint.log` - سجل ESLint
- `04_prettier.log` - سجل Prettier
- `05_build.log` - سجل البناء
- `06_unit_tests.log` - سجل الاختبارات الوحدة
- `07_e2e_tests.log` - سجل الاختبارات E2E
- `10_openapi_build.log` - سجل بناء OpenAPI
- `16_secrets_scan.log` - سجل فحص الأسرار
- `20_guards.log` - سجل Guards
- وغيرها...

## حالات الخروج / Exit Codes

- `0` - ✅ **VALIDATION PASSED** - جاهز للنشر / Ready for deployment
- `1` - ❌ **VALIDATION FAILED** - غير جاهز للنشر / Not ready for deployment

## أمثلة الاستخدام / Usage Examples

### فحص سريع قبل الالتزام / Quick check before commit

```powershell
.\scripts\pre-deployment-validation.ps1 --quick --skip-tests
```

### فحص شامل قبل النشر / Full validation before deployment

```powershell
.\scripts\pre-deployment-validation.ps1 --verbose
```

### فحص مع تفعيل الوضع الصارم / Validation with strict mode

```powershell
.\scripts\pre-deployment-validation.ps1 --strict
```

### فحص بدون بناء / Validation without build

```powershell
.\scripts\pre-deployment-validation.ps1 --skip-build
```

## متطلبات / Requirements

### Required
- Node.js 18+
- npm
- PowerShell 5.1+ (Windows) or Bash (Linux/Mac)

### Optional (for enhanced validation)
- Git
- Gitleaks (for secrets detection)
- Semgrep (for security scanning)
- Nx CLI (for workspace validation)

## التكامل مع CI/CD / CI/CD Integration

يمكن استخدام السكريبت في CI/CD pipelines:

```yaml
# GitHub Actions example
- name: Pre-Deployment Validation
  run: |
    npm run validate:pre-deployment
  continue-on-error: false
```

```yaml
# GitLab CI example
pre-deployment-validation:
  script:
    - npm run validate:pre-deployment
  only:
    - main
    - staging
```

## استكشاف الأخطاء / Troubleshooting

### خطأ في تثبيت التبعيات / Dependency installation error

```powershell
# Clean install
Remove-Item -Recurse -Force node_modules
Remove-Item package-lock.json
npm install
```

### خطأ في البناء / Build error

```powershell
# Clean build
Remove-Item -Recurse -Force dist
npm run build
```

### خطأ في الاختبارات / Test error

```powershell
# Clear Jest cache
npx jest --clearCache
npm run test
```

## الدعم / Support

للأسئلة أو المشاكل، راجع:
- `docs/DEV_COMMANDS.md` - قائمة الأوامر
- `docs/STRUCTURE_GUIDE.md` - دليل البنية
- `.github/Cursor/rules/BTHWANI_PLATFORM_RULES.mdc` - قواعد المنصة

For questions or issues, refer to:
- `docs/DEV_COMMANDS.md` - Command reference
- `docs/STRUCTURE_GUIDE.md` - Structure guide
- `.github/Cursor/rules/BTHWANI_PLATFORM_RULES.mdc` - Platform rules

---

**Version:** 2.0.0  
**Last Updated:** 2025-01-XX  
**Maintained by:** Platform Guild

