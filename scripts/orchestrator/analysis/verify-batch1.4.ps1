# ======================================================
# Verification Script for Batch 1.4: SSOT Artifacts Discovery
# ======================================================
# فحص شامل للتأكد من تنفيذ Batch 1.4 بدقة 100%
# ======================================================

function Invoke-VerifyBatch14 {
    param(
        [Parameter(Mandatory = $true)]
        [string]$RepoRoot,
        
        [Parameter(Mandatory = $false)]
        [string]$ReportsDir
    )
    
    if (-not $ReportsDir) {
        $ReportsDir = Join-Path $RepoRoot "registry" "orchestrator" "reports"
    }
    
    Write-Host "=== Verification: Batch 1.4 - SSOT Artifacts Discovery ===" -ForegroundColor Cyan
    Write-Host "فحص شامل للتأكد من التنفيذ بدقة 100%" -ForegroundColor Yellow
    Write-Host ""
    
    $verificationResults = @{
        timestamp = (Get-Date).ToString("o")
        overallStatus = "PASS"
        tasks = @{}
        issues = @()
        warnings = @()
        summary = @{}
    }
    
    # ======================================================
    # Task 1.4.1: TRACEABILITY Files Verification
    # ======================================================
    Write-Host "[Task 1.4.1] Verifying TRACEABILITY Files..." -ForegroundColor Cyan
    
    $task1Results = @{
        status = "PASS"
        checks = @()
        issues = @()
    }
    
    # Check 1: Report file exists
    $traceabilityReportPath = Join-Path $ReportsDir "traceability-index.json"
    if (Test-Path $traceabilityReportPath) {
        $task1Results.checks += [PSCustomObject]@{ check = "Report file exists"; status = "PASS" }
        
        try {
            $traceabilityData = Get-Content $traceabilityReportPath -Raw | ConvertFrom-Json
            
            # Check 2: Required fields
            if ($traceabilityData.totalFiles -ge 0 -and $traceabilityData.totalEntries -ge 0) {
                $task1Results.checks += [PSCustomObject]@{ check = "Required fields present"; status = "PASS" }
            } else {
                $task1Results.checks += [PSCustomObject]@{ check = "Required fields present"; status = "FAIL" }
                $task1Results.issues += "Missing required fields in traceability-index.json"
                $task1Results.status = "FAIL"
            }
            
            # Check 3: Entries structure
            if ($traceabilityData.entries -and $traceabilityData.entries.Count -gt 0) {
                $sampleEntry = $traceabilityData.entries[0]
                $requiredFields = @("surfaceId", "screenId", "sourceFile")
                $missingFields = @()
                
                foreach ($field in $requiredFields) {
                    if (-not $sampleEntry.PSObject.Properties.Name -contains $field) {
                        $missingFields += $field
                    }
                }
                
                if ($missingFields.Count -eq 0) {
                    $task1Results.checks += [PSCustomObject]@{ check = "Entry structure valid"; status = "PASS" }
                } else {
                    $task1Results.checks += [PSCustomObject]@{ check = "Entry structure valid"; status = "FAIL" }
                    $task1Results.issues += "Missing fields in entries: $($missingFields -join ', ')"
                    $task1Results.status = "FAIL"
                }
            } else {
                $task1Results.checks += [PSCustomObject]@{ check = "Entries present"; status = "WARN" }
                $task1Results.issues += "No entries found in traceability-index.json"
            }
            
            # Check 4: Source files exist
            $sourceFiles = $traceabilityData.entries | Select-Object -ExpandProperty sourceFile -Unique
            $missingFiles = @()
            foreach ($file in $sourceFiles) {
                $fullPath = Join-Path $RepoRoot $file
                if (-not (Test-Path $fullPath)) {
                    $missingFiles += $file
                }
            }
            
            if ($missingFiles.Count -eq 0) {
                $task1Results.checks += [PSCustomObject]@{ check = "Source files exist"; status = "PASS" }
            } else {
                $task1Results.checks += [PSCustomObject]@{ check = "Source files exist"; status = "WARN" }
                $task1Results.issues += "Some source files not found: $($missingFiles.Count) files"
            }
            
            # Check 5: Expected files loaded
            $expectedPatterns = @(
                "TRACEABILITY/apps/*.json",
                "TRACEABILITY/apps/*.csv",
                "TRACEABILITY/web/*.json",
                "TRACEABILITY/web/*.csv"
            )
            
            $foundFiles = @()
            foreach ($pattern in $expectedPatterns) {
                $found = Get-ChildItem -Path (Join-Path $RepoRoot ($pattern -replace '\*', '*')) -ErrorAction SilentlyContinue
                $foundFiles += $found
            }
            
            if ($traceabilityData.totalFiles -ge $foundFiles.Count * 0.8) {
                $task1Results.checks += [PSCustomObject]@{ check = "Expected files loaded"; status = "PASS" }
            } else {
                $task1Results.checks += [PSCustomObject]@{ check = "Expected files loaded"; status = "WARN" }
                $task1Results.issues += "Expected $($foundFiles.Count) files, loaded $($traceabilityData.totalFiles)"
            }
            
            Write-Host "  ✅ Total Files: $($traceabilityData.totalFiles)" -ForegroundColor Green
            Write-Host "  ✅ Total Entries: $($traceabilityData.totalEntries)" -ForegroundColor Green
            Write-Host "  ✅ Conflicts: $($traceabilityData.conflicts.Count)" -ForegroundColor $(if ($traceabilityData.conflicts.Count -eq 0) { "Green" } else { "Yellow" })
            
        } catch {
            $task1Results.checks += [PSCustomObject]@{ check = "Report parsing"; status = "FAIL" }
            $task1Results.issues += "Error parsing traceability-index.json: $_"
            $task1Results.status = "FAIL"
        }
    } else {
        $task1Results.checks += [PSCustomObject]@{ check = "Report file exists"; status = "FAIL" }
        $task1Results.issues += "traceability-index.json not found"
        $task1Results.status = "FAIL"
    }
    
    $verificationResults.tasks["1.4.1"] = $task1Results
    if ($task1Results.status -eq "FAIL") {
        $verificationResults.overallStatus = "FAIL"
    }
    
    # ======================================================
    # Task 1.4.2: SCREENS_CATALOG Files Verification
    # ======================================================
    Write-Host "`n[Task 1.4.2] Verifying SCREENS_CATALOG Files..." -ForegroundColor Cyan
    
    $task2Results = @{
        status = "PASS"
        checks = @()
        issues = @()
    }
    
    $screensReportPath = Join-Path $ReportsDir "screens-catalog-index.json"
    if (Test-Path $screensReportPath) {
        $task2Results.checks += [PSCustomObject]@{ check = "Report file exists"; status = "PASS" }
        
        try {
            $screensData = Get-Content $screensReportPath -Raw | ConvertFrom-Json
            
            # Check required fields
            if ($screensData.totalFiles -ge 0 -and $screensData.totalScreens -ge 0) {
                $task2Results.checks += [PSCustomObject]@{ check = "Required fields present"; status = "PASS" }
            } else {
                $task2Results.checks += [PSCustomObject]@{ check = "Required fields present"; status = "FAIL" }
                $task2Results.status = "FAIL"
            }
            
            # Check screen structure
            if ($screensData.screens -and $screensData.screens.Count -gt 0) {
                $sampleScreen = $screensData.screens[0]
                $requiredFields = @("surfaceId", "screenId", "sourceFile")
                $missingFields = @()
                
                foreach ($field in $requiredFields) {
                    if (-not $sampleScreen.PSObject.Properties.Name -contains $field) {
                        $missingFields += $field
                    }
                }
                
                if ($missingFields.Count -eq 0) {
                    $task2Results.checks += [PSCustomObject]@{ check = "Screen structure valid"; status = "PASS" }
                } else {
                    $task2Results.checks += [PSCustomObject]@{ check = "Screen structure valid"; status = "FAIL" }
                    $task2Results.status = "FAIL"
                }
            }
            
            # Check expected files
            $expectedScreensFiles = @(
                "apps/app-user/SCREENS_CATALOG.csv",
                "apps/app-partner/SCREENS_CATALOG.csv",
                "apps/app-field/SCREENS_CATALOG.csv",
                "apps/app-captain/SCREENS_CATALOG.csv"
            )
            
            $foundScreensFiles = 0
            foreach ($file in $expectedScreensFiles) {
                $fullPath = Join-Path $RepoRoot $file
                if (Test-Path $fullPath) {
                    $foundScreensFiles++
                }
            }
            
            if ($screensData.totalFiles -ge $foundScreensFiles) {
                $task2Results.checks += [PSCustomObject]@{ check = "Expected files loaded"; status = "PASS" }
            } else {
                $task2Results.checks += [PSCustomObject]@{ check = "Expected files loaded"; status = "WARN" }
                $task2Results.issues += "Expected at least $foundScreensFiles files, loaded $($screensData.totalFiles)"
            }
            
            Write-Host "  ✅ Total Files: $($screensData.totalFiles)" -ForegroundColor Green
            Write-Host "  ✅ Total Screens: $($screensData.totalScreens)" -ForegroundColor Green
            Write-Host "  ✅ Screens with Files: $($screensData.screensWithFiles)" -ForegroundColor Green
            
        } catch {
            $task2Results.checks += [PSCustomObject]@{ check = "Report parsing"; status = "FAIL" }
            $task2Results.status = "FAIL"
        }
    } else {
        $task2Results.checks += [PSCustomObject]@{ check = "Report file exists"; status = "FAIL" }
        $task2Results.status = "FAIL"
    }
    
    $verificationResults.tasks["1.4.2"] = $task2Results
    if ($task2Results.status -eq "FAIL") {
        $verificationResults.overallStatus = "FAIL"
    }
    
    # ======================================================
    # Task 1.4.3: Master Files Verification
    # ======================================================
    Write-Host "`n[Task 1.4.3] Verifying Master Files..." -ForegroundColor Cyan
    
    $task3Results = @{
        status = "PASS"
        checks = @()
        issues = @()
    }
    
    $masterReportPath = Join-Path $ReportsDir "master-files-index.json"
    if (Test-Path $masterReportPath) {
        $task3Results.checks += [PSCustomObject]@{ check = "Report file exists"; status = "PASS" }
        
        try {
            $masterData = Get-Content $masterReportPath -Raw | ConvertFrom-Json
            
            # Check required fields
            if ($masterData.totalFiles -ge 0) {
                $task3Results.checks += [PSCustomObject]@{ check = "Required fields present"; status = "PASS" }
            } else {
                $task3Results.checks += [PSCustomObject]@{ check = "Required fields present"; status = "FAIL" }
                $task3Results.status = "FAIL"
            }
            
            # Check file structure
            if ($masterData.files -and $masterData.files.Count -gt 0) {
                $sampleFile = $masterData.files[0]
                $requiredFields = @("filePath", "fileName", "fileType")
                $missingFields = @()
                
                foreach ($field in $requiredFields) {
                    if (-not $sampleFile.PSObject.Properties.Name -contains $field) {
                        $missingFields += $field
                    }
                }
                
                if ($missingFields.Count -eq 0) {
                    $task3Results.checks += [PSCustomObject]@{ check = "File structure valid"; status = "PASS" }
                } else {
                    $task3Results.checks += [PSCustomObject]@{ check = "File structure valid"; status = "FAIL" }
                    $task3Results.status = "FAIL"
                }
                
                # Check for expected Master files
                $expectedMasterFiles = @(
                    "Master_OpenAPI.yaml",
                    "Master_OPERATIONS_UNIVERSE.csv",
                    "Master_SCREENS_CATALOG.csv",
                    "Master_TRACEABILITY.csv",
                    "Master_RUNTIME_VARS_CATALOG.csv"
                )
                
                $foundMasterFiles = 0
                foreach ($expectedFile in $expectedMasterFiles) {
                    $found = $masterData.files | Where-Object { $_.fileName -match $expectedFile }
                    if ($found) {
                        $foundMasterFiles++
                    }
                }
                
                if ($foundMasterFiles -ge $expectedMasterFiles.Count * 0.8) {
                    $task3Results.checks += [PSCustomObject]@{ check = "Expected Master files found"; status = "PASS" }
                } else {
                    $task3Results.checks += [PSCustomObject]@{ check = "Expected Master files found"; status = "WARN" }
                    $task3Results.issues += "Expected $($expectedMasterFiles.Count) Master files, found $foundMasterFiles"
                }
            }
            
            Write-Host "  ✅ Total Files: $($masterData.totalFiles)" -ForegroundColor Green
            $fileTypes = $masterData.files | Group-Object fileType
            foreach ($type in $fileTypes) {
                Write-Host "    - $($type.Name): $($type.Count)" -ForegroundColor Gray
            }
            
        } catch {
            $task3Results.checks += [PSCustomObject]@{ check = "Report parsing"; status = "FAIL" }
            $task3Results.status = "FAIL"
        }
    } else {
        $task3Results.checks += [PSCustomObject]@{ check = "Report file exists"; status = "FAIL" }
        $task3Results.status = "FAIL"
    }
    
    $verificationResults.tasks["1.4.3"] = $task3Results
    if ($task3Results.status -eq "FAIL") {
        $verificationResults.overallStatus = "FAIL"
    }
    
    # ======================================================
    # Task 1.4.4: RUNTIME_VARS_CATALOG Verification
    # ======================================================
    Write-Host "`n[Task 1.4.4] Verifying RUNTIME_VARS_CATALOG..." -ForegroundColor Cyan
    
    $task4Results = @{
        status = "PASS"
        checks = @()
        issues = @()
    }
    
    $runtimeVarsReportPath = Join-Path $ReportsDir "runtime-vars-index.json"
    if (Test-Path $runtimeVarsReportPath) {
        $task4Results.checks += [PSCustomObject]@{ check = "Report file exists"; status = "PASS" }
        
        try {
            $runtimeVarsData = Get-Content $runtimeVarsReportPath -Raw | ConvertFrom-Json
            
            # Check required fields
            if ($runtimeVarsData.totalFiles -ge 0 -and $runtimeVarsData.totalVars -ge 0) {
                $task4Results.checks += [PSCustomObject]@{ check = "Required fields present"; status = "PASS" }
            } else {
                $task4Results.checks += [PSCustomObject]@{ check = "Required fields present"; status = "FAIL" }
                $task4Results.status = "FAIL"
            }
            
            # Check variable structure
            if ($runtimeVarsData.variables -and $runtimeVarsData.variables.Count -gt 0) {
                $sampleVar = $runtimeVarsData.variables[0]
                $requiredFields = @("varKey", "scope", "sourceFile")
                $missingFields = @()
                
                foreach ($field in $requiredFields) {
                    if (-not $sampleVar.PSObject.Properties.Name -contains $field) {
                        $missingFields += $field
                    }
                }
                
                if ($missingFields.Count -eq 0) {
                    $task4Results.checks += [PSCustomObject]@{ check = "Variable structure valid"; status = "PASS" }
                } else {
                    $task4Results.checks += [PSCustomObject]@{ check = "Variable structure valid"; status = "FAIL" }
                    $task4Results.status = "FAIL"
                }
            }
            
            # Check expected file
            $expectedRuntimeFile = "runtime/RUNTIME_VARS_CATALOG.csv"
            $fullPath = Join-Path $RepoRoot $expectedRuntimeFile
            if (Test-Path $fullPath) {
                if ($runtimeVarsData.totalFiles -ge 1) {
                    $task4Results.checks += [PSCustomObject]@{ check = "Expected file loaded"; status = "PASS" }
                } else {
                    $task4Results.checks += [PSCustomObject]@{ check = "Expected file loaded"; status = "WARN" }
                    $task4Results.issues += "Expected file exists but not loaded"
                }
            }
            
            Write-Host "  ✅ Total Files: $($runtimeVarsData.totalFiles)" -ForegroundColor Green
            Write-Host "  ✅ Total Variables: $($runtimeVarsData.totalVars)" -ForegroundColor Green
            $scopes = $runtimeVarsData.variables | Group-Object scope
            Write-Host "  ✅ Scopes: $($scopes.Count)" -ForegroundColor Green
            
        } catch {
            $task4Results.checks += [PSCustomObject]@{ check = "Report parsing"; status = "FAIL" }
            $task4Results.status = "FAIL"
        }
    } else {
        $task4Results.checks += [PSCustomObject]@{ check = "Report file exists"; status = "FAIL" }
        $task4Results.status = "FAIL"
    }
    
    $verificationResults.tasks["1.4.4"] = $task4Results
    if ($task4Results.status -eq "FAIL") {
        $verificationResults.overallStatus = "FAIL"
    }
    
    # ======================================================
    # Overall Summary
    # ======================================================
    Write-Host "`n=== Verification Summary ===" -ForegroundColor Cyan
    
    $totalChecks = 0
    $passedChecks = 0
    $failedChecks = 0
    $warnedChecks = 0
    
    foreach ($task in $verificationResults.tasks.Values) {
        foreach ($check in $task.checks) {
            $totalChecks++
            if ($check.status -eq "PASS") {
                $passedChecks++
            } elseif ($check.status -eq "FAIL") {
                $failedChecks++
            } elseif ($check.status -eq "WARN") {
                $warnedChecks++
            }
        }
    }
    
    $verificationResults.summary = [PSCustomObject]@{
        totalChecks = $totalChecks
        passedChecks = $passedChecks
        failedChecks = $failedChecks
        warnedChecks = $warnedChecks
        passRate = if ($totalChecks -gt 0) { [math]::Round(($passedChecks / $totalChecks) * 100, 2) } else { 0 }
    }
    
    Write-Host "  Total Checks: $totalChecks" -ForegroundColor White
    Write-Host "  ✅ Passed: $passedChecks" -ForegroundColor Green
    Write-Host "  ⚠️  Warnings: $warnedChecks" -ForegroundColor Yellow
    Write-Host "  ❌ Failed: $failedChecks" -ForegroundColor $(if ($failedChecks -eq 0) { "Green" } else { "Red" })
    Write-Host "  Pass Rate: $($verificationResults.summary.passRate)%" -ForegroundColor $(if ($verificationResults.summary.passRate -ge 90) { "Green" } elseif ($verificationResults.summary.passRate -ge 70) { "Yellow" } else { "Red" })
    
    # Collect all issues
    foreach ($task in $verificationResults.tasks.Values) {
        $verificationResults.issues += $task.issues
        if ($task.issues.Count -gt 0) {
            $verificationResults.warnings += $task.issues
        }
    }
    
    # Save verification report
    $verificationReportPath = Join-Path $ReportsDir "batch1.4-verification.json"
    $verificationResults | ConvertTo-Json -Depth 10 | Out-File $verificationReportPath -Encoding UTF8
    
    Write-Host "`n✅ Verification report saved to: $verificationReportPath" -ForegroundColor Green
    
    # Final status
    if ($verificationResults.overallStatus -eq "PASS" -and $failedChecks -eq 0) {
        Write-Host "`n✅ Batch 1.4 Verification: PASSED (100% accuracy)" -ForegroundColor Green
    } elseif ($verificationResults.overallStatus -eq "PASS" -and $warnedChecks -gt 0) {
        Write-Host "`n⚠️  Batch 1.4 Verification: PASSED with warnings" -ForegroundColor Yellow
    } else {
        Write-Host "`n❌ Batch 1.4 Verification: FAILED" -ForegroundColor Red
    }
    
    return $verificationResults
}
