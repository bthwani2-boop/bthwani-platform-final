@echo off
echo ========================================
echo 🔍 SSoT Monthly Monitoring System
echo 📅 Date: %DATE%
echo ========================================

set criticalIssues=0
set warnings=0

echo.
echo 📁 Phase 1: Master Files Check
if exist "registry/master/Master_OAS_OPERATIONS.csv" (
    echo ✅ Found: registry/master/Master_OAS_OPERATIONS.csv
) else (
    echo ❌ MISSING: registry/master/Master_OAS_OPERATIONS.csv
    set /a criticalIssues+=1
)

if exist "registry/master/Master_TRACEABILITY.csv" (
    echo ✅ Found: registry/master/Master_TRACEABILITY.csv
) else (
    echo ❌ MISSING: registry/master/Master_TRACEABILITY.csv
    set /a criticalIssues+=1
)

if exist "registry/master/Master_OpenAPI.yaml" (
    echo ✅ Found: registry/master/Master_OpenAPI.yaml
) else (
    echo ❌ MISSING: registry/master/Master_OpenAPI.yaml
    set /a criticalIssues+=1
)

echo.
echo 📊 Phase 2: Data Volume Check
powershell -Command "& { if (Test-Path 'registry/master/Master_OAS_OPERATIONS.csv') { $count = (Import-Csv 'registry/master/Master_OAS_OPERATIONS.csv').Count; Write-Host \"📋 OAS Operations: $count\" -ForegroundColor Cyan; if ($count -lt 2300) { exit 1 } } }" >nul 2>&1
if %errorlevel% equ 1 set /a warnings+=1

powershell -Command "& { if (Test-Path 'registry/master/Master_TRACEABILITY.csv') { $count = (Import-Csv 'registry/master/Master_TRACEABILITY.csv').Count; Write-Host \"🔗 Traceability Records: $count\" -ForegroundColor Cyan; if ($count -lt 55000) { exit 1 } } }" >nul 2>&1
if %errorlevel% equ 1 set /a warnings+=1

echo.
echo 📚 Phase 5: Documentation Check
if exist "docs/ssot/README.md" (
    echo ✅ Found: README.md
) else (
    echo ⚠️  Missing: README.md
    set /a warnings+=1
)

if exist "docs/ssot/Master_Files_SSoT.md" (
    echo ✅ Found: Master_Files_SSoT.md
) else (
    echo ⚠️  Missing: Master_Files_SSoT.md
    set /a warnings+=1
)

if exist "docs/ssot/SSOT_CURRENT_STATUS.md" (
    echo ✅ Found: SSOT_CURRENT_STATUS.md
) else (
    echo ⚠️  Missing: SSOT_CURRENT_STATUS.md
    set /a warnings+=1
)

echo.
echo 🏥 Phase 6: Health Assessment
set /a healthScore=100 - (criticalIssues * 20) - (warnings * 5)
if %healthScore% lss 0 set healthScore=0
echo 🏆 Overall Health Score: %healthScore%/100

echo.
echo 📋 SUMMARY
echo Critical Issues: %criticalIssues%
echo Warnings: %warnings%

echo.
echo ✅ SSoT Monthly Monitoring Complete
echo 💡 Schedule next check in 30 days
pause
