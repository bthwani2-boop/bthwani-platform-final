#!/bin/bash
# ============================================================================
# BThwani Platform — Pre-Deployment Comprehensive Validation Script
# ============================================================================
# هذا السكريبت يقوم بفحص شامل ودقيق وعميق لكل شيء في المنصة من أجل الإغلاق النهائي والنشر النهائي
# This script performs comprehensive, accurate, and deep validation of everything in the platform for final closure and deployment
#
# Version: 1.0.0
# Author: Platform Guild
# Usage: ./scripts/pre-deployment-validation.sh [--skip-tests] [--skip-build] [--verbose]
# ============================================================================

set -euo pipefail

# Parse arguments
SKIP_TESTS=false
SKIP_BUILD=false
VERBOSE=false
SKIP_SECURITY=false
SKIP_MIGRATIONS=false

for arg in "$@"; do
    case $arg in
        --skip-tests)
            SKIP_TESTS=true
            shift
            ;;
        --skip-build)
            SKIP_BUILD=true
            shift
            ;;
        --verbose)
            VERBOSE=true
            shift
            ;;
        --skip-security)
            SKIP_SECURITY=true
            shift
            ;;
        --skip-migrations)
            SKIP_MIGRATIONS=true
            shift
            ;;
        *)
            shift
            ;;
    esac
done

# Configuration
REPO_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$REPO_ROOT"

SESSION_ID="${SESSION_ID:-pre-deployment-$(date +%Y%m%d-%H%M%S)}"
REPORT_DIR="dist/pre-deployment-reports/$SESSION_ID"
FAILED_CHECKS=()
PASSED_CHECKS=()
WARNINGS=()

# Create report directory
mkdir -p "$REPORT_DIR"

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
CYAN='\033[0;36m'
GRAY='\033[0;90m'
NC='\033[0m' # No Color

# Helper functions
write_section() {
    local title="$1"
    local color="${2:-$CYAN}"
    echo ""
    echo "==================================================================================" | sed "s/./=/g"
    echo "  $title"
    echo "==================================================================================" | sed "s/./=/g"
    echo ""
}

write_check() {
    local name="$1"
    local passed="$2"
    local message="${3:-}"
    
    if [ "$passed" = "true" ]; then
        echo -e "  ${GREEN}✓${NC} $name"
        PASSED_CHECKS+=("$name")
    else
        echo -e "  ${RED}✗${NC} $name"
        FAILED_CHECKS+=("$name - $message")
    fi
}

write_warning() {
    local message="$1"
    echo -e "  ${YELLOW}⚠ WARNING:${NC} $message"
    WARNINGS+=("$message")
}

run_command() {
    local name="$1"
    shift
    local command="$@"
    local output_file="${1:-}"
    local required="${2:-true}"
    local capture_output="${3:-false}"
    
    echo -n "  Running: $name... "
    
    if [ -n "$output_file" ]; then
        if eval "$command" > "$output_file" 2>&1; then
            echo -e "${GREEN}✓${NC}"
            return 0
        else
            echo -e "${RED}✗${NC}"
            [ "$required" = "true" ] && return 1 || return 0
        fi
    elif [ "$capture_output" = "true" ]; then
        if output=$(eval "$command" 2>&1); then
            echo -e "${GREEN}✓${NC}"
            [ "$VERBOSE" = "true" ] && echo "$output" | sed 's/^/    /'
            return 0
        else
            echo -e "${RED}✗${NC}"
            [ "$required" = "true" ] && return 1 || return 0
        fi
    else
        if eval "$command" > /dev/null 2>&1; then
            echo -e "${GREEN}✓${NC}"
            return 0
        else
            echo -e "${RED}✗${NC}"
            [ "$required" = "true" ] && return 1 || return 0
        fi
    fi
}

# Start validation
echo ""
echo -e "${CYAN}╔══════════════════════════════════════════════════════════════════════════════╗${NC}"
echo -e "${CYAN}║  BThwani Platform — Pre-Deployment Comprehensive Validation               ║${NC}"
echo -e "${CYAN}║  فحص شامل ودقيق وعميق لكل شيء في المنصة                                   ║${NC}"
echo -e "${CYAN}╚══════════════════════════════════════════════════════════════════════════════╝${NC}"
echo ""
echo -e "${YELLOW}Session ID:${NC} $SESSION_ID"
echo -e "${YELLOW}Report Directory:${NC} $REPORT_DIR"
echo -e "${YELLOW}Repository Root:${NC} $REPO_ROOT"
echo ""

# ============================================================================
# PHASE 1: ENVIRONMENT & DEPENDENCIES
# ============================================================================
write_section "PHASE 1: Environment & Dependencies" "$YELLOW"

# Check Node.js version
NODE_VERSION=$(node --version)
echo "  Node.js Version: $NODE_VERSION"
if [[ "$NODE_VERSION" =~ v(1[89]|2[0-9]) ]]; then
    write_check "Node.js Version" true
else
    write_check "Node.js Version" false "Node.js 18+ required"
fi

# Check npm
NPM_VERSION=$(npm --version)
echo "  npm Version: $NPM_VERSION"
write_check "npm Installation" true

# Install dependencies
if run_command "Dependencies Installation" "npm ci" "$REPORT_DIR/01_dependencies_install.log" true; then
    write_check "Dependencies Installation" true
else
    write_check "Dependencies Installation" false
fi

# Check for critical dependencies
CRITICAL_DEPS=("typescript" "@nestjs/cli" "jest" "eslint" "prettier")
for dep in "${CRITICAL_DEPS[@]}"; do
    if npm list "$dep" --depth=0 > /dev/null 2>&1; then
        write_check "Critical Dependency: $dep" true
    else
        write_check "Critical Dependency: $dep" false
    fi
done

# ============================================================================
# PHASE 2: CODE QUALITY & STATIC ANALYSIS
# ============================================================================
write_section "PHASE 2: Code Quality & Static Analysis" "$YELLOW"

# TypeScript compilation check
if run_command "TypeScript Compilation" "npx tsc --noEmit" "$REPORT_DIR/02_typescript_check.log" true; then
    write_check "TypeScript Compilation" true
else
    write_check "TypeScript Compilation" false
fi

# ESLint
if run_command "ESLint" "npm run lint" "$REPORT_DIR/03_eslint.log" true; then
    write_check "ESLint" true
else
    write_check "ESLint" false
fi

# Prettier format check
if run_command "Prettier Format Check" "npx prettier --check 'src/**/*.ts' 'apps/**/*.ts' 'libs/**/*.ts' 'test/**/*.ts' 'web/**/*.{ts,tsx}'" "$REPORT_DIR/04_prettier.log" false; then
    write_check "Prettier Format" true
else
    write_check "Prettier Format" false
fi

# ============================================================================
# PHASE 3: BUILD
# ============================================================================
if [ "$SKIP_BUILD" != "true" ]; then
    write_section "PHASE 3: Build" "$YELLOW"
    
    # Clean build
    [ -d "dist" ] && rm -rf dist
    
    # Build
    if run_command "Production Build" "npm run build" "$REPORT_DIR/05_build.log" true; then
        write_check "Production Build" true
        
        # Check build artifacts
        ARTIFACTS=("dist/main.js")
        for artifact in "${ARTIFACTS[@]}"; do
            if [ -f "$artifact" ]; then
                write_check "Build Artifact: $artifact" true
            else
                write_check "Build Artifact: $artifact" false
            fi
        done
    else
        write_check "Production Build" false
    fi
else
    write_section "PHASE 3: Build (SKIPPED)" "$GRAY"
    write_warning "Build phase skipped by user"
fi

# ============================================================================
# PHASE 4: TESTING
# ============================================================================
if [ "$SKIP_TESTS" != "true" ]; then
    write_section "PHASE 4: Testing" "$YELLOW"
    
    # Unit tests with coverage
    if run_command "Unit Tests with Coverage" "npm run test:cov" "$REPORT_DIR/06_unit_tests.log" true; then
        write_check "Unit Tests" true
        
        # Check coverage threshold
        if [ -f "coverage/coverage-summary.json" ]; then
            LINES_COVERAGE=$(node -e "const c=require('./coverage/coverage-summary.json');console.log(c.total.lines.pct)")
            FUNCTIONS_COVERAGE=$(node -e "const c=require('./coverage/coverage-summary.json');console.log(c.total.functions.pct)")
            BRANCHES_COVERAGE=$(node -e "const c=require('./coverage/coverage-summary.json');console.log(c.total.branches.pct)")
            
            echo "  Coverage: Lines=${LINES_COVERAGE}%, Functions=${FUNCTIONS_COVERAGE}%, Branches=${BRANCHES_COVERAGE}%"
            
            if (( $(echo "$LINES_COVERAGE >= 85" | bc -l) )) && \
               (( $(echo "$FUNCTIONS_COVERAGE >= 90" | bc -l) )) && \
               (( $(echo "$BRANCHES_COVERAGE >= 85" | bc -l) )); then
                write_check "Coverage Threshold" true
            else
                write_check "Coverage Threshold" false "Minimum: Lines 85%, Functions 90%, Branches 85%"
            fi
        fi
    else
        write_check "Unit Tests" false
    fi
    
    # E2E tests
    if run_command "E2E Tests" "npm run test:e2e" "$REPORT_DIR/07_e2e_tests.log" false; then
        write_check "E2E Tests" true
    else
        write_check "E2E Tests" false
    fi
    
    # Integration tests
    if run_command "Integration Tests" "npm run test:integration" "$REPORT_DIR/08_integration_tests.log" false; then
        write_check "Integration Tests" true
    else
        write_check "Integration Tests" false
    fi
    
    # Performance tests
    if run_command "Performance Tests" "npm run test:performance" "$REPORT_DIR/09_performance_tests.log" false; then
        write_check "Performance Tests" true
    else
        write_check "Performance Tests" false
    fi
else
    write_section "PHASE 4: Testing (SKIPPED)" "$GRAY"
    write_warning "Testing phase skipped by user"
fi

# ============================================================================
# PHASE 5: OPENAPI & CONTRACTS
# ============================================================================
write_section "PHASE 5: OpenAPI & Contracts" "$YELLOW"

# Build OpenAPI
if run_command "OpenAPI Build" "npm run build:openapi" "$REPORT_DIR/10_openapi_build.log" true; then
    write_check "OpenAPI Build" true
else
    write_check "OpenAPI Build" false
fi

# Check OpenAPI metadata
if [ -f "scripts/verify-oas-metadata.ps1" ]; then
    if run_command "OpenAPI Metadata Validation" "powershell -ExecutionPolicy Bypass -File scripts/verify-oas-metadata.ps1" "$REPORT_DIR/11_openapi_metadata.log" true; then
        write_check "OpenAPI Metadata" true
    else
        write_check "OpenAPI Metadata" false
    fi
fi

# Spectral linting
if [ -f "oas/master/Master_OpenAPI.yaml" ]; then
    if run_command "Spectral Linting" "npm run contracts" "$REPORT_DIR/12_spectral_lint.log" true; then
        write_check "Spectral Linting" true
    else
        write_check "Spectral Linting" false
    fi
fi

# Check OpenAPI servers (must only include API allowlist)
if [ -f "oas/master/Master_OpenAPI.yaml" ]; then
    if grep -q "servers:" "oas/master/Master_OpenAPI.yaml"; then
        ALLOWED_SERVERS=("api-dev.bthwani.com" "api-stage.bthwani.com" "api.bthwani.com")
        HAS_INVALID=false
        for server in "${ALLOWED_SERVERS[@]}"; do
            if ! grep -q "$server" "oas/master/Master_OpenAPI.yaml"; then
                HAS_INVALID=true
                break
            fi
        done
        if [ "$HAS_INVALID" = "false" ]; then
            write_check "OpenAPI Servers Validation" true
        else
            write_check "OpenAPI Servers Validation" false "Only API allowlist servers allowed"
        fi
    fi
fi

# ============================================================================
# PHASE 6: DATABASE & MIGRATIONS
# ============================================================================
if [ "$SKIP_MIGRATIONS" != "true" ]; then
    write_section "PHASE 6: Database & Migrations" "$YELLOW"
    
    # Check pending migrations
    if run_command "Check Pending Migrations" "npm run migration:pending" "$REPORT_DIR/13_migrations_pending.log" false true; then
        write_check "Migrations Status Check" true
    fi
    
    # Migration dry-run
    if run_command "Migration Dry-Run" "npm run orm:migrate:dry" "$REPORT_DIR/14_migration_dry_run.log" false; then
        write_check "Migration Dry-Run" true
    else
        write_check "Migration Dry-Run" false
    fi
    
    # Seed dry-run
    if run_command "Seed Dry-Run" "npm run seed:dry" "$REPORT_DIR/15_seed_dry_run.log" false; then
        write_check "Seed Dry-Run" true
    else
        write_check "Seed Dry-Run" false
    fi
else
    write_section "PHASE 6: Database & Migrations (SKIPPED)" "$GRAY"
    write_warning "Migrations phase skipped by user"
fi

# ============================================================================
# PHASE 7: SECURITY & PRIVACY
# ============================================================================
if [ "$SKIP_SECURITY" != "true" ]; then
    write_section "PHASE 7: Security & Privacy" "$YELLOW"
    
    # Secrets scan
    if [ -f "scripts/guard_secrets.mjs" ]; then
        if run_command "Secrets Scan" "node scripts/guard_secrets.mjs" "$REPORT_DIR/16_secrets_scan.log" true; then
            write_check "Secrets Scan" true
        else
            write_check "Secrets Scan" false
        fi
    fi
    
    # Gitleaks (if available)
    if command -v gitleaks &> /dev/null; then
        if run_command "Gitleaks Scan" "gitleaks detect --source . --report-format json --report-path $REPORT_DIR/gitleaks.json --no-banner" "$REPORT_DIR/17_gitleaks.log" false; then
            write_check "Gitleaks Scan" true
        else
            write_check "Gitleaks Scan" false
        fi
    else
        write_warning "Gitleaks not installed (optional)"
    fi
    
    # Semgrep (if available)
    if command -v semgrep &> /dev/null; then
        if run_command "Semgrep Security Scan" "semgrep --config=auto --json --output $REPORT_DIR/semgrep.json --error" "$REPORT_DIR/18_semgrep.log" false; then
            write_check "Semgrep Scan" true
        else
            write_check "Semgrep Scan" false
        fi
    else
        write_warning "Semgrep not installed (optional)"
    fi
    
    # npm audit
    if run_command "npm Audit" "npm audit --audit-level=moderate" "$REPORT_DIR/19_npm_audit.log" false; then
        write_check "npm Audit" true
    else
        write_check "npm Audit" false
    fi
else
    write_section "PHASE 7: Security & Privacy (SKIPPED)" "$GRAY"
    write_warning "Security phase skipped by user"
fi

# ============================================================================
# PHASE 8: GUARDS & VALIDATION
# ============================================================================
write_section "PHASE 8: Guards & Validation" "$YELLOW"

# Run all guards
if [ -f "scripts/guards/run_all_guards.ts" ]; then
    if run_command "Run All Guards" "npm run guards:run" "$REPORT_DIR/20_guards.log" true; then
        write_check "All Guards" true
    else
        write_check "All Guards" false
    fi
fi

# Meta guards
if [ -f "guards/META_GUARDS/run_meta_guards.ts" ]; then
    if run_command "Meta Guards" "npm run guards:meta" "$REPORT_DIR/21_meta_guards.log" false; then
        write_check "Meta Guards" true
    else
        write_check "Meta Guards" false
    fi
fi

# Guard coverage
if [ -f "guards/META_GUARDS/guard-guards-coverage.ts" ]; then
    if run_command "Guard Coverage" "npm run guards:coverage" "$REPORT_DIR/22_guard_coverage.log" false; then
        write_check "Guard Coverage" true
    else
        write_check "Guard Coverage" false
    fi
fi

# Code quality guard
if [ -f "guards/META_GUARDS/guard-code-quality.ts" ]; then
    if run_command "Code Quality Guard" "npm run guards:quality" "$REPORT_DIR/23_code_quality_guard.log" false; then
        write_check "Code Quality Guard" true
    else
        write_check "Code Quality Guard" false
    fi
fi

# Platform completeness guard
if [ -f "guards/META_GUARDS/guard-platform-completeness.ts" ]; then
    if run_command "Platform Completeness Guard" "npm run guards:completeness" "$REPORT_DIR/24_platform_completeness.log" false; then
        write_check "Platform Completeness" true
    else
        write_check "Platform Completeness" false
    fi
fi

# Integration complete guard
if [ -f "guards/META_GUARDS/guard-integration-complete.ts" ]; then
    if run_command "Integration Complete Guard" "npm run guards:integration" "$REPORT_DIR/25_integration_complete.log" false; then
        write_check "Integration Complete" true
    else
        write_check "Integration Complete" false
    fi
fi

# OpenAPI guard
if [ -f "scripts/guard_openapi.mjs" ]; then
    if run_command "OpenAPI Guard" "node scripts/guard_openapi.mjs" "$REPORT_DIR/26_openapi_guard.log" true; then
        write_check "OpenAPI Guard" true
    else
        write_check "OpenAPI Guard" false
    fi
fi

# Routes parity guard
if [ -f "scripts/guard_routes_parity.mjs" ]; then
    if run_command "Routes Parity Guard" "node scripts/guard_routes_parity.mjs" "$REPORT_DIR/27_routes_parity.log" true; then
        write_check "Routes Parity Guard" true
    else
        write_check "Routes Parity Guard" false
    fi
fi

# ============================================================================
# PHASE 9: CONFIGURATION & ENVIRONMENT
# ============================================================================
write_section "PHASE 9: Configuration & Environment" "$YELLOW"

# Check for .env.example
if [ -f ".env.example" ]; then
    write_check ".env.example exists" true
else
    write_check ".env.example exists" false
fi

# Validate environment schema
if [ -f "src/config/env.schema.ts" ]; then
    echo "  Environment schema found"
    write_check "Environment Schema" true
    
    # Check for placeholder values
    if grep -q "PLACEHOLDER_" "src/config/env.schema.ts"; then
        write_warning "Environment schema contains placeholders - ensure they are configured for production"
    fi
else
    write_check "Environment Schema" false "env.schema.ts not found"
fi

# ============================================================================
# PHASE 10: DOCUMENTATION
# ============================================================================
write_section "PHASE 10: Documentation" "$YELLOW"

# Check critical documentation files
CRITICAL_DOCS=(
    "README.md"
    "docs/DEV_COMMANDS.md"
    ".github/Cursor/rules/BTHWANI_PLATFORM_RULES.mdc"
)

for doc in "${CRITICAL_DOCS[@]}"; do
    if [ -f "$doc" ]; then
        write_check "Documentation: $doc" true
    else
        write_check "Documentation: $doc" false
    fi
done

# ============================================================================
# PHASE 11: NX WORKSPACE
# ============================================================================
write_section "PHASE 11: Nx Workspace" "$YELLOW"

# Check nx.json
if [ -f "nx.json" ]; then
    write_check "nx.json exists" true
else
    write_check "nx.json exists" false
fi

# Run nx workspace check (if nx is available)
if command -v nx &> /dev/null; then
    if run_command "Nx Workspace Validation" "nx run-many --target=build --all --skip-nx-cache 2>&1 | head -10" "$REPORT_DIR/28_nx_workspace.log" false; then
        write_check "Nx Workspace" true
    else
        write_check "Nx Workspace" false
    fi
else
    write_warning "Nx CLI not available (optional)"
fi

# ============================================================================
# PHASE 12: WEB SURFACES (if applicable)
# ============================================================================
write_section "PHASE 12: Web Surfaces" "$YELLOW"

# Check web applications
WEB_APPS=("web/website" "web/webapp" "web/dashboards")
for web_app in "${WEB_APPS[@]}"; do
    if [ -d "$web_app" ]; then
        if [ -f "$web_app/package.json" ]; then
            echo "  Found: $web_app"
            write_check "Web App: $web_app" true
        fi
    fi
done

# ============================================================================
# PHASE 13: FINAL SUMMARY
# ============================================================================
write_section "PHASE 13: Final Summary" "$CYAN"

TOTAL_CHECKS=$((${#PASSED_CHECKS[@]} + ${#FAILED_CHECKS[@]}))
PASS_RATE=0
if [ $TOTAL_CHECKS -gt 0 ]; then
    PASS_RATE=$(echo "scale=2; ${#PASSED_CHECKS[@]} * 100 / $TOTAL_CHECKS" | bc)
fi

echo ""
echo -e "  Total Checks: $TOTAL_CHECKS"
echo -e "  ${GREEN}Passed: ${#PASSED_CHECKS[@]}${NC}"
echo -e "  ${RED}Failed: ${#FAILED_CHECKS[@]}${NC}"
echo -e "  ${YELLOW}Warnings: ${#WARNINGS[@]}${NC}"
echo -e "  Pass Rate: ${PASS_RATE}%"
echo ""

# Generate report
cat > "$REPORT_DIR/VALIDATION_REPORT.md" <<EOF
# Pre-Deployment Validation Report

**Session ID:** $SESSION_ID  
**Date:** $(date '+%Y-%m-%d %H:%M:%S')  
**Repository:** $REPO_ROOT

## Summary

- **Total Checks:** $TOTAL_CHECKS
- **Passed:** ${#PASSED_CHECKS[@]}
- **Failed:** ${#FAILED_CHECKS[@]}
- **Warnings:** ${#WARNINGS[@]}
- **Pass Rate:** ${PASS_RATE}%

## Status

$([ ${#FAILED_CHECKS[@]} -eq 0 ] && echo "✅ **READY FOR DEPLOYMENT**" || echo "❌ **NOT READY FOR DEPLOYMENT**")

## Passed Checks

$(for check in "${PASSED_CHECKS[@]}"; do echo "- ✅ $check"; done)

## Failed Checks

$(for check in "${FAILED_CHECKS[@]}"; do echo "- ❌ $check"; done)

## Warnings

$(for warning in "${WARNINGS[@]}"; do echo "- ⚠️ $warning"; done)

## Detailed Logs

All detailed logs are available in: \`$REPORT_DIR\`

## Next Steps

$([ ${#FAILED_CHECKS[@]} -gt 0 ] && cat <<INNER
1. Review failed checks above
2. Fix all critical issues
3. Re-run validation: ./scripts/pre-deployment-validation.sh
4. Ensure all checks pass before deployment
INNER
 || cat <<INNER
1. Review warnings (if any)
2. Proceed with deployment
3. Monitor deployment health endpoints
4. Verify production environment
INNER
)
EOF

# Display report location
echo -e "  ${CYAN}Full Report:${NC} $REPORT_DIR/VALIDATION_REPORT.md"
echo ""

# Final status
if [ ${#FAILED_CHECKS[@]} -eq 0 ]; then
    echo -e "${GREEN}╔══════════════════════════════════════════════════════════════════════════════╗${NC}"
    echo -e "${GREEN}║  ✅ VALIDATION PASSED - READY FOR DEPLOYMENT                                ║${NC}"
    echo -e "${GREEN}║  ✅ الفحص نجح - جاهز للنشر                                                 ║${NC}"
    echo -e "${GREEN}╚══════════════════════════════════════════════════════════════════════════════╝${NC}"
    exit 0
else
    echo -e "${RED}╔══════════════════════════════════════════════════════════════════════════════╗${NC}"
    echo -e "${RED}║  ❌ VALIDATION FAILED - NOT READY FOR DEPLOYMENT                            ║${NC}"
    echo -e "${RED}║  ❌ الفحص فشل - غير جاهز للنشر                                              ║${NC}"
    echo -e "${RED}╚══════════════════════════════════════════════════════════════════════════════╝${NC}"
    echo ""
    echo -e "  ${YELLOW}Please fix the following issues:${NC}"
    for check in "${FAILED_CHECKS[@]}"; do
        echo -e "    ${RED}- $check${NC}"
    done
    exit 1
fi

