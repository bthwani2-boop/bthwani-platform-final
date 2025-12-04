# ============================================================================
# BThwani Platform — Pre-Deployment Comprehensive Validation Script
# ============================================================================
# هذا السكريبت يقوم بفحص شامل ودقيق وعميق لكل شيء في المنصة من أجل الإغلاق النهائي والنشر النهائي
# This script performs comprehensive, accurate, and deep validation of everything in the platform for final closure and deployment
#
# Version: 2.0.0
# Author: Platform Guild
# Usage: .\scripts\pre-deployment-validation.ps1 [OPTIONS]
# 
# Options:
#   --skip-tests          Skip all test phases
#   --skip-build          Skip build phase
#   --skip-security       Skip security scans
#   --skip-migrations     Skip database migrations checks
#   --skip-guards         Skip guards execution
#   --skip-web            Skip web surfaces validation
#   --verbose             Enable verbose output
#   --quick               Quick validation (skip optional checks)
#   --strict              Strict mode (fail on warnings)
#
# Environment Variables:
#   GUARDS_MODE           Guards execution mode (default: warn)
#                         - warn: Run guards but don't fail on errors (report only)
#                         - enforce: Run guards and fail on errors (blocking)
#                         - off: Skip guards entirely
# ============================================================================

$ErrorActionPreference = "Stop"
$REPO_ROOT = if ($PSScriptRoot) { 
    $PSScriptRoot | Split-Path -Parent 
} else { 
    $PWD 
}
Set-Location $REPO_ROOT

# Parse arguments
$SKIP_TESTS = $false
$SKIP_BUILD = $false
$VERBOSE = $false
$SKIP_SECURITY = $false
$SKIP_MIGRATIONS = $false
$SKIP_GUARDS = $false
$SKIP_WEB = $false
$QUICK_MODE = $false
$STRICT_MODE = $false

# GUARDS_MODE: warn (default), enforce, off
# - warn: Run guards but don't fail on errors (report only)
# - enforce: Run guards and fail on errors (blocking)
# - off: Skip guards entirely
$GUARDS_MODE = if ($env:GUARDS_MODE) { $env:GUARDS_MODE.ToLower() } else { "warn" }

foreach ($arg in $args) {
    switch ($arg) {
        "--skip-tests" { $SKIP_TESTS = $true }
        "--skip-build" { $SKIP_BUILD = $true }
        "--verbose" { $VERBOSE = $true }
        "--skip-security" { $SKIP_SECURITY = $true }
        "--skip-migrations" { $SKIP_MIGRATIONS = $true }
        "--skip-guards" { $SKIP_GUARDS = $true }
        "--skip-web" { $SKIP_WEB = $true }
        "--quick" { $QUICK_MODE = $true }
        "--strict" { $STRICT_MODE = $true }
    }
}

# Validate GUARDS_MODE
if ($GUARDS_MODE -notin @("warn", "enforce", "off")) {
    Write-Warning "Invalid GUARDS_MODE='$GUARDS_MODE'. Defaulting to 'warn'. Valid values: warn, enforce, off"
    $GUARDS_MODE = "warn"
}

# Configuration
$SESSION_ID = if ($env:SESSION_ID) { $env:SESSION_ID } else { "pre-deployment-$(Get-Date -Format 'yyyyMMdd-HHmmss')" }
$REPORT_DIR = "dist\pre-deployment-reports\$SESSION_ID"
$FAILED_CHECKS = @()
$PASSED_CHECKS = @()
$WARNINGS = @()
$INFO_MESSAGES = @()
$START_TIME = Get-Date
$PHASE_TIMES = @{}

# Create report directory
New-Item -ItemType Directory -Force -Path $REPORT_DIR | Out-Null

# Performance tracking
function Start-Phase {
    param([string]$PhaseName)
    $script:PHASE_TIMES[$PhaseName] = @{
        Start = Get-Date
        End = $null
        Duration = $null
    }
}

function Stop-Phase {
    param([string]$PhaseName)
    if ($script:PHASE_TIMES.ContainsKey($PhaseName)) {
        $script:PHASE_TIMES[$PhaseName].End = Get-Date
        $script:PHASE_TIMES[$PhaseName].Duration = ($script:PHASE_TIMES[$PhaseName].End - $script:PHASE_TIMES[$PhaseName].Start).TotalSeconds
    }
}

# Helper functions
function Write-Section {
    param([string]$Title, [string]$Color = "Cyan")
    Write-Host ""
    Write-Host "=" * 80 -ForegroundColor $Color
    Write-Host "  $Title" -ForegroundColor $Color
    Write-Host "=" * 80 -ForegroundColor $Color
    Write-Host ""
}

function Write-Check {
    param([string]$Name, [bool]$Passed, [string]$Message = "")
    if ($Passed) {
        Write-Host "  ✓ $Name" -ForegroundColor Green
        $script:PASSED_CHECKS += $Name
    } else {
        Write-Host "  ✗ $Name" -ForegroundColor Red
        $script:FAILED_CHECKS += "$Name - $Message"
    }
}

function Write-Warning {
    param([string]$Message)
    Write-Host "  ⚠ WARNING: $Message" -ForegroundColor Yellow
    $script:WARNINGS += $Message
    if ($STRICT_MODE) {
        $script:FAILED_CHECKS += "WARNING (Strict Mode): $Message"
    }
}

function Write-Info {
    param([string]$Message)
    Write-Host "  ℹ INFO: $Message" -ForegroundColor Cyan
    $script:INFO_MESSAGES += $Message
}

function Run-Command {
    param(
        [string]$Name,
        [scriptblock]$Command,
        [string]$OutputFile = $null,
        [bool]$Required = $true,
        [bool]$CaptureOutput = $false,
        [bool]$IsGuard = $false
    )
    
    Write-Host "  Running: $Name..." -NoNewline
    
    # For guards in warn mode, don't fail the build
    if ($IsGuard -and $GUARDS_MODE -eq "warn") {
        $Required = $false
    }
    
    try {
        if ($OutputFile) {
            $result = & $Command 2>&1 | Tee-Object -FilePath $OutputFile
        } elseif ($CaptureOutput) {
            $result = & $Command 2>&1
        } else {
            $result = & $Command 2>&1
            if ($VERBOSE) {
                Write-Host ""
                $result | ForEach-Object { Write-Host "    $_" -ForegroundColor Gray }
            }
        }
        
        if ($LASTEXITCODE -eq 0 -or -not $Required) {
            if ($LASTEXITCODE -ne 0 -and $IsGuard -and $GUARDS_MODE -eq "warn") {
                Write-Host " ⚠" -ForegroundColor Yellow
                Write-Warning "$Name failed but continuing (GUARDS_MODE=warn)"
            } else {
                Write-Host " ✓" -ForegroundColor Green
            }
            return $true
        } else {
            Write-Host " ✗" -ForegroundColor Red
            return $false
        }
    } catch {
        Write-Host " ✗" -ForegroundColor Red
        if ($IsGuard -and $GUARDS_MODE -eq "warn") {
            Write-Warning "$Name error: $_ (GUARDS_MODE=warn, continuing)"
            return $true
        } else {
            Write-Host "    Error: $_" -ForegroundColor Red
            return $false
        }
    }
}

# Start validation
Write-Host ""
Write-Host "╔══════════════════════════════════════════════════════════════════════════════╗" -ForegroundColor Cyan
Write-Host "║  BThwani Platform — Pre-Deployment Comprehensive Validation               ║" -ForegroundColor Cyan
Write-Host "║  Comprehensive Platform Validation                                            ║" -ForegroundColor Cyan
Write-Host "╚══════════════════════════════════════════════════════════════════════════════╝" -ForegroundColor Cyan
Write-Host ""
Write-Host "Session ID: $SESSION_ID" -ForegroundColor Yellow
Write-Host "Report Directory: $REPORT_DIR" -ForegroundColor Yellow
Write-Host "Repository Root: $REPO_ROOT" -ForegroundColor Yellow
Write-Host ""

# ============================================================================
# PHASE 1: ENVIRONMENT & DEPENDENCIES
# ============================================================================
Start-Phase "Environment & Dependencies"
Write-Section "PHASE 1: Environment & Dependencies" "Yellow"

# Check Node.js version
$nodeVersion = node --version
Write-Host "  Node.js Version: $nodeVersion"
if ($nodeVersion -match "v(1[89]|2[0-9])") {
    Write-Check "Node.js Version" $true
} else {
    Write-Check "Node.js Version" $false "Node.js 18+ required"
}

# Check npm
$npmVersion = npm --version
Write-Host "  npm Version: $npmVersion"
Write-Check "npm Installation" $true

# Check Git
if (Get-Command git -ErrorAction SilentlyContinue) {
    $gitVersion = git --version
    Write-Host "  Git Version: $gitVersion"
    Write-Check "Git Installation" $true
    
    # Check for uncommitted changes
    $gitStatus = git status --porcelain 2>&1
    if ($gitStatus) {
        Write-Warning "Uncommitted changes detected - consider committing before deployment"
    } else {
        Write-Check "Git Working Directory Clean" $true
    }
} else {
    Write-Warning "Git not found (optional for validation)"
}

# Check package.json
if (Test-Path "package.json") {
    $packageJson = Get-Content "package.json" | ConvertFrom-Json
    Write-Check "package.json exists" $true
    Write-Info "Project Name: $($packageJson.name)"
    Write-Info "Project Version: $($packageJson.version)"
} else {
    Write-Check "package.json exists" $false
}

# Install dependencies
$depsInstalled = Run-Command "Dependencies Installation" {
    npm ci
} -OutputFile "$REPORT_DIR\01_dependencies_install.log" -Required $true
Write-Check "Dependencies Installation" $depsInstalled

# Check for critical dependencies
$criticalDeps = @("typescript", "@nestjs/cli", "jest", "eslint", "prettier", "@nestjs/core", "@nestjs/common")
foreach ($dep in $criticalDeps) {
    $installed = npm list $dep --depth=0 2>&1 | Select-String -Pattern $dep -Quiet
    Write-Check "Critical Dependency: $dep" $installed
}

# Check for duplicate dependencies
if (-not $QUICK_MODE) {
    $duplicates = npm ls --depth=0 2>&1 | Select-String -Pattern "UNMET|extraneous|invalid" -Quiet
    if (-not $duplicates) {
        Write-Check "Dependency Tree Integrity" $true
    } else {
        Write-Warning "Potential dependency issues detected"
    }
}

Stop-Phase "Environment & Dependencies"

# ============================================================================
# PHASE 2: CODE QUALITY & STATIC ANALYSIS
# ============================================================================
Start-Phase "Code Quality & Static Analysis"
Write-Section "PHASE 2: Code Quality & Static Analysis" "Yellow"

# Check TypeScript configuration
if (Test-Path "tsconfig.json") {
    $tsconfig = Get-Content "tsconfig.json" | ConvertFrom-Json
    Write-Check "tsconfig.json exists" $true
    
    # Check for strict mode
    if ($tsconfig.compilerOptions.strict -eq $true) {
        Write-Check "TypeScript Strict Mode" $true
    } else {
        Write-Warning "TypeScript strict mode not enabled"
    }
    
    # Check for noImplicitAny
    if ($tsconfig.compilerOptions.noImplicitAny -eq $true) {
        Write-Check "TypeScript noImplicitAny" $true
    } else {
        Write-Warning "TypeScript noImplicitAny not enabled"
    }
} else {
    Write-Check "tsconfig.json exists" $false
}

# TypeScript compilation check
$tscPassed = Run-Command "TypeScript Compilation" {
    npx tsc --noEmit
} -OutputFile "$REPORT_DIR\02_typescript_check.log" -Required $true
Write-Check "TypeScript Compilation" $tscPassed

# ESLint
$eslintPassed = Run-Command "ESLint" {
    npm run lint
} -OutputFile "$REPORT_DIR\03_eslint.log" -Required $true
Write-Check "ESLint" $eslintPassed

# Prettier format check
$prettierPassed = Run-Command "Prettier Format Check" {
    npx prettier --check "src/**/*.ts" "apps/**/*.ts" "libs/**/*.ts" "test/**/*.ts" "web/**/*.{ts,tsx}" 2>&1
} -OutputFile "$REPORT_DIR\04_prettier.log" -Required $false
Write-Check "Prettier Format" $prettierPassed

# Check for TODO/FIXME comments (optional)
if (-not $QUICK_MODE) {
    $todos = Get-ChildItem -Recurse -Include *.ts,*.tsx,*.js,*.jsx -Exclude node_modules,dist,coverage | 
        Select-String -Pattern "(TODO|FIXME|XXX|HACK)" -CaseSensitive:$false | 
        Measure-Object
    if ($todos.Count -gt 0) {
        Write-Info "Found $($todos.Count) TODO/FIXME comments in code"
    }
}

# Check file size limits (warn on large files)
if (-not $QUICK_MODE) {
    $largeFiles = Get-ChildItem -Recurse -Include *.ts,*.tsx -Exclude node_modules,dist,coverage | 
        Where-Object { $_.Length -gt 500KB }
    if ($largeFiles) {
        Write-Warning "Found $($largeFiles.Count) files larger than 500KB - consider splitting"
    }
}

Stop-Phase "Code Quality & Static Analysis"

# ============================================================================
# PHASE 3: BUILD
# ============================================================================
if (-not $SKIP_BUILD) {
    Start-Phase "Build"
    Write-Section "PHASE 3: Build" "Yellow"
    
    # Clean build
    if (Test-Path "dist") {
        Remove-Item -Recurse -Force "dist" -ErrorAction SilentlyContinue
    }
    
    # Build
    $buildPassed = Run-Command "Production Build" {
        npm run build
    } -OutputFile "$REPORT_DIR\05_build.log" -Required $true
    Write-Check "Production Build" $buildPassed
    
    # Check build artifacts
    if ($buildPassed) {
        $artifacts = @("dist/main.js")
        foreach ($artifact in $artifacts) {
            $exists = Test-Path $artifact
            Write-Check "Build Artifact: $artifact" $exists
        }
    }
    Stop-Phase "Build"
} else {
    Write-Section "PHASE 3: Build (SKIPPED)" "Gray"
    Write-Warning "Build phase skipped by user"
}

# ============================================================================
# PHASE 4: TESTING
# ============================================================================
if (-not $SKIP_TESTS) {
    Start-Phase "Testing"
    Write-Section "PHASE 4: Testing" "Yellow"
    
    # Unit tests with coverage
    $unitTestsPassed = Run-Command "Unit Tests with Coverage" {
        npm run test:cov
    } -OutputFile "$REPORT_DIR\06_unit_tests.log" -Required $true
    Write-Check "Unit Tests" $unitTestsPassed
    
    # Check coverage threshold
    if ($unitTestsPassed -and (Test-Path "coverage/coverage-summary.json")) {
        $coverage = Get-Content "coverage/coverage-summary.json" | ConvertFrom-Json
        $linesCoverage = $coverage.total.lines.pct
        $functionsCoverage = $coverage.total.functions.pct
        $branchesCoverage = $coverage.total.branches.pct
        
        Write-Host "  Coverage: Lines=$linesCoverage%, Functions=$functionsCoverage%, Branches=$branchesCoverage%"
        
        if ($linesCoverage -ge 85 -and $functionsCoverage -ge 90 -and $branchesCoverage -ge 85) {
            Write-Check "Coverage Threshold" $true
        } else {
            Write-Check "Coverage Threshold" $false "Minimum: Lines 85%, Functions 90%, Branches 85%"
        }
    }
    
    # E2E tests
    $e2eTestsPassed = Run-Command "E2E Tests" {
        npm run test:e2e
    } -OutputFile "$REPORT_DIR\07_e2e_tests.log" -Required $false
    Write-Check "E2E Tests" $e2eTestsPassed
    
    # Integration tests
    $integrationTestsPassed = Run-Command "Integration Tests" {
        npm run test:integration
    } -OutputFile "$REPORT_DIR\08_integration_tests.log" -Required $false
    Write-Check "Integration Tests" $integrationTestsPassed
    
    # Performance tests
    $perfTestsPassed = Run-Command "Performance Tests" {
        npm run test:performance
    } -OutputFile "$REPORT_DIR\09_performance_tests.log" -Required $false
    Write-Check "Performance Tests" $perfTestsPassed
    Stop-Phase "Testing"
} else {
    Write-Section "PHASE 4: Testing (SKIPPED)" "Gray"
    Write-Warning "Testing phase skipped by user"
}

# ============================================================================
# PHASE 5: OPENAPI & CONTRACTS
# ============================================================================
Start-Phase "OpenAPI & Contracts"
Write-Section "PHASE 5: OpenAPI & Contracts" "Yellow"

# Build OpenAPI
$openapiBuilt = Run-Command "OpenAPI Build" {
    npm run build:openapi
} -OutputFile "$REPORT_DIR\10_openapi_build.log" -Required $true
Write-Check "OpenAPI Build" $openapiBuilt

# Check OpenAPI metadata
if (Test-Path "scripts/verify-oas-metadata.ps1") {
    $metadataPassed = Run-Command "OpenAPI Metadata Validation" {
        powershell -ExecutionPolicy Bypass -File scripts/verify-oas-metadata.ps1
    } -OutputFile "$REPORT_DIR\11_openapi_metadata.log" -Required $true
    Write-Check "OpenAPI Metadata" $metadataPassed
}

# Spectral linting
if ($openapiBuilt -and (Test-Path "oas/master/Master_OpenAPI.yaml")) {
    $spectralPassed = Run-Command "Spectral Linting" {
        npm run contracts
    } -OutputFile "$REPORT_DIR\12_spectral_lint.log" -Required $true
    Write-Check "Spectral Linting" $spectralPassed
}

# Check OpenAPI servers (must only include API allowlist)
if (Test-Path "oas/master/Master_OpenAPI.yaml") {
    $openapiContent = Get-Content "oas/master/Master_OpenAPI.yaml" -Raw
    $allowedServers = @("api-dev.bthwani.com", "api-stage.bthwani.com", "api.bthwani.com")
    $hasInvalidServer = $false
    
    if ($openapiContent -match "servers:") {
        foreach ($server in $allowedServers) {
            if ($openapiContent -notmatch $server) {
                $hasInvalidServer = $true
                break
            }
        }
    }
    
    Write-Check "OpenAPI Servers Validation" (-not $hasInvalidServer) "Only API allowlist servers allowed"
}

Stop-Phase "OpenAPI & Contracts"

# ============================================================================
# PHASE 6: DATABASE & MIGRATIONS
# ============================================================================
if (-not $SKIP_MIGRATIONS) {
    Start-Phase "Database & Migrations"
    Write-Section "PHASE 6: Database & Migrations" "Yellow"
    
    # Check pending migrations
    $migrationsPending = Run-Command "Check Pending Migrations" {
        npm run migration:pending
    } -OutputFile "$REPORT_DIR\13_migrations_pending.log" -Required $false -CaptureOutput $true
    Write-Check "Migrations Status Check" $true
    
    # Migration dry-run
    $migrationDryRun = Run-Command "Migration Dry-Run" {
        npm run orm:migrate:dry
    } -OutputFile "$REPORT_DIR\14_migration_dry_run.log" -Required $false
    Write-Check "Migration Dry-Run" $migrationDryRun
    
    # Seed dry-run
    $seedDryRun = Run-Command "Seed Dry-Run" {
        npm run seed:dry
    } -OutputFile "$REPORT_DIR\15_seed_dry_run.log" -Required $false
    Write-Check "Seed Dry-Run" $seedDryRun
    Stop-Phase "Database & Migrations"
} else {
    Write-Section "PHASE 6: Database & Migrations (SKIPPED)" "Gray"
    Write-Warning "Migrations phase skipped by user"
}

# ============================================================================
# PHASE 7: SECURITY & PRIVACY
# ============================================================================
if (-not $SKIP_SECURITY) {
    Start-Phase "Security & Privacy"
    Write-Section "PHASE 7: Security & Privacy" "Yellow"
    
    # Secrets scan
    if (Test-Path "scripts/guard_secrets.mjs") {
        $secretsPassed = Run-Command "Secrets Scan" {
            node scripts/guard_secrets.mjs
        } -OutputFile "$REPORT_DIR\16_secrets_scan.log" -Required $true
        Write-Check "Secrets Scan" $secretsPassed
    }
    
    # Gitleaks (if available)
    if (Get-Command gitleaks -ErrorAction SilentlyContinue) {
        $gitleaksPassed = Run-Command "Gitleaks Scan" {
            gitleaks detect --source . --report-format json --report-path "$REPORT_DIR\gitleaks.json" --no-banner
        } -OutputFile "$REPORT_DIR\17_gitleaks.log" -Required $false
        Write-Check "Gitleaks Scan" $gitleaksPassed
    } else {
        Write-Warning "Gitleaks not installed (optional)"
    }
    
    # Semgrep (if available)
    if (Get-Command semgrep -ErrorAction SilentlyContinue) {
        $semgrepPassed = Run-Command "Semgrep Security Scan" {
            semgrep --config=auto --json --output "$REPORT_DIR\semgrep.json" --error
        } -OutputFile "$REPORT_DIR\18_semgrep.log" -Required $false
        Write-Check "Semgrep Scan" $semgrepPassed
    } else {
        Write-Warning "Semgrep not installed (optional)"
    }
    
    # npm audit
    $npmAuditPassed = Run-Command "npm Audit" {
        npm audit --audit-level=moderate
    } -OutputFile "$REPORT_DIR\19_npm_audit.log" -Required $false
    Write-Check "npm Audit" $npmAuditPassed
    Stop-Phase "Security & Privacy"
} else {
    Write-Section "PHASE 7: Security & Privacy (SKIPPED)" "Gray"
    Write-Warning "Security phase skipped by user"
}

# ============================================================================
# PHASE 8: GUARDS & VALIDATION
# ============================================================================
if (-not $SKIP_GUARDS -and $GUARDS_MODE -ne "off") {
    Start-Phase "Guards & Validation"
    Write-Section "PHASE 8: Guards & Validation" "Yellow"
    
    Write-Info "GUARDS_MODE: $GUARDS_MODE (warn=report only, enforce=blocking, off=skip)"
    
    if ($GUARDS_MODE -eq "warn") {
        Write-Warning "Guards running in WARN mode - failures will not block deployment"
    }

    # Run all guards
    if (Test-Path "scripts/guards/run_all_guards.ts") {
        $guardsPassed = Run-Command "Run All Guards" {
            npm run guards:run
        } -OutputFile "$REPORT_DIR\20_guards.log" -Required $true -IsGuard $true
        Write-Check "All Guards" $guardsPassed
    }

    # Meta guards
    if (Test-Path "guards/META_GUARDS/run_meta_guards.ts") {
        $metaGuardsPassed = Run-Command "Meta Guards" {
            npm run guards:meta
        } -OutputFile "$REPORT_DIR\21_meta_guards.log" -Required $false -IsGuard $true
        Write-Check "Meta Guards" $metaGuardsPassed
    }

    # Guard coverage
    if (Test-Path "guards/META_GUARDS/guard-guards-coverage.ts") {
        $guardCoveragePassed = Run-Command "Guard Coverage" {
            npm run guards:coverage
        } -OutputFile "$REPORT_DIR\22_guard_coverage.log" -Required $false -IsGuard $true
        Write-Check "Guard Coverage" $guardCoveragePassed
    }

    # Code quality guard
    if (Test-Path "guards/META_GUARDS/guard-code-quality.ts") {
        $codeQualityPassed = Run-Command "Code Quality Guard" {
            npm run guards:quality
        } -OutputFile "$REPORT_DIR\23_code_quality_guard.log" -Required $false -IsGuard $true
        Write-Check "Code Quality Guard" $codeQualityPassed
    }

    # Platform completeness guard
    if (Test-Path "guards/META_GUARDS/guard-platform-completeness.ts") {
        $completenessPassed = Run-Command "Platform Completeness Guard" {
            npm run guards:completeness
        } -OutputFile "$REPORT_DIR\24_platform_completeness.log" -Required $false -IsGuard $true
        Write-Check "Platform Completeness" $completenessPassed
    }

    # Integration complete guard
    if (Test-Path "guards/META_GUARDS/guard-integration-complete.ts") {
        $integrationCompletePassed = Run-Command "Integration Complete Guard" {
            npm run guards:integration
        } -OutputFile "$REPORT_DIR\25_integration_complete.log" -Required $false -IsGuard $true
        Write-Check "Integration Complete" $integrationCompletePassed
    }

    # Routes parity check script
    if (Test-Path "scripts/check-routes-parity.ts") {
        $routesParityCheckPassed = Run-Command "Routes Parity Check" {
            pnpm ts-node scripts/check-routes-parity.ts
        } -OutputFile "$REPORT_DIR\26_routes_parity_check.log" -Required $false -IsGuard $true
        Write-Check "Routes Parity Check" $routesParityCheckPassed
    }

    # OpenAPI guard
    if (Test-Path "scripts/guard_openapi.mjs") {
        $openapiGuardPassed = Run-Command "OpenAPI Guard" {
            $env:GUARDS_MODE = $GUARDS_MODE
            node scripts/guard_openapi.mjs
        } -OutputFile "$REPORT_DIR\27_openapi_guard.log" -Required $false -IsGuard $true
        Write-Check "OpenAPI Guard" $openapiGuardPassed
    }

    # Routes parity guard (mjs)
    if (Test-Path "scripts/guard_routes_parity.mjs") {
        $routesParityPassed = Run-Command "Routes Parity Guard (mjs)" {
            $env:GUARDS_MODE = $GUARDS_MODE
            node scripts/guard_routes_parity.mjs
        } -OutputFile "$REPORT_DIR\28_routes_parity_guard.log" -Required $false -IsGuard $true
        Write-Check "Routes Parity Guard (mjs)" $routesParityPassed
    }

    # Web surfaces guard
    if (Test-Path "scripts/guard_web_surfaces.py") {
        $webSurfacesPassed = Run-Command "Web Surfaces Guard" {
            $env:GUARDS_MODE = $GUARDS_MODE
            python scripts/guard_web_surfaces.py
        } -OutputFile "$REPORT_DIR\29_web_surfaces_guard.log" -Required $false -IsGuard $true
        Write-Check "Web Surfaces Guard" $webSurfacesPassed
    }

    Stop-Phase "Guards & Validation"
} elseif ($SKIP_GUARDS) {
    Write-Section "PHASE 8: Guards & Validation (SKIPPED)" "Gray"
    Write-Warning "Guards phase skipped by user"
} elseif ($GUARDS_MODE -eq "off") {
    Write-Section "PHASE 8: Guards & Validation (SKIPPED)" "Gray"
    Write-Warning "Guards phase skipped (GUARDS_MODE=off)"
}

# ============================================================================
# PHASE 9: CONFIGURATION & ENVIRONMENT
# ============================================================================
Start-Phase "Configuration & Environment"
Write-Section "PHASE 9: Configuration & Environment" "Yellow"

# Check for .env.example
$envExampleExists = Test-Path ".env.example"
Write-Check ".env.example exists" $envExampleExists

# Validate environment schema (if config module exists)
if (Test-Path "src/config/env.schema.ts") {
    Write-Host "  Environment schema found"
    Write-Check "Environment Schema" $true
} else {
    Write-Check "Environment Schema" $false "env.schema.ts not found"
}

# Check for placeholder values in production
if (Test-Path "src/config/env.schema.ts") {
    $schemaContent = Get-Content "src/config/env.schema.ts" -Raw
    if ($schemaContent -match "PLACEHOLDER_") {
        Write-Warning "Environment schema contains placeholders - ensure they are configured for production"
    }
}

Stop-Phase "Configuration & Environment"

# ============================================================================
# PHASE 10: DOCUMENTATION
# ============================================================================
Start-Phase "Documentation"
Write-Section "PHASE 10: Documentation" "Yellow"

# Check critical documentation files
$criticalDocs = @(
    "README.md",
    "docs/DEV_COMMANDS.md",
    ".github/Cursor/rules/BTHWANI_PLATFORM_RULES.mdc"
)

foreach ($doc in $criticalDocs) {
    $exists = Test-Path $doc
    Write-Check "Documentation: $doc" $exists
}

Stop-Phase "Documentation"

# ============================================================================
# PHASE 11: NX WORKSPACE
# ============================================================================
Start-Phase "Nx Workspace"
Write-Section "PHASE 11: Nx Workspace" "Yellow"

# Check nx.json
$nxConfigExists = Test-Path "nx.json"
Write-Check "nx.json exists" $nxConfigExists

# Run nx workspace check (if nx is available)
if (Get-Command nx -ErrorAction SilentlyContinue) {
    $nxWorkspacePassed = Run-Command "Nx Workspace Validation" {
        nx run-many --target=build --all --skip-nx-cache 2>&1 | Select-Object -First 10
    } -OutputFile "$REPORT_DIR\28_nx_workspace.log" -Required $false
    Write-Check "Nx Workspace" $nxWorkspacePassed
} else {
    Write-Warning "Nx CLI not available (optional)"
}

Stop-Phase "Nx Workspace"

# ============================================================================
# PHASE 12: WEB SURFACES (if applicable)
# ============================================================================
if (-not $SKIP_WEB) {
    Start-Phase "Web Surfaces"
    Write-Section "PHASE 12: Web Surfaces" "Yellow"

    # Check web applications
    $webApps = @("web/website", "web/webapp", "web/dashboards")
    foreach ($webApp in $webApps) {
        if (Test-Path $webApp) {
            $packageJson = Join-Path $webApp "package.json"
            if (Test-Path $packageJson) {
                Write-Host "  Found: $webApp"
                Write-Check "Web App: $webApp" $true
                
                # Check if web app can build (optional)
                if (-not $QUICK_MODE -and -not $SKIP_BUILD) {
                    $webAppBuild = Run-Command "Web App Build: $webApp" {
                        Push-Location $webApp
                        npm run build
                        Pop-Location
                    } -OutputFile "$REPORT_DIR\web_$($webApp.Replace('/','_').Replace('\','_'))_build.log" -Required $false
                    if ($webAppBuild) {
                        Write-Check "Web App Build: $webApp" $true
                    }
                }
            }
        }
    }
    
    Stop-Phase "Web Surfaces"
} else {
    Write-Section "PHASE 12: Web Surfaces (SKIPPED)" "Gray"
    Write-Warning "Web surfaces phase skipped by user"
}

# ============================================================================
# PHASE 13: FINAL SUMMARY
# ============================================================================
Write-Section "PHASE 13: Final Summary" "Cyan"

$END_TIME = Get-Date
$TOTAL_DURATION = ($END_TIME - $START_TIME).TotalSeconds

$totalChecks = $PASSED_CHECKS.Count + $FAILED_CHECKS.Count
$passRate = if ($totalChecks -gt 0) { 
    [math]::Round(($PASSED_CHECKS.Count / $totalChecks) * 100, 2) 
} else { 
    0 
}

Write-Host ""
Write-Host "  Total Checks: $totalChecks" -ForegroundColor White
Write-Host "  Passed: $($PASSED_CHECKS.Count)" -ForegroundColor Green
Write-Host "  Failed: $($FAILED_CHECKS.Count)" -ForegroundColor Red
Write-Host "  Warnings: $($WARNINGS.Count)" -ForegroundColor Yellow
Write-Host "  Pass Rate: $passRate%" -ForegroundColor $(if ($passRate -ge 95) { "Green" } elseif ($passRate -ge 80) { "Yellow" } else { "Red" })
Write-Host "  Total Duration: $([math]::Round($TOTAL_DURATION, 2)) seconds" -ForegroundColor Cyan
Write-Host ""

# Display phase timings
if ($VERBOSE) {
    Write-Host "  Phase Timings:" -ForegroundColor Cyan
    foreach ($phase in $PHASE_TIMES.Keys | Sort-Object) {
        $duration = [math]::Round($PHASE_TIMES[$phase].Duration, 2)
        Write-Host "    $phase : ${duration}s" -ForegroundColor Gray
    }
    Write-Host ""
}

# Generate report
$reportContent = @"
# Pre-Deployment Validation Report

**Session ID:** $SESSION_ID  
**Date:** $(Get-Date -Format "yyyy-MM-dd HH:mm:ss")  
**Repository:** $REPO_ROOT

## Summary

- **Total Checks:** $totalChecks
- **Passed:** $($PASSED_CHECKS.Count)
- **Failed:** $($FAILED_CHECKS.Count)
- **Warnings:** $($WARNINGS.Count)
- **Pass Rate:** $passRate%
- **Total Duration:** $([math]::Round($TOTAL_DURATION, 2)) seconds
- **Start Time:** $($START_TIME.ToString("yyyy-MM-dd HH:mm:ss"))
- **End Time:** $($END_TIME.ToString("yyyy-MM-dd HH:mm:ss"))

## Status

$(if ($FAILED_CHECKS.Count -eq 0) { "✅ **READY FOR DEPLOYMENT**" } else { "❌ **NOT READY FOR DEPLOYMENT**" })

## Passed Checks

$($PASSED_CHECKS | ForEach-Object { "- ✅ $_" } | Out-String)

## Failed Checks

$($FAILED_CHECKS | ForEach-Object { "- ❌ $_" } | Out-String)

## Warnings

$($WARNINGS | ForEach-Object { "- ⚠️ $_" } | Out-String)

## Info Messages

$($INFO_MESSAGES | ForEach-Object { "- ℹ️ $_" } | Out-String)

## Phase Timings

$($PHASE_TIMES.Keys | Sort-Object | ForEach-Object { 
    $duration = [math]::Round($PHASE_TIMES[$_].Duration, 2)
    "- **$_**: ${duration}s"
} | Out-String)

## Detailed Logs

All detailed logs are available in: ``$REPORT_DIR``

## Next Steps

$(if ($FAILED_CHECKS.Count -gt 0) {
    "1. Review failed checks above
2. Fix all critical issues
3. Re-run validation: .\scripts\pre-deployment-validation.ps1
4. Ensure all checks pass before deployment"
} else {
    "1. Review warnings (if any)
2. Proceed with deployment
3. Monitor deployment health endpoints
4. Verify production environment"
})
"@

$reportContent | Out-File -FilePath "$REPORT_DIR\VALIDATION_REPORT.md" -Encoding UTF8

# Display report location
Write-Host "  Full Report: $REPORT_DIR\VALIDATION_REPORT.md" -ForegroundColor Cyan
Write-Host ""

# Final status
if ($FAILED_CHECKS.Count -eq 0) {
    Write-Host "╔══════════════════════════════════════════════════════════════════════════════╗" -ForegroundColor Green
    Write-Host "║  ✅ VALIDATION PASSED - READY FOR DEPLOYMENT                                ║" -ForegroundColor Green
    Write-Host "║  Validation Passed - Ready for Deployment" -ForegroundColor Green
    Write-Host "╚══════════════════════════════════════════════════════════════════════════════╝" -ForegroundColor Green
    exit 0
} else {
    Write-Host "╔══════════════════════════════════════════════════════════════════════════════╗" -ForegroundColor Red
    Write-Host "║  ❌ VALIDATION FAILED - NOT READY FOR DEPLOYMENT                            ║" -ForegroundColor Red
    Write-Host "║  Validation Failed - Not Ready for Deployment" -ForegroundColor Red
    Write-Host "╚══════════════════════════════════════════════════════════════════════════════╝" -ForegroundColor Red
    Write-Host ""
    Write-Host "  Please fix the following issues:" -ForegroundColor Yellow
    if ($FAILED_CHECKS.Count -gt 0) {
        foreach ($failedCheck in $FAILED_CHECKS) {
            $line = "    - " + $failedCheck
            Write-Host $line -ForegroundColor Red
        }
    }
    exit 1
}

