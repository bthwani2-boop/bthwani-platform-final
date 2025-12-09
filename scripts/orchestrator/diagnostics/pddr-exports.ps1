# ======================================================
# PDDR CSV Exports & Snapshot Comparison
# ======================================================
# Generates CSV exports and compares with previous snapshots
# ======================================================

function Export-PDDRCSVs {
    param(
        [psobject]$Pddr,
        [string]$DiagnosticsDir
    )
    
    Write-Info "Exporting PDDR data to CSV files..."
    
    $exports = @()
    
    # Export 1: Section Scores Summary
    $sectionsCsv = Join-Path $DiagnosticsDir "PDDR_Section_Scores.csv"
    $sectionsData = @()
    foreach ($section in $Pddr.sections) {
        if ($section) {
            $sectionsData += [PSCustomObject]@{
                SectionId = $section.sectionId
                SectionName = $section.sectionName
                Score = $section.sectionScore
                Status = $section.status
                IssuesCount = if ($section.issues) { $section.issues.Count } else { 0 }
                NextActionsCount = if ($section.nextActions) { $section.nextActions.Count } else { 0 }
            }
        }
    }
    $sectionsData | Export-Csv -Path $sectionsCsv -NoTypeInformation -Encoding UTF8
    $exports += $sectionsCsv
    Write-Info "  Exported: Section Scores ($($sectionsData.Count) rows)"
    
    # Export 2: All Issues
    $issuesCsv = Join-Path $DiagnosticsDir "PDDR_All_Issues.csv"
    $allIssues = @()
    foreach ($section in $Pddr.sections) {
        if ($section -and $section.issues) {
            foreach ($issue in $section.issues) {
                $allIssues += [PSCustomObject]@{
                    IssueId = $issue.id
                    SectionId = $section.sectionId
                    SectionName = $section.sectionName
                    Title = $issue.title
                    Description = $issue.description
                    Severity = $issue.severityLevel
                    Impact = $issue.impactRadius
                    AffectedLayers = ($issue.affectedLayers -join ";")
                }
            }
        }
    }
    if ($allIssues.Count -gt 0) {
        $allIssues | Export-Csv -Path $issuesCsv -NoTypeInformation -Encoding UTF8
        $exports += $issuesCsv
        Write-Info "  Exported: All Issues ($($allIssues.Count) rows)"
    }
    
    # Export 3: Next Actions
    $actionsCsv = Join-Path $DiagnosticsDir "PDDR_Next_Actions.csv"
    $allActions = @()
    foreach ($section in $Pddr.sections) {
        if ($section -and $section.nextActions) {
            foreach ($action in $section.nextActions) {
                $allActions += [PSCustomObject]@{
                    ActionId = $action.id
                    SectionId = $section.sectionId
                    SectionName = $section.sectionName
                    Title = $action.title
                    Description = $action.description
                    Priority = $action.priority
                    Wave = $action.waveHint
                    Owner = $action.ownerRole
                }
            }
        }
    }
    if ($allActions.Count -gt 0) {
        $allActions | Export-Csv -Path $actionsCsv -NoTypeInformation -Encoding UTF8
        $exports += $actionsCsv
        Write-Info "  Exported: Next Actions ($($allActions.Count) rows)"
    }
    
    # Export 4: Layer Metrics
    $metricsCsv = Join-Path $DiagnosticsDir "PDDR_Layer_Metrics.csv"
    $metricsData = @()
    foreach ($section in $Pddr.sections) {
        if ($section -and $section.metrics) {
            foreach ($metric in $section.metrics.GetEnumerator()) {
                $value = if ($metric.Value -is [array]) { 
                    "$($metric.Value.Count) items" 
                } elseif ($metric.Value -is [PSCustomObject]) {
                    "Object"
                } else {
                    $metric.Value
                }
                $metricsData += [PSCustomObject]@{
                    SectionId = $section.sectionId
                    SectionName = $section.sectionName
                    MetricName = $metric.Key
                    MetricValue = $value
                }
            }
        }
    }
    if ($metricsData.Count -gt 0) {
        $metricsData | Export-Csv -Path $metricsCsv -NoTypeInformation -Encoding UTF8
        $exports += $metricsCsv
        Write-Info "  Exported: Layer Metrics ($($metricsData.Count) rows)"
    }
    
    # Export 5: Backend Services Details (if available)
    $backendSection = $Pddr.sections[6]
    if ($backendSection -and $backendSection.metrics.services) {
        $servicesCsv = Join-Path $DiagnosticsDir "PDDR_Backend_Services.csv"
        $backendSection.metrics.services | Export-Csv -Path $servicesCsv -NoTypeInformation -Encoding UTF8
        $exports += $servicesCsv
        Write-Info "  Exported: Backend Services ($($backendSection.metrics.services.Count) rows)"
    }
    
    # Export 6: Frontend Apps Details (if available)
    $frontendSection = $Pddr.sections[7]
    if ($frontendSection -and $frontendSection.metrics.apps) {
        $appsCsv = Join-Path $DiagnosticsDir "PDDR_Frontend_Apps.csv"
        $frontendSection.metrics.apps | Export-Csv -Path $appsCsv -NoTypeInformation -Encoding UTF8
        $exports += $appsCsv
        Write-Info "  Exported: Frontend Apps ($($frontendSection.metrics.apps.Count) rows)"
    }
    
    # Export 7: Backend Services Detailed
    $backendSection = $Pddr.sections[6]
    if ($backendSection -and $backendSection.metrics.detailedServices) {
        $backendDetailedCsv = Join-Path $DiagnosticsDir "PDDR_BackendServices_Detailed.csv"
        $backendDetailedData = @()
        foreach ($service in $backendSection.metrics.detailedServices) {
            $backendDetailedData += [PSCustomObject]@{
                ServiceCode = $service.serviceCode
                ServiceName = $service.serviceName
                Path = $service.path
                ControllersCount = $service.controllersCount
                ServicesCount = $service.servicesCount
                ModulesCount = $service.modulesCount
                EntitiesCount = $service.entitiesCount
                DtoCount = $service.dtoCount
                RoutesCount = $service.routesCount
                GuardedRoutesCount = $service.guardedRoutesCount
                OpenAPIOpsCount = $service.openapiOpsCount
                OpsImplementedInBackend = $service.opsImplementedInBackend
                OpsMatched = $service.opsMatched
                OpsOnlyInOpenAPI = $service.opsOnlyInOpenAPI
                OpsOnlyInCode = $service.opsOnlyInCode
                ParityOpsBackendVsOpenAPI = $service.parityOpsBackendVsOpenAPI
                ServiceScore = $service.serviceScore
                ServiceStatus = $service.serviceStatus
            }
        }
        if ($backendDetailedData.Count -gt 0) {
            $backendDetailedData | Export-Csv -Path $backendDetailedCsv -NoTypeInformation -Encoding UTF8
            $exports += $backendDetailedCsv
            Write-Info "  Exported: Backend Services Detailed ($($backendDetailedData.Count) rows)"
        }
    }
    
    # Export 8: Frontend Apps Detailed
    $frontendSection = $Pddr.sections[7]
    if ($frontendSection -and $frontendSection.metrics.detailedApps) {
        $frontendDetailedCsv = Join-Path $DiagnosticsDir "PDDR_FrontendApps_Detailed.csv"
        $frontendDetailedData = @()
        foreach ($app in $frontendSection.metrics.detailedApps) {
            $frontendDetailedData += [PSCustomObject]@{
                AppId = $app.appId
                AppName = $app.appName
                Path = $app.path
                TotalScreens = $app.totalScreens
                ScreensWithAPICalls = $app.screensWithAPICalls
                ScreensWithoutAPICalls = $app.screensWithoutAPICalls
                ApiCallsCount = $app.apiCallsCount
                UniqueOperationsUsed = $app.uniqueOperationsUsed
                RoutesCount = $app.routesCount
                ScreenToOperationLinkCoverage = $app.screenToOperationLinkCoverage
                NavigationCompletenessScore = $app.navigationCompletenessScore
                ErrorHandlingPresence = $app.errorHandlingPresence
                I18nReadinessIndex = $app.i18nReadinessIndex
                AppScore = $app.appScore
                AppStatus = $app.appStatus
            }
        }
        if ($frontendDetailedData.Count -gt 0) {
            $frontendDetailedData | Export-Csv -Path $frontendDetailedCsv -NoTypeInformation -Encoding UTF8
            $exports += $frontendDetailedCsv
            Write-Info "  Exported: Frontend Apps Detailed ($($frontendDetailedData.Count) rows)"
        }
    }
    
    # Export 9: OpenAPI Per-Service Analysis
    $openAPISection = $Pddr.sections[5]
    if ($openAPISection -and $openAPISection.metrics.perServiceAnalysis) {
        $openAPIPerServiceCsv = Join-Path $DiagnosticsDir "PDDR_OpenAPI_PerService.csv"
        $openAPIPerServiceData = @()
        foreach ($serviceAnalysis in $openAPISection.metrics.perServiceAnalysis) {
            $openAPIPerServiceData += [PSCustomObject]@{
                ServiceCode = $serviceAnalysis.serviceCode
                OpenAPIOpsCount = $serviceAnalysis.openapiOpsCount
                OpsImplementedInBackend = $serviceAnalysis.opsImplementedInBackend
                OpsUsedInFrontend = $serviceAnalysis.opsUsedInFrontend
                OpsWithScreens = $serviceAnalysis.opsWithScreens
                OpsOnlyInOpenAPI = $serviceAnalysis.opsOnlyInOpenAPI
                OpsOnlyInBackend = $serviceAnalysis.opsOnlyInBackend
                OpsImplementedButUnusedAnywhere = $serviceAnalysis.opsImplementedButUnusedAnywhere
                ParityPercentage = $serviceAnalysis.parityPercentage
            }
        }
        if ($openAPIPerServiceData.Count -gt 0) {
            $openAPIPerServiceData | Export-Csv -Path $openAPIPerServiceCsv -NoTypeInformation -Encoding UTF8
            $exports += $openAPIPerServiceCsv
            Write-Info "  Exported: OpenAPI Per-Service ($($openAPIPerServiceData.Count) rows)"
        }
    }
    
    # Export 10: Top Actions Platform-Wide
    $finalSection = $Pddr.sections[16]
    if ($finalSection -and $finalSection.metrics.top10Actions) {
        $topActionsCsv = Join-Path $DiagnosticsDir "PDDR_TopActions_PlatformWide.csv"
        $topActionsData = @()
        foreach ($action in $finalSection.metrics.top10Actions) {
            $topActionsData += [PSCustomObject]@{
                ActionId = $action.id
                Title = $action.title
                Description = $action.description
                Priority = $action.priority
                WaveHint = $action.waveHint
                SectionId = $action.sectionId
                SectionName = $action.sectionName
                ExpectedImpact = $action.expectedImpact
            }
        }
        if ($topActionsData.Count -gt 0) {
            $topActionsData | Export-Csv -Path $topActionsCsv -NoTypeInformation -Encoding UTF8
            $exports += $topActionsCsv
            Write-Info "  Exported: Top Actions Platform-Wide ($($topActionsData.Count) rows)"
        }
    }
    
    # Export 11: Wave Distribution
    if ($finalSection -and $finalSection.metrics.waveDistribution) {
        $waveDistCsv = Join-Path $DiagnosticsDir "PDDR_WaveDistribution.csv"
        $waveDist = $finalSection.metrics.waveDistribution
        $waveDistData = @(
            [PSCustomObject]@{ Wave = "Wave 0"; ActionCount = $waveDist.wave0Count }
            [PSCustomObject]@{ Wave = "Wave 1"; ActionCount = $waveDist.wave1Count }
            [PSCustomObject]@{ Wave = "Wave 2"; ActionCount = $waveDist.wave2Count }
            [PSCustomObject]@{ Wave = "Wave 3"; ActionCount = $waveDist.wave3Count }
            [PSCustomObject]@{ Wave = "Unassigned"; ActionCount = $waveDist.unassignedCount }
            [PSCustomObject]@{ Wave = "Total"; ActionCount = $waveDist.totalActions }
        )
        $waveDistData | Export-Csv -Path $waveDistCsv -NoTypeInformation -Encoding UTF8
        $exports += $waveDistCsv
        Write-Info "  Exported: Wave Distribution (6 rows)"
    }
    
    return $exports
}

# ======================================================
# Snapshot Comparison
# ======================================================

function Compare-PDDRSnapshots {
    param(
        [psobject]$CurrentPddr,
        [string]$DiagnosticsDir,
        [string]$BaselineSnapshotId = $null
    )
    
    Write-Info "Comparing PDDR snapshots..."
    
    # Find baseline snapshot
    $baselinePath = $null
    if ($BaselineSnapshotId) {
        $baselinePath = Join-Path $DiagnosticsDir "PDDR_SNAPSHOT_$BaselineSnapshotId.json"
    } else {
        # Find most recent snapshot (excluding current)
        $snapshotFiles = Get-ChildItem -Path $DiagnosticsDir -Filter "PDDR_SNAPSHOT_*.json" -ErrorAction SilentlyContinue | 
            Sort-Object LastWriteTime -Descending
        if ($snapshotFiles.Count -gt 0) {
            $baselinePath = $snapshotFiles[0].FullName
            $BaselineSnapshotId = $snapshotFiles[0].BaseName -replace "PDDR_SNAPSHOT_", ""
        }
    }
    
    if (-not $baselinePath -or -not (Test-Path $baselinePath)) {
        Write-Warn "No baseline snapshot found for comparison"
        return $null
    }
    
    Write-Info "  Baseline: $BaselineSnapshotId"
    
    try {
        $baselinePddr = Get-Content $baselinePath -Raw | ConvertFrom-Json
    } catch {
        Write-Warn "Could not load baseline snapshot: $_"
        return $null
    }
    
    # Compare metrics
    $comparison = [PSCustomObject]@{
        currentSnapshotId = $CurrentPddr.meta.snapshotId
        baselineSnapshotId = $BaselineSnapshotId
        comparedAt = (Get-Date).ToString("o")
        globalProgressScore = @{
            current = $CurrentPddr.meta.globalProgressScore
            baseline = $baselinePddr.meta.globalProgressScore
            delta = $CurrentPddr.meta.globalProgressScore - $baselinePddr.meta.globalProgressScore
            trend = if ($CurrentPddr.meta.globalProgressScore -gt $baselinePddr.meta.globalProgressScore) { "IMPROVED" } 
                    elseif ($CurrentPddr.meta.globalProgressScore -lt $baselinePddr.meta.globalProgressScore) { "DEGRADED" } 
                    else { "STABLE" }
        }
        sectionScores = @()
        issuesComparison = @{
            current = 0
            baseline = 0
            delta = 0
        }
    }
    
    # Compare section scores
    for ($i = 0; $i -lt 18; $i++) {
        $currentSection = $CurrentPddr.sections[$i]
        $baselineSection = $baselinePddr.sections[$i]
        
        if ($currentSection -and $baselineSection) {
            $comparison.sectionScores += [PSCustomObject]@{
                sectionId = $i
                sectionName = $currentSection.sectionName
                currentScore = $currentSection.sectionScore
                baselineScore = $baselineSection.sectionScore
                delta = $currentSection.sectionScore - $baselineSection.sectionScore
                trend = if ($currentSection.sectionScore -gt $baselineSection.sectionScore) { "IMPROVED" }
                        elseif ($currentSection.sectionScore -lt $baselineSection.sectionScore) { "DEGRADED" }
                        else { "STABLE" }
            }
        }
    }
    
    # Compare issues count
    $currentIssuesCount = 0
    $baselineIssuesCount = 0
    foreach ($section in $CurrentPddr.sections) {
        if ($section -and $section.issues) {
            $currentIssuesCount += $section.issues.Count
        }
    }
    foreach ($section in $baselinePddr.sections) {
        if ($section -and $section.issues) {
            $baselineIssuesCount += $section.issues.Count
        }
    }
    
    $comparison.issuesComparison = @{
        current = $currentIssuesCount
        baseline = $baselineIssuesCount
        delta = $currentIssuesCount - $baselineIssuesCount
        trend = if ($currentIssuesCount -lt $baselineIssuesCount) { "IMPROVED" }
                elseif ($currentIssuesCount -gt $baselineIssuesCount) { "DEGRADED" }
                else { "STABLE" }
    }
    
    # Save comparison
    $comparisonPath = Join-Path $DiagnosticsDir "PDDR_COMPARISON_$($CurrentPddr.meta.snapshotId)_vs_$BaselineSnapshotId.json"
    $comparison | ConvertTo-Json -Depth 10 | Out-File -FilePath $comparisonPath -Encoding UTF8
    
    # Export comparison CSV
    $comparisonCsv = Join-Path $DiagnosticsDir "PDDR_COMPARISON_Sections.csv"
    $comparison.sectionScores | Export-Csv -Path $comparisonCsv -NoTypeInformation -Encoding UTF8
    
    Write-Info "  Comparison saved: $comparisonPath"
    Write-Info "  Comparison CSV: $comparisonCsv"
    
    return $comparison
}

# ======================================================
# Load Previous Snapshot
# ======================================================

function Get-PreviousPDDRSnapshot {
    param(
        [string]$DiagnosticsDir,
        [int]$Index = 0  # 0 = most recent, 1 = second most recent, etc.
    )
    
    $snapshotFiles = Get-ChildItem -Path $DiagnosticsDir -Filter "PDDR_SNAPSHOT_*.json" -ErrorAction SilentlyContinue | 
        Sort-Object LastWriteTime -Descending
    
    if ($Index -lt $snapshotFiles.Count) {
        $snapshotPath = $snapshotFiles[$Index].FullName
        try {
            $snapshot = Get-Content $snapshotPath -Raw | ConvertFrom-Json
            return $snapshot
        } catch {
            Write-Warn "Could not load snapshot: $_"
            return $null
        }
    }
    
    return $null
}

