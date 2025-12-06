# BThwani Platform — Developer Commands Reference

**Version:** 1.4  
**Status:** ACTIVE (SSOT)  
**Last Updated:** 2025-11-16

---

## 1. Overview

This document is the **Single Source of Truth (SSOT)** for all developer and CI commands in the BThwani Platform repository.

**Command Layer:** All commands should be invoked via:
- **`npm run <command>`** (defined in `package.json`)
- **`tools/commands/<script>`** (thin wrappers for complex workflows)

---

## 2. Command Categories

### 2.1 Build Commands

| Task                  | Command                          | Scope       | Notes                                    |
|-----------------------|----------------------------------|-------------|------------------------------------------|
| Build all services    | `npm run build`                  | All         | Compiles TypeScript to `dist/`           |
| Build for production  | `npm run build`                  | All         | Uses NestJS CLI                          |
| Watch mode (dev)      | `npm run start:dev`              | All         | Auto-reloads on file changes             |

**Thin Wrapper (Linux/Mac):**
```bash
tools/commands/run-build-all.sh
```

**Thin Wrapper (Windows):**
```powershell
tools/commands/run-build-all.ps1
```

---

### 2.2 Test Commands

| Task                  | Command                          | Scope       | Notes                                    |
|-----------------------|----------------------------------|-------------|------------------------------------------|
| Unit tests            | `npm run test`                   | All         | Runs Jest unit tests                     |
| Unit tests (watch)    | `npm run test:watch`             | All         | Watch mode for development               |
| Unit tests (coverage) | `npm run test:cov`               | All         | Generates coverage report                |
| E2E tests             | `npm run test:e2e`               | All         | End-to-end tests (Jest)                  |
| E2E tests (DSH only)  | `npm run test:e2e:dsh`           | DSH         | DSH-specific e2e tests                   |
| Integration tests     | `npm run test:integration`       | All         | Integration tests                        |
| Performance tests     | `npm run test:performance`       | All         | Performance/load tests                   |
| Playwright tests      | `npm run test:playwright`        | All         | Browser tests (Playwright)               |
| Playwright (UI mode)  | `npm run test:playwright:ui`     | All         | Interactive Playwright UI                |
| Playwright (App User) | `npm run test:playwright:app-user` | APP-USER  | App-specific Playwright tests            |
| Playwright (Partner)  | `npm run test:playwright:app-partner` | APP-PARTNER | Partner app Playwright tests       |

**Thin Wrapper (All Tests - Linux/Mac):**
```bash
tools/commands/run-tests-all.sh
```

**Thin Wrapper (All Tests - Windows):**
```powershell
tools/commands/run-tests-all.ps1
```

**Service-Specific Test Example:**
```bash
# Linux/Mac
tools/commands/run-tests-srv-kwd.sh

# Windows
tools/commands/run-tests-srv-kwd.ps1
```

---

### 2.3 OpenAPI & Contract Commands

| Task                  | Command                          | Scope       | Notes                                    |
|-----------------------|----------------------------------|-------------|------------------------------------------|
| Build OpenAPI specs   | `npm run build:openapi`          | All         | Generates master OpenAPI schema          |
| Check OpenAPI (no write) | `npm run check:openapi`       | All         | Validates without writing files          |
| Contract tests        | `npm run contracts`              | All         | Builds OpenAPI + runs Spectral linting   |

**Thin Wrapper (Linux/Mac):**
```bash
tools/commands/run-contracts-all.sh
```

**Thin Wrapper (Windows):**
```powershell
tools/commands/run-contracts-all.ps1
```

**Details:**
- OpenAPI generation script: `scripts/build-master-openapi.js`
- Service OpenAPI files: `oas/services/<service>/openapi.yaml`
- Master output: `contracts/master/Master_OpenAPI.yaml`

---

### 2.4 Database & Migration Commands

| Task                  | Command                          | Scope       | Notes                                    |
|-----------------------|----------------------------------|-------------|------------------------------------------|
| Create migration      | `npm run migration:create`       | All         | Creates a new migration file             |
| Run migrations (up)   | `npm run migration:up`           | All         | Applies pending migrations               |
| Rollback migration    | `npm run migration:down`         | All         | Rolls back last migration                |
| List pending          | `npm run migration:pending`      | All         | Shows pending migrations                 |
| Fresh (reset)         | `npm run migration:fresh`        | All         | Drops all tables & re-runs migrations    |
| Dry run (ORM migrate) | `npm run orm:migrate:dry`        | All         | Simulates migration execution            |
| Dry run (seed)        | `npm run seed:dry`               | All         | Simulates seed data execution            |

**Notes:**
- MikroORM config: `mikro-orm.config.ts`
- Migration files: `migrations/`

---

### 2.5 Development & Runtime Commands

| Task                  | Command                          | Scope       | Notes                                    |
|-----------------------|----------------------------------|-------------|------------------------------------------|
| Start (dev mode)      | `npm run start:dev`              | All         | Starts with hot-reload                   |
| Start (debug mode)    | `npm run start:debug`            | All         | Starts with debugger attached            |
| Start (production)    | `npm run start:prod`             | All         | Runs compiled code from `dist/`          |
| Start (CI)            | `npm run start:ci`               | All         | Production start for CI environments     |
| Format code           | `npm run format`                 | All         | Formats code with Prettier               |
| Lint code             | `npm run lint`                   | All         | Lints and auto-fixes with ESLint         |

---

### 2.6 Wave & Artifact Commands

| Task                  | Command                          | Scope       | Notes                                    |
|-----------------------|----------------------------------|-------------|------------------------------------------|
| Wave ESF-02 (Linux)   | `npm run wave:esf:02`            | ESF         | Executes ESF Wave 02 pipeline            |
| Wave ESF-02 (Windows) | `npm run wave:esf:02:windows`    | ESF         | Windows-compatible Wave ESF-02           |
| Wave ARB-02 (Linux)   | `npm run wave:arb:02`            | ARB         | Executes ARB Wave 02 pipeline            |
| Wave ARB-02 (Windows) | `npm run wave:arb:02:windows`    | ARB         | Windows-compatible Wave ARB-02           |
| Build ESF artifacts   | `npm run build:esf:artifacts`    | ESF         | Generates ESF build artifacts            |

**Wave Scripts:**
- Linux/Mac: `scripts/ci/esf-wave-02-master.sh`, `scripts/ci/arb-wave-02-master.sh`
- Windows: `scripts/ci/esf-wave-02-windows.ps1`, `scripts/ci/arb-wave-02-windows.ps1`

---

### 2.7 Guard & Validation Commands

**These are invoked automatically by CI, but can be run manually:**

| Task                  | Command                                     | Scope       | Notes                               |
|-----------------------|---------------------------------------------|-------------|-------------------------------------|
| Verify OAS metadata   | `powershell -File scripts/verify-oas-metadata.ps1` | All   | Validates OpenAPI metadata          |
| Guard: OpenAPI        | `node scripts/guard_openapi.mjs`            | All         | Enforces OpenAPI standards          |
| Guard: Secrets        | `node scripts/guard_secrets.mjs`            | All         | Scans for exposed secrets           |
| Guard: Routes parity  | `node scripts/guard_routes_parity.mjs`      | All         | Checks route/spec consistency       |
| Guard: Web surfaces   | `python scripts/guard_web_surfaces.py`      | All         | Validates web surface specs         |
| Guard: Guidance files | `python scripts/guard_guidancefiles.py`     | All         | Ensures governance file integrity   |
| Enforce DSH gates     | `python scripts/enforce_dsh_hard_gates.py`  | DSH         | Enforces DSH hard gates             |
| Auto DSH audit        | `python scripts/auto_dsh_audit.py`          | DSH         | Automated DSH audit                 |

**Guard definitions:**
- YAML configs: `dashboards/guards/guards.yml`, `dashboards/guards/hard_gates.yml`
- Guard scripts: `scripts/guards/`

---

## 3. Command Layer Architecture

### 3.1 Three-Tier Command System

```
┌─────────────────────────────────────────────────────────────┐
│  Tier 1: CLI Entry Points (Developer-facing)                │
│  - npm run <command>                                        │
│  - tools/commands/<script>.(sh|ps1)                         │
└───────────────────────────┬─────────────────────────────────┘
                            │
┌───────────────────────────▼─────────────────────────────────┐
│  Tier 2: Package.json Scripts                               │
│  - Thin wrappers calling Tier 3                             │
│  - Example: "build": "nest build"                           │
└───────────────────────────┬─────────────────────────────────┘
                            │
┌───────────────────────────▼─────────────────────────────────┐
│  Tier 3: Heavy Lifting (Implementation)                     │
│  - scripts/*.{js,py,mjs}                                    │
│  - NestJS CLI, Jest, Playwright, MikroORM CLI               │
│  - CI-specific scripts (scripts/ci/)                        │
└─────────────────────────────────────────────────────────────┘
```

### 3.2 Adding a New Command

**Step 1:** Define in `package.json`
```json
"scripts": {
  "my:command": "node scripts/my-script.js"
}
```

**Step 2:** Create thin wrapper in `tools/commands/`
```bash
# tools/commands/run-my-command.sh
#!/bin/bash
npm run my:command "$@"
```

```powershell
# tools/commands/run-my-command.ps1
npm run my:command $args
```

**Step 3:** Document in this file (`DEV_COMMANDS.md`)

**Step 4:** Update `STRUCTURE_GUIDE.md` if structural changes occur

---

## 4. CI/CD Usage

### 4.1 GitHub Actions / CI Pipeline

**Typical CI workflow:**
```yaml
- name: Install dependencies
  run: npm ci

- name: Run linting
  run: npm run lint

- name: Run unit tests
  run: npm run test:cov

- name: Run contract tests
  run: npm run contracts

- name: Build application
  run: npm run build

- name: Run guards
  run: |
    node scripts/guard_openapi.mjs
    node scripts/guard_routes_parity.mjs
    python scripts/guard_web_surfaces.py
```

### 4.2 Wave Execution in CI

**For service-specific waves:**
```yaml
- name: Run ESF Wave 02
  run: npm run wave:esf:02  # Linux
  # OR
  run: npm run wave:esf:02:windows  # Windows
```

---

## 5. Service-Specific Commands

### 5.1 DSH (Delivery & Shopping)

| Task                  | Command / Script                           | Notes                          |
|-----------------------|--------------------------------------------|--------------------------------|
| Generate OpenAPI      | `python scripts/generate_dsh_openapi.py`   | DSH-specific OpenAPI generator |
| Build artifacts       | `python scripts/build_dsh_artifacts.py`    | Generates DSH build artifacts  |
| Enforce hard gates    | `python scripts/enforce_dsh_hard_gates.py` | Blocks on critical violations  |
| Auto audit            | `python scripts/auto_dsh_audit.py`         | Automated DSH audit            |

### 5.2 KWD (Jobs Platform)

| Task                  | Command / Script                           | Notes                          |
|-----------------------|--------------------------------------------|--------------------------------|
| Run KWD tests         | `npm run test -- src/modules/kwd/`         | KWD-specific unit tests        |
| KWD Wave 02           | `bash scripts/ci/knz-wave-02-master.sh`    | Note: Script named "knz" (legacy?) |

### 5.3 ESF (Blood Donation)

| Task                  | Command / Script                           | Notes                          |
|-----------------------|--------------------------------------------|--------------------------------|
| ESF Wave 02 (Linux)   | `npm run wave:esf:02`                      | Full ESF pipeline              |
| ESF Wave 02 (Windows) | `npm run wave:esf:02:windows`              | Windows-compatible             |
| Build ESF artifacts   | `npm run build:esf:artifacts`              | Artifact generation            |

### 5.4 ARB (Escrow & Bookings)

| Task                  | Command / Script                           | Notes                          |
|-----------------------|--------------------------------------------|--------------------------------|
| ARB Wave 02 (Linux)   | `npm run wave:arb:02`                      | Full ARB pipeline              |
| ARB Wave 02 (Windows) | `npm run wave:arb:02:windows`              | Windows-compatible             |

---

## 6. Thin Wrapper Scripts (tools/commands/)

### 6.1 Purpose

Thin wrappers provide:
- **Consistent interface** across platforms (Linux/Mac/Windows)
- **Single entry point** for complex multi-step workflows
- **CI/developer parity** (same commands in CI and local dev)

### 6.2 Current Wrappers

| Script                          | Purpose                                  | Platform     |
|---------------------------------|------------------------------------------|--------------|
| `run-build-all.sh`              | Build all services                       | Linux/Mac    |
| `run-build-all.ps1`             | Build all services                       | Windows      |
| `run-tests-all.sh`              | Run all tests (unit + e2e + integration) | Linux/Mac    |
| `run-tests-all.ps1`             | Run all tests                            | Windows      |
| `run-contracts-all.sh`          | Run contract tests (OpenAPI + Spectral)  | Linux/Mac    |
| `run-contracts-all.ps1`         | Run contract tests                       | Windows      |
| `run-tests-srv-kwd.sh`          | Run KWD service tests                    | Linux/Mac    |
| `run-tests-srv-kwd.ps1`         | Run KWD service tests                    | Windows      |

**Note:** Additional service-specific wrappers can be added as needed.

---

## 7. Common Workflows

### 7.1 Local Development Workflow

```bash
# 1. Install dependencies
npm install

# 2. Start dev server
npm run start:dev

# 3. Run tests in watch mode (in another terminal)
npm run test:watch

# 4. Format and lint before committing
npm run format
npm run lint

# 5. Run full test suite before pushing
npm run test:cov
npm run test:e2e
npm run contracts
```

### 7.2 Pre-Commit Checklist

```bash
# Format code
npm run format

# Lint code
npm run lint

# Run unit tests
npm run test

# Check OpenAPI
npm run check:openapi

# Run guards (optional, but recommended)
node scripts/guard_secrets.mjs
```

### 7.3 Release Workflow

```bash
# 1. Ensure all tests pass
npm run test:cov
npm run test:e2e
npm run test:integration

# 2. Validate contracts
npm run contracts

# 3. Build for production
npm run build

# 4. Run service-specific wave (e.g., ESF)
npm run wave:esf:02

# 5. Check artifacts
ls -la dist/esf/

# 6. Tag release (git)
git tag v1.x.x
git push origin v1.x.x
```

---

## 8. Troubleshooting

### 8.1 Build Failures

**Symptom:** `npm run build` fails with TypeScript errors.

**Solution:**
1. Check `tsconfig.json` for misconfigurations
2. Ensure all imports are correct
3. Run `npm run lint` to catch common issues
4. Check `nest-cli.json` for module paths

### 8.2 Test Failures

**Symptom:** Tests fail with module resolution errors.

**Solution:**
1. Ensure `tsconfig-paths` is installed
2. Check `jest.config.js` for correct `moduleNameMapper`
3. Clear Jest cache: `npx jest --clearCache`

### 8.3 OpenAPI Generation Failures

**Symptom:** `npm run build:openapi` fails.

**Solution:**
1. Check individual service OpenAPI files: `oas/services/<service>/openapi.yaml`
2. Validate YAML syntax with a linter
3. Run `node scripts/build-master-openapi.js` directly for detailed errors
4. Check `x-service-code` metadata in each OpenAPI file

### 8.4 Migration Issues

**Symptom:** `npm run migration:up` fails.

**Solution:**
1. Check database connection in `mikro-orm.config.ts`
2. Ensure database is running (PostgreSQL)
3. Run `npm run migration:pending` to see pending migrations
4. Use `npm run orm:migrate:dry` for dry-run

---

## 9. References

- **Repository Structure:** `docs/STRUCTURE_GUIDE.md`
- **Naming Conventions:** `docs/NAMING_CONVENTIONS.md`
- **Service Matrix:** `docs/SERVICES_MATRIX.md`
- **Repository Map:** `docs/REPO_MAP.md`
- **SSOT Index:** `registry/SSOT_INDEX.json`
- **Approvals:** `registry/APPROVALS_LOG.md`

---

## 10. Changelog

| Date       | Version | Change                                      |
|------------|---------|---------------------------------------------|
| 2025-11-16 | 1.4     | Initial creation via AUTO-EXEC              |

---

**Maintained by:** Platform Guild  
**Questions?** See `registry/APPROVALS_LOG.md` for governance process


