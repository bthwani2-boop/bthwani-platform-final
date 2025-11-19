# Run All Fixes - Complete Fix Script
# This script runs all fix operations sequentially

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  RUNNING ALL FIXES" -ForegroundColor Cyan
Write-Host "  100% Accurate Fix Process" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Step 1: Run Fix Script
Write-Host "[Step 1/3] Running FIX_ALL_ISSUES.ps1..." -ForegroundColor Yellow
powershell -ExecutionPolicy Bypass -File guards/META_GUARDS/FIX_ALL_ISSUES.ps1
Write-Host ""

# Step 2: Verify Fixes
Write-Host "[Step 2/3] Running VERIFY_FIXES.ps1..." -ForegroundColor Yellow
powershell -ExecutionPolicy Bypass -File guards/META_GUARDS/VERIFY_FIXES.ps1
Write-Host ""

# Step 3: Comprehensive Verification
Write-Host "[Step 3/3] Running COMPREHENSIVE_VERIFY.ps1..." -ForegroundColor Yellow
powershell -ExecutionPolicy Bypass -File guards/META_GUARDS/COMPREHENSIVE_VERIFY.ps1
Write-Host ""

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  ALL FIXES COMPLETED" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

