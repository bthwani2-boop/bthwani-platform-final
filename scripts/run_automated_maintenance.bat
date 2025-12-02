@echo off
echo ========================================
echo 🔧 SSoT Automated Maintenance System
echo 📅 Date: %DATE% %TIME%
echo ========================================

echo.
echo Select maintenance option:
echo [1] Quick Check (file integrity + coverage)
echo [2] Full Maintenance (all checks + backup)
echo [3] Generate Reports Only
echo [4] Backup Data Only
echo [5] Validate Consistency Only
echo.

set /p choice="Enter your choice (1-5): "

if "%choice%"=="1" (
    echo.
    echo 🚀 Running Quick Check...
    powershell -ExecutionPolicy Bypass -File "ssot_automated_maintenance.ps1" -QuickCheck
) else if "%choice%"=="2" (
    echo.
    echo 🚀 Running Full Maintenance...
    powershell -ExecutionPolicy Bypass -File "ssot_automated_maintenance.ps1" -FullMaintenance
) else if "%choice%"=="3" (
    echo.
    echo 🚀 Generating Reports...
    powershell -ExecutionPolicy Bypass -File "ssot_automated_maintenance.ps1" -GenerateReports
) else if "%choice%"=="4" (
    echo.
    echo 🚀 Backing up Data...
    powershell -ExecutionPolicy Bypass -File "ssot_automated_maintenance.ps1" -BackupData
) else if "%choice%"=="5" (
    echo.
    echo 🚀 Validating Consistency...
    powershell -ExecutionPolicy Bypass -File "ssot_automated_maintenance.ps1" -ValidateConsistency
) else (
    echo.
    echo ❌ Invalid choice. Please run again and select 1-5.
    goto :end
)

echo.
echo ✅ Maintenance operation completed.
echo 📄 Check logs and reports for detailed results.

:end
echo.
echo Press any key to exit...
pause >nul
