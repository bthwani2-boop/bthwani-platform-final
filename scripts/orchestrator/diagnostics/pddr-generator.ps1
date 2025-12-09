# ======================================================
# PDDR Generator - Platform Deep Diagnostic Report Generator
# ======================================================
# Generates comprehensive diagnostic reports following PDDR specification
# Sections 0-17 with 100% accuracy and zero ambiguity
# ======================================================

function Invoke-PDDRGeneration {
    param(
        [Parameter(Mandatory = $true)]
        [string]$RepoRoot,
        
        [Parameter(Mandatory = $true)]
        [psobject]$OrchestratorConfig,
        
        [Parameter(Mandatory = $false)]
        [psobject]$GitInfo = $null,
        
        [Parameter(Mandatory = $false)]
        [bool]$QuickMode = $false,
        
        [Parameter(Mandatory = $false)]
        [bool]$VerboseMode = $false,
        
        [Parameter(Mandatory = $true)]
        [string]$DiagnosticsDir
    )
    
    Write-Info "=== PDDR Generation Started ==="
    
    $startTime = Get-Date
    $guidShort = (New-Guid).ToString('N').Substring(0,8)
    $snapshotId = "PDDR-$(Get-Date -Format 'yyyyMMdd-HHmmss')-$guidShort"
    $snapshotHash = $null
    
    try {
        # Rule 2: Reset state at start of each run (no cross-run pollution)
        Write-Info "Resetting PDDR state for fresh analysis..."
        
        # Initialize PDDR structure
        $pddr = Initialize-PDDRStructure -SnapshotId $snapshotId -GitInfo $GitInfo -RepoRoot $RepoRoot
        
        # Reset any internal state
        Reset-PDDRState -Pddr $pddr
        
        # Section 0: Meta & Source
        Write-Info "Generating Section 0: Meta & Source..."
        $pddr.sections[0] = Generate-PDDRMetaSection -RepoRoot $RepoRoot -GitInfo $GitInfo -SnapshotId $snapshotId
        
        # Section 1: Executive Summary (will be populated after all sections)
        Write-Info "Generating Section 1: Executive Summary (placeholder)..."
        $pddr.sections[1] = Initialize-PDDRExecutiveSummary
        
        # Section 2: Methodology
        Write-Info "Generating Section 2: Methodology..."
        $pddr.sections[2] = Generate-PDDRMethodologySection
        
        # Section 3: Layer Scores Overview
        Write-Info "Generating Section 3: Layer Scores Overview..."
        $pddr.sections[3] = Initialize-PDDRLayerScoresOverview
        
        # Section 4: Repository Structure & Inventory Diagnostics
        Write-Info "Generating Section 4: Repository Structure & Inventory..."
        $pddr.sections[4] = Generate-PDDRRepoStructureSection `
            -RepoRoot $RepoRoot `
            -OrchestratorConfig $OrchestratorConfig `
            -QuickMode $QuickMode
        
        # Section 5: OpenAPI & Operations Diagnostics
        Write-Info "Generating Section 5: OpenAPI & Operations..."
        $pddr.sections[5] = Generate-PDDROpenAPISection `
            -RepoRoot $RepoRoot `
            -OrchestratorConfig $OrchestratorConfig `
            -QuickMode $QuickMode
        
        # Section 6: Backend Service Diagnostics
        Write-Info "Generating Section 6: Backend Services..."
        $pddr.sections[6] = Generate-PDDRBackendSection `
            -RepoRoot $RepoRoot `
            -OrchestratorConfig $OrchestratorConfig `
            -QuickMode $QuickMode
        
        # Section 7: Frontend Apps Diagnostics
        Write-Info "Generating Section 7: Frontend Apps..."
        $pddr.sections[7] = Generate-PDDRFrontendSection `
            -RepoRoot $RepoRoot `
            -OrchestratorConfig $OrchestratorConfig `
            -QuickMode $QuickMode
        
        # Section 8: Web Surfaces Diagnostics
        Write-Info "Generating Section 8: Web Surfaces..."
        $pddr.sections[8] = Generate-PDDRWebSurfacesSection `
            -RepoRoot $RepoRoot `
            -OrchestratorConfig $OrchestratorConfig `
            -QuickMode $QuickMode
        
        # Section 9: Traceability Diagnostics
        Write-Info "Generating Section 9: Traceability..."
        $pddr.sections[9] = Generate-PDDRTraceabilitySection `
            -RepoRoot $RepoRoot `
            -OrchestratorConfig $OrchestratorConfig `
            -QuickMode $QuickMode
        
        # Section 10: Governance & Runtime Diagnostics
        Write-Info "Generating Section 10: Governance & Runtime..."
        $pddr.sections[10] = Generate-PDDRGovernanceSection `
            -RepoRoot $RepoRoot `
            -OrchestratorConfig $OrchestratorConfig `
            -QuickMode $QuickMode
        
        # Section 11: Infrastructure Diagnostics
        Write-Info "Generating Section 11: Infrastructure..."
        $pddr.sections[11] = Generate-PDDRInfrastructureSection `
            -RepoRoot $RepoRoot `
            -OrchestratorConfig $OrchestratorConfig `
            -QuickMode $QuickMode
        
        # Section 12: Tests & Quality Diagnostics
        Write-Info "Generating Section 12: Tests & Quality..."
        $pddr.sections[12] = Generate-PDDRTestsSection `
            -RepoRoot $RepoRoot `
            -OrchestratorConfig $OrchestratorConfig `
            -QuickMode $QuickMode
        
        # Section 13: Cross-Layer Consistency & Drift
        Write-Info "Generating Section 13: Cross-Layer Consistency..."
        $pddr.sections[13] = Generate-PDDRCrossLayerSection -Pddr $pddr
        
        # Section 14: Red Flags Report
        Write-Info "Generating Section 14: Red Flags..."
        $pddr.sections[14] = Generate-PDDRRedFlagsSection -Pddr $pddr
        
        # Section 15: Readiness Scores & Waves
        Write-Info "Generating Section 15: Readiness Scores..."
        $pddr.sections[15] = Generate-PDDRReadinessSection -Pddr $pddr
        
        # Section 16: Final Snapshot
        Write-Info "Generating Section 16: Final Snapshot..."
        $pddr.sections[16] = Generate-PDDRFinalSnapshotSection -Pddr $pddr
        
        # Section 17: Appendices
        Write-Info "Generating Section 17: Appendices..."
        $pddr.sections[17] = Generate-PDDRAppendicesSection `
            -RepoRoot $RepoRoot `
            -DiagnosticsDir $DiagnosticsDir `
            -Pddr $pddr
        
        # Export CSV files
        Write-Info "Exporting CSV files..."
        $exportsPath = Join-Path $PSScriptRoot "pddr-exports.ps1"
        if (Test-Path $exportsPath) {
            . $exportsPath
            try {
                $csvExports = Export-PDDRCSVs -Pddr $pddr -DiagnosticsDir $DiagnosticsDir
                if ($csvExports) {
                    $pddr.sections[17].metrics.csvExportsGenerated = $csvExports.Count
                    $pddr.sections[17].metrics.rawDataFiles = $csvExports
                }
            } catch {
                Write-Warn "CSV export failed: $_"
            }
        }
        
        # Compare with previous snapshot
        Write-Info "Comparing with previous snapshot..."
        if (Test-Path $exportsPath) {
            try {
                $comparison = Compare-PDDRSnapshots -CurrentPddr $pddr -DiagnosticsDir $DiagnosticsDir
                if ($comparison) {
                    $pddr.meta.benchmarkBaselineRef = $comparison.baselineSnapshotId
                    Write-Info "  Comparison completed: Global score trend: $($comparison.globalProgressScore.trend)"
                }
            } catch {
                Write-Warn "Snapshot comparison failed: $_"
            }
        }
        
        # Update Section 3: Layer Scores Overview (now that we have all data)
        Write-Info "Updating Section 3: Layer Scores Overview with actual data..."
        $pddr.sections[3] = Update-PDDRLayerScoresOverview -Pddr $pddr
        
        # Generate Section 1: Executive Summary (now that all sections are complete)
        Write-Info "Generating Section 1: Executive Summary..."
        $pddr.sections[1] = Generate-PDDRExecutiveSummary -Pddr $pddr
        
        # Rule 1: Calculate global metrics once (Single Source of Truth)
        # Use Get-PDDRGlobalScores to ensure single calculation and reuse
        $globalScores = Get-PDDRGlobalScores -Pddr $pddr
        # Values are now in $pddr.meta and will be reused everywhere
        
        # Rule 9: Ensure all sections are covered (0-17)
        Ensure-PDDRFullCoverage -Pddr $pddr
        
        # Calculate snapshot hash
        $pddrJson = $pddr | ConvertTo-Json -Depth 20 -Compress
        $pddr.meta.snapshotHash = (Get-FileHash -InputStream ([System.IO.MemoryStream]::new([System.Text.Encoding]::UTF8.GetBytes($pddrJson))) -Algorithm SHA256).Hash
        
        # Save reports with snapshot ID in filename
        $jsonPath = Join-Path $DiagnosticsDir "PDDR_SNAPSHOT_$snapshotId.json"
        $markdownPath = Join-Path $DiagnosticsDir "PDDR_REPORT_$snapshotId.md"
        $htmlPath = Join-Path $DiagnosticsDir "PDDR_REPORT_$snapshotId.html"
        
        # Also save as latest (without ID)
        $jsonPathLatest = Join-Path $DiagnosticsDir "PDDR_SNAPSHOT.json"
        $markdownPathLatest = Join-Path $DiagnosticsDir "PDDR_REPORT.md"
        $htmlPathLatest = Join-Path $DiagnosticsDir "PDDR_REPORT.html"
        
        Write-Info "Saving PDDR JSON (SSoT)..."
        Save-PDDRJson -Pddr $pddr -Path $jsonPath
        Save-PDDRJson -Pddr $pddr -Path $jsonPathLatest  # Also save as latest
        
        Write-Info "Generating PDDR Markdown..."
        Save-PDDRMarkdown -Pddr $pddr -Path $markdownPath
        Save-PDDRMarkdown -Pddr $pddr -Path $markdownPathLatest  # Also save as latest
        
        Write-Info "Generating PDDR HTML..."
        Save-PDDRHTML -Pddr $pddr -Path $htmlPath
        Save-PDDRHTML -Pddr $pddr -Path $htmlPathLatest  # Also save as latest
        
        $endTime = Get-Date
        $duration = $endTime - $startTime
        
        # Count issues
        $criticalIssues = 0
        $warnings = 0
        foreach ($section in $pddr.sections) {
            if ($section.issues) {
                foreach ($issue in $section.issues) {
                    if ($issue.severityLevel -eq "Critical") { $criticalIssues++ }
                    if ($issue.severityLevel -in @("High", "Medium", "Low")) { $warnings++ }
                }
            }
        }
        
        return [PSCustomObject]@{
            success = $true
            snapshotId = $snapshotId
            globalProgressScore = $pddr.meta.globalProgressScore
            overallStatus = $pddr.meta.overallStatus
            confidenceLevel = $pddr.meta.confidenceLevel
            jsonPath = $jsonPath
            markdownPath = $markdownPath
            htmlPath = $htmlPath
            criticalIssues = $criticalIssues
            warnings = $warnings
            duration = $duration.TotalSeconds
        }
        
    } catch {
        Write-Fatal "PDDR generation failed: $_"
        Write-Fatal $_.ScriptStackTrace
        return [PSCustomObject]@{
            success = $false
            error = $_.Exception.Message
            snapshotId = $snapshotId
        }
    }
}

# ======================================================
# PDDR Structure Initialization
# ======================================================

function Initialize-PDDRStructure {
    param(
        [string]$SnapshotId,
        [psobject]$GitInfo,
        [string]$RepoRoot
    )
    
    return [PSCustomObject]@{
        reportName = "Platform Deep Diagnostic Report (PDDR)"
        version = "1.0"
        meta = [PSCustomObject]@{
            snapshotId = $SnapshotId
            createdAt = (Get-Date).ToString("o")
            createdBy = "PDDR Engine"
            branch = if ($GitInfo) { $GitInfo.branch } else { "unknown" }
            commitHash = if ($GitInfo) { $GitInfo.commit } else { "unknown" }
            environment = "local"
            constraints = @()
            assumptions = @()
            overallStatus = "UNKNOWN"
            globalProgressScore = 0
            confidenceLevel = "Low"
            riskIndex = 0
            maturityIndex = 0
            stabilityIndex = 0
            benchmarkBaselineRef = $null
            snapshotHash = $null
        }
        sections = @(
            $null, # 0: Meta & Source
            $null, # 1: Executive Summary
            $null, # 2: Methodology
            $null, # 3: Layer Scores Overview
            $null, # 4: Repository Structure
            $null, # 5: OpenAPI
            $null, # 6: Backend
            $null, # 7: Frontend
            $null, # 8: Web Surfaces
            $null, # 9: Traceability
            $null, # 10: Governance
            $null, # 11: Infrastructure
            $null, # 12: Tests
            $null, # 13: Cross-Layer
            $null, # 14: Red Flags
            $null, # 15: Readiness
            $null, # 16: Final Snapshot
            $null  # 17: Appendices
        )
    }
}

# ======================================================
# Section Generators (Placeholders - will be implemented)
# ======================================================

function Generate-PDDRMetaSection {
    param([string]$RepoRoot, [psobject]$GitInfo, [string]$SnapshotId)
    
    # Rule 10: Document constraints and their impact on confidence
    $constraints = @()
    $assumptions = @()
    
    # Check for SSoT artifacts (Rule 8: SSoT priority)
    $ssotCheck = Test-PDDRSSoTArtifacts -RepoRoot $RepoRoot
    if (-not $ssotCheck.allPresent) {
        foreach ($artifact in $ssotCheck.artifacts) {
            if (-not $artifact.exists) {
                $constraints += "Missing SSoT artifact: $($artifact.name) at $($artifact.path)"
            }
        }
    }
    
    # Check repo accessibility
    if (-not (Test-Path $RepoRoot)) {
        $constraints += "Repository root not accessible: $RepoRoot"
    }
    
    # Update confidence level based on constraints (Rule 10)
    $confidenceLevel = "High"
    if ($constraints.Count -gt 0) {
        if ($constraints.Count -ge 2) {
            $confidenceLevel = "Low"
        } else {
            $confidenceLevel = "Medium"
        }
    }
    
    return [PSCustomObject]@{
        sectionId = 0
        sectionName = "Meta & Source"
        sectionScore = 10
        status = "OK"
        summary = "PDDR metadata and source information. Constraints: $($constraints.Count), Confidence: $confidenceLevel"
        metrics = @{
            snapshotId = $SnapshotId
            repoRoot = $RepoRoot
            branch = if ($GitInfo) { $GitInfo.branch } else { "unknown" }
            commitHash = if ($GitInfo) { $GitInfo.commit } else { "unknown" }
            constraintsCount = $constraints.Count
            assumptionsCount = $assumptions.Count
            confidenceLevel = $confidenceLevel
            ssotArtifactsPresent = $ssotCheck.allPresent
            ssotArtifactsMissing = $ssotCheck.missingCount
        }
        constraints = $constraints
        assumptions = $assumptions
        issues = @()
        nextActions = @()
    }
}

function Initialize-PDDRExecutiveSummary {
    return [PSCustomObject]@{
        sectionId = 1
        sectionName = "Executive Summary"
        sectionScore = 0
        status = "PENDING"
        summary = "Executive summary will be generated after all sections are complete"
        metrics = @{}
        issues = @()
        nextActions = @()
    }
}

function Generate-PDDRMethodologySection {
    return [PSCustomObject]@{
        sectionId = 2
        sectionName = "Methodology"
        sectionScore = 10
        status = "OK"
        summary = "Cross-Layer Deep Audit Framework with Zero-Omission Protocol"
        methodology = @{
            framework = "Cross-Layer Deep Audit"
            protocol = "Zero-Omission"
            techniques = @(
                "Scenario-based Diagnostics",
                "Reverse Logic Reasoning",
                "Failure Injection Scenarios",
                "Error Propagation Tracking",
                "Data Confidence Matrix"
            )
            dataSources = @(
                "Live repository code (Git-tracked)",
                "Master_Operations_Universe",
                "Master_TRACEABILITY",
                "Screens Catalog",
                "SSOT_INDEX",
                "Runtime Vars Catalog",
                "OpenAPI Files",
                "CI logs / Coverage reports",
                "DB migrations",
                "Dashboard definitions"
            )
        }
        issues = @()
        nextActions = @()
    }
}

function Initialize-PDDRLayerScoresOverview {
    return [PSCustomObject]@{
        sectionId = 3
        sectionName = "Layer Scores Overview"
        sectionScore = 0
        status = "PENDING"
        summary = "Layer scores will be calculated after all sections are complete"
        layers = @()
        issues = @()
        nextActions = @()
    }
}

# Load core rules first (fundamental quality framework)
$CoreRulesPath = Join-Path $PSScriptRoot "pddr-core-rules.ps1"
if (Test-Path $CoreRulesPath) {
    . $CoreRulesPath
    Write-Info "  Loaded PDDR core rules"
} else {
    Write-Warn "PDDR core rules file not found at: $CoreRulesPath"
}

# Import section generators - Load in correct order to avoid circular dependency
# First load base sections (0-5)
$SectionsPath = Join-Path $PSScriptRoot "pddr-sections.ps1"
if (Test-Path $SectionsPath) {
    . $SectionsPath
} else {
    Write-Warn "PDDR sections file not found at: $SectionsPath"
}

# Load deep enhancements (helper functions)
$DeepEnhancementsPath = Join-Path $PSScriptRoot "pddr-deep-enhancements.ps1"
if (Test-Path $DeepEnhancementsPath) {
    . $DeepEnhancementsPath
} else {
    Write-Warn "PDDR deep enhancements file not found at: $DeepEnhancementsPath"
}

# Then load complete sections (6-17) - this will override placeholders if they exist
$CompleteSectionsPath = Join-Path $PSScriptRoot "pddr-sections-complete.ps1"
if (Test-Path $CompleteSectionsPath) {
    . $CompleteSectionsPath
} else {
    Write-Warn "PDDR complete sections file not found at: $CompleteSectionsPath"
}

# Ensure all required functions exist (fallback placeholders if files not loaded)
if (-not (Get-Command Generate-PDDRRepoStructureSection -ErrorAction SilentlyContinue)) {
    function Generate-PDDRRepoStructureSection { param($RepoRoot, $OrchestratorConfig, $QuickMode) return New-PDDRSection -Id 4 -Name "Repository Structure" }
}
if (-not (Get-Command Generate-PDDROpenAPISection -ErrorAction SilentlyContinue)) {
    function Generate-PDDROpenAPISection { param($RepoRoot, $OrchestratorConfig, $QuickMode) return New-PDDRSection -Id 5 -Name "OpenAPI & Operations" }
}
if (-not (Get-Command Generate-PDDRBackendSection -ErrorAction SilentlyContinue)) {
    function Generate-PDDRBackendSection { param($RepoRoot, $OrchestratorConfig, $QuickMode) return New-PDDRSection -Id 6 -Name "Backend Services" }
}
if (-not (Get-Command Generate-PDDRFrontendSection -ErrorAction SilentlyContinue)) {
    function Generate-PDDRFrontendSection { param($RepoRoot, $OrchestratorConfig, $QuickMode) return New-PDDRSection -Id 7 -Name "Frontend Apps" }
}
if (-not (Get-Command Generate-PDDRWebSurfacesSection -ErrorAction SilentlyContinue)) {
    function Generate-PDDRWebSurfacesSection { param($RepoRoot, $OrchestratorConfig, $QuickMode) return New-PDDRSection -Id 8 -Name "Web Surfaces" }
}
if (-not (Get-Command Generate-PDDRTraceabilitySection -ErrorAction SilentlyContinue)) {
    function Generate-PDDRTraceabilitySection { param($RepoRoot, $OrchestratorConfig, $QuickMode) return New-PDDRSection -Id 9 -Name "Traceability" }
}
if (-not (Get-Command Generate-PDDRGovernanceSection -ErrorAction SilentlyContinue)) {
    function Generate-PDDRGovernanceSection { param($RepoRoot, $OrchestratorConfig, $QuickMode) return New-PDDRSection -Id 10 -Name "Governance & Runtime" }
}
if (-not (Get-Command Generate-PDDRInfrastructureSection -ErrorAction SilentlyContinue)) {
    function Generate-PDDRInfrastructureSection { param($RepoRoot, $OrchestratorConfig, $QuickMode) return New-PDDRSection -Id 11 -Name "Infrastructure" }
}
if (-not (Get-Command Generate-PDDRTestsSection -ErrorAction SilentlyContinue)) {
    function Generate-PDDRTestsSection { param($RepoRoot, $OrchestratorConfig, $QuickMode) return New-PDDRSection -Id 12 -Name "Tests & Quality" }
}
if (-not (Get-Command Generate-PDDRCrossLayerSection -ErrorAction SilentlyContinue)) {
    function Generate-PDDRCrossLayerSection { param($Pddr) return New-PDDRSection -Id 13 -Name "Cross-Layer Consistency" }
}
if (-not (Get-Command Generate-PDDRRedFlagsSection -ErrorAction SilentlyContinue)) {
    function Generate-PDDRRedFlagsSection { param($Pddr) return New-PDDRSection -Id 14 -Name "Red Flags" }
}
if (-not (Get-Command Generate-PDDRReadinessSection -ErrorAction SilentlyContinue)) {
    function Generate-PDDRReadinessSection { param($Pddr) return New-PDDRSection -Id 15 -Name "Readiness Scores" }
}
if (-not (Get-Command Generate-PDDRFinalSnapshotSection -ErrorAction SilentlyContinue)) {
    function Generate-PDDRFinalSnapshotSection { param($Pddr) return New-PDDRSection -Id 16 -Name "Final Snapshot" }
}
if (-not (Get-Command Generate-PDDRAppendicesSection -ErrorAction SilentlyContinue)) {
    function Generate-PDDRAppendicesSection { param($RepoRoot, $DiagnosticsDir, $Pddr) return New-PDDRSection -Id 17 -Name "Appendices" }
}

# Ensure New-PDDRSection exists
if (-not (Get-Command New-PDDRSection -ErrorAction SilentlyContinue)) {
    function New-PDDRSection {
        param([int]$Id, [string]$Name, [double]$Score = 0)
        return [PSCustomObject]@{
            sectionId = $Id
            sectionName = $Name
            sectionScore = $Score
            status = if ($Score -ge 8) { "OK" } elseif ($Score -ge 6) { "DEGRADED" } else { "BROKEN" }
            summary = "Section $Id ($Name) - Implementation in progress"
            metrics = @{}
            issues = @()
            nextActions = @()
        }
    }
}

function Update-PDDRLayerScoresOverview {
    param([psobject]$Pddr)
    
    $layers = @()
    for ($i = 4; $i -le 12; $i++) {
        if ($Pddr.sections[$i]) {
            $layers += [PSCustomObject]@{
                layerName = $Pddr.sections[$i].sectionName
                sectionScore = $Pddr.sections[$i].sectionScore
                status = $Pddr.sections[$i].status
            }
        }
    }
    
    return [PSCustomObject]@{
        sectionId = 3
        sectionName = "Layer Scores Overview"
        sectionScore = [Math]::Round(($layers | Measure-Object -Property sectionScore -Average).Average, 2)
        status = "OK"
        summary = "Overview of all layer scores"
        layers = $layers
        issues = @()
        nextActions = @()
    }
}

function Generate-PDDRExecutiveSummary {
    param([psobject]$Pddr = $null)
    
    if (-not $Pddr) {
        return Initialize-PDDRExecutiveSummary
    }
    
    # Rule 1: Use single source of truth for global scores
    $globalScores = Get-PDDRGlobalScores -Pddr $Pddr
    
    # Calculate summary from all sections
    $totalScore = 0
    $totalSections = 0
    $criticalIssues = 0
    $highIssues = 0
    $mediumIssues = 0
    $lowIssues = 0
    $allIssues = @()
    $allStrengths = @()
    
    foreach ($section in $Pddr.sections) {
        if ($section -and $section.sectionScore -ge 0) {
            $totalScore += $section.sectionScore
            $totalSections++
            
            # Identify strengths (sections with high scores)
            if ($section.sectionScore -ge 8) {
                $allStrengths += [PSCustomObject]@{
                    sectionId = $section.sectionId
                    sectionName = $section.sectionName
                    score = $section.sectionScore
                    status = $section.status
                }
            }
        }
        if ($section.issues) {
            foreach ($issue in $section.issues) {
                $allIssues += $issue
                switch ($issue.severityLevel) {
                    "Critical" { $criticalIssues++ }
                    "High" { $highIssues++ }
                    "Medium" { $mediumIssues++ }
                    "Low" { $lowIssues++ }
                }
            }
        }
    }
    
    $avgScore = if ($totalSections -gt 0) { [Math]::Round($totalScore / $totalSections, 2) } else { 0 }
    $warnings = $highIssues + $mediumIssues + $lowIssues
    
    # Top 5 Strengths
    $top5Strengths = $allStrengths | Sort-Object -Property score -Descending | Select-Object -First 5
    
    # Top 5 Gaps/Risks (Critical and High issues)
    $top5Gaps = $allIssues | Where-Object { $_.severityLevel -in @("Critical", "High") } | 
        Sort-Object -Property @{Expression = {if ($_.severityLevel -eq "Critical") {0} else {1}}}, @{Expression = {$_.title}} | 
        Select-Object -First 5
    
    # Top 3 Critical Scenarios (based on cross-layer issues)
    $top3Scenarios = @()
    $scenarioIssues = $allIssues | Where-Object { 
        $_.affectedLayers -and $_.affectedLayers.Count -gt 1 
    } | Sort-Object -Property severityLevel, title | Select-Object -First 3
    foreach ($issue in $scenarioIssues) {
        $top3Scenarios += [PSCustomObject]@{
            title = $issue.title
            description = $issue.description
            severity = $issue.severityLevel
            affectedLayers = $issue.affectedLayers -join ", "
            impact = $issue.impact
        }
    }
    
    # Global Coverage Snapshot
    $backendSection = $Pddr.sections[6]
    $frontendSection = $Pddr.sections[7]
    $webSection = $Pddr.sections[8]
    $openAPISection = $Pddr.sections[5]
    $traceSection = $Pddr.sections[9]
    $testsSection = $Pddr.sections[12]
    
    $servicesCount = if ($backendSection.metrics.totalServices) { $backendSection.metrics.totalServices } else { 0 }
    $servicesCoverage = if ($backendSection.metrics.backendRoutesCoverage) { $backendSection.metrics.backendRoutesCoverage } else { 0 }
    
    $appsCount = if ($frontendSection.metrics.totalApps) { $frontendSection.metrics.totalApps } else { 0 }
    $appsCoverage = if ($frontendSection.metrics.averageScreenToOperationCoverage) { $frontendSection.metrics.averageScreenToOperationCoverage } else { 0 }
    
    $surfacesCount = if ($webSection.metrics.totalSurfaces) { $webSection.metrics.totalSurfaces } else { 0 }
    $surfacesCoverage = if ($webSection.metrics.surfacesWithOperations) { 
        if ($surfacesCount -gt 0) {
            [Math]::Round(($webSection.metrics.surfacesWithOperations / $surfacesCount) * 100, 2)
        } else { 0 }
    } else { 0 }
    
    $totalOps = if ($openAPISection.metrics.totalOperations) { $openAPISection.metrics.totalOperations } else { 0 }
    $opsParity = if ($openAPISection.metrics.averageParityPercentage) { $openAPISection.metrics.averageParityPercentage } else { 0 }
    
    $traceabilityScore = if ($traceSection.metrics.traceAccuracyScore) { $traceSection.metrics.traceAccuracyScore } else { 0 }
    
    $testsCoverage = if ($testsSection.metrics.testsCoverageApprox) { $testsSection.metrics.testsCoverageApprox } else { 0 }
    
    return [PSCustomObject]@{
        sectionId = 1
        sectionName = "Executive Summary"
        sectionScore = $avgScore
        status = Get-PDDRStatusLevel -Score $avgScore
        summary = "Platform diagnostic summary: Average score $avgScore/10, $criticalIssues critical issues, $warnings warnings"
        metrics = @{
            # Rule 1: Use values from single source of truth
            globalProgressScore = $globalScores.globalProgressScore
            overallStatus = $globalScores.overallStatus
            confidenceLevel = $globalScores.confidenceLevel
            riskIndex = $globalScores.riskIndex
            maturityIndex = $globalScores.maturityIndex
            stabilityIndex = $globalScores.stabilityIndex
            averageScore = $avgScore
            criticalIssues = $criticalIssues
            highIssues = $highIssues
            mediumIssues = $mediumIssues
            lowIssues = $lowIssues
            warnings = $warnings
            totalSections = $totalSections
            top5Strengths = $top5Strengths
            top5Gaps = $top5Gaps
            top3Scenarios = $top3Scenarios
            globalCoverageSnapshot = [PSCustomObject]@{
                servicesCount = $servicesCount
                servicesCoverage = $servicesCoverage
                appsCount = $appsCount
                appsCoverage = $appsCoverage
                surfacesCount = $surfacesCount
                surfacesCoverage = $surfacesCoverage
                totalOperations = $totalOps
                operationsParity = $opsParity
                traceabilityScore = $traceabilityScore
                testsCoverage = $testsCoverage
            }
        }
        issues = @()
        nextActions = @()
    }
}

# ======================================================
# Global Metrics Calculators
# ======================================================

function Calculate-PDDRGlobalProgressScore {
    param([psobject]$Pddr)
    
    $totalScore = 0
    $count = 0
    
    foreach ($section in $Pddr.sections) {
        if ($section -and $section.sectionScore -ge 0) {
            $totalScore += $section.sectionScore * 10  # Convert 0-10 to 0-100
            $count++
        }
    }
    
    if ($count -gt 0) {
        return [Math]::Round($totalScore / $count, 2)
    } else {
        return 0
    }
}

function Calculate-PDDROverallStatus {
    param([psobject]$Pddr)
    
    $globalScore = Calculate-PDDRGlobalProgressScore -Pddr $Pddr
    
    if ($globalScore -ge 80) { return "OK" }
    if ($globalScore -ge 60) { return "DEGRADED" }
    return "BROKEN"
}

function Calculate-PDDRConfidenceLevel {
    param([psobject]$Pddr)
    
    # Rule 10: Confidence based on constraints from Section 0
    $metaSection = $Pddr.sections[0]
    if ($metaSection -and $metaSection.metrics.confidenceLevel) {
        return $metaSection.metrics.confidenceLevel
    }
    
    # Fallback: Simple confidence calculation based on data completeness
    $sectionsWithData = 0
    foreach ($section in $Pddr.sections) {
        if ($section -and $section.metrics -and $section.metrics.Count -gt 0) {
            $sectionsWithData++
        }
    }
    
    $completeness = ($sectionsWithData / 18) * 100
    
    if ($completeness -ge 80) { return "High" }
    if ($completeness -ge 50) { return "Medium" }
    return "Low"
}

# ======================================================
# Report Savers
# ======================================================

function Save-PDDRJson {
    param([psobject]$Pddr, [string]$Path)
    
    $json = $Pddr | ConvertTo-Json -Depth 20
    $dir = Split-Path -Parent $Path
    if (-not (Test-Path $dir)) {
        New-Item -ItemType Directory -Path $dir -Force | Out-Null
    }
    $json | Out-File -FilePath $Path -Encoding UTF8
}

function Save-PDDRMarkdown {
    param([psobject]$Pddr, [string]$Path)
    
    # Rule 5: Use explicit variables instead of PowerShell expressions in output
    $snapshotId = $pddr.meta.snapshotId
    $commitHash = $pddr.meta.commitHash
    $globalScores = Get-PDDRGlobalScores -Pddr $pddr
    
    $md = @"
# Platform Deep Diagnostic Report (PDDR)

**Report Version:** $($pddr.version)  
**Snapshot ID:** $snapshotId  
**Generated:** $($pddr.meta.createdAt)  
**Created By:** $($pddr.meta.createdBy)  
**Branch:** $($pddr.meta.branch)  
**Commit:** $commitHash  
**Environment:** $($pddr.meta.environment)  

---

## Executive Summary

**Global Progress Score:** **$($globalScores.globalProgressScore)/100**  
**Overall Status:** **$($globalScores.overallStatus)**  
**Confidence Level:** **$($globalScores.confidenceLevel)**  
**Risk Index:** $($globalScores.riskIndex)/10  
**Maturity Index:** $($globalScores.maturityIndex)/10  
**Stability Index:** $($globalScores.stabilityIndex)/10  

### Global Coverage Snapshot

"@
    
    # Add Global Coverage Snapshot if available
    $execSummary = $pddr.sections[1]
    if ($execSummary -and $execSummary.metrics.globalCoverageSnapshot) {
        $snapshot = $execSummary.metrics.globalCoverageSnapshot
        $md += @"
| Metric | Count | Coverage % |
|--------|-------|------------|
| Services | $($snapshot.servicesCount) | $($snapshot.servicesCoverage)% |
| Apps | $($snapshot.appsCount) | $($snapshot.appsCoverage)% |
| Surfaces/Dashboards | $($snapshot.surfacesCount) | $($snapshot.surfacesCoverage)% |
| Total Operations | $($snapshot.totalOperations) | $($snapshot.operationsParity)% parity |
| Traceability | - | $($snapshot.traceabilityScore)% |
| Tests Coverage | - | $($snapshot.testsCoverage)% |

"@
    }
    
    # Add Top 5 Strengths
    if ($execSummary -and $execSummary.metrics.top5Strengths) {
        $md += @"

### Top 5 Strengths

"@
        $idx = 1
        foreach ($strength in $execSummary.metrics.top5Strengths) {
            $md += @"
$idx. **$($strength.sectionName)** - Score: $($strength.score)/10 ($($strength.status))

"@
            $idx++
        }
    }
    
    # Add Top 5 Gaps/Risks
    if ($execSummary -and $execSummary.metrics.top5Gaps) {
        $md += @"

### Top 5 Critical Gaps & Risks

"@
        $idx = 1
        foreach ($gap in $execSummary.metrics.top5Gaps) {
            $md += @"
$idx. **$($gap.title)** - Severity: $($gap.severityLevel), Impact: $($gap.impactRadius)

"@
            $idx++
        }
    }
    
    # Add Top 3 Critical Scenarios
    if ($execSummary -and $execSummary.metrics.top3Scenarios) {
        $md += @"

### Top 3 Critical Scenarios

"@
        $idx = 1
        foreach ($scenario in $execSummary.metrics.top3Scenarios) {
            $md += @"
$idx. **$($scenario.title)**  
   - Severity: $($scenario.severity)  
   - Affected Layers: $($scenario.affectedLayers)  
   - Impact: $($scenario.impact)  
   - Description: $($scenario.description)

"@
            $idx++
        }
    }
    
    $md += @"

### Key Metrics

"@
    
    # Count issues
    $criticalIssues = 0
    $highIssues = 0
    $mediumIssues = 0
    $lowIssues = 0
    $totalNextActions = 0
    
    foreach ($section in $pddr.sections) {
        if ($section -and $section.issues) {
            foreach ($issue in $section.issues) {
                switch ($issue.severityLevel) {
                    "Critical" { $criticalIssues++ }
                    "High" { $highIssues++ }
                    "Medium" { $mediumIssues++ }
                    "Low" { $lowIssues++ }
                }
            }
        }
        if ($section -and $section.nextActions) {
            $totalNextActions += $section.nextActions.Count
        }
    }
    
    $md += @"
- **Critical Issues:** $criticalIssues
- **High Issues:** $highIssues
- **Medium Issues:** $mediumIssues
- **Low Issues:** $lowIssues
- **Total Next Actions:** $totalNextActions

---

## Sections Overview

| Section | Name | Score | Status | Summary |
|---------|------|-------|--------|---------|
"@
    
    foreach ($section in $pddr.sections) {
        if ($section) {
            $statusBadge = switch ($section.status) {
                "OK" { "✅ OK" }
                "DEGRADED" { "⚠️ DEGRADED" }
                "BROKEN" { "❌ BROKEN" }
                default { "⏳ $($section.status)" }
            }
            $md += "| $($section.sectionId) | $($section.sectionName) | **$($section.sectionScore)/10** | $statusBadge | $($section.summary) |`n"
        }
    }
    
    $md += "`n---`n`n## Detailed Sections`n`n"
    
    # Detailed sections
    foreach ($section in $pddr.sections) {
        if ($section) {
            $md += @"
### Section $($section.sectionId): $($section.sectionName)

**Score:** $($section.sectionScore)/10  
**Status:** $($section.status)  
**Summary:** $($section.summary)  

"@
            
            # Metrics table
            if ($section.metrics -and $section.metrics.Count -gt 0) {
                $md += "#### Metrics`n`n"
                $md += "| Metric | Value |`n"
                $md += "|--------|-------|`n"
                foreach ($metric in $section.metrics.GetEnumerator()) {
                    # Skip detailed arrays (will be shown separately)
                    if ($metric.Key -in @("detailedServices", "detailedApps", "perServiceAnalysis", "services", "apps")) {
                        continue
                    }
                    $value = if ($metric.Value -is [array]) { "$($metric.Value.Count) items" } else { $metric.Value }
                    $md += "| $($metric.Key) | $value |`n"
                }
                $md += "`n"
                
                # Detailed Services Table (Section 6)
                if ($section.sectionId -eq 6 -and $section.metrics.detailedServices -and $section.metrics.detailedServices.Count -gt 0) {
                    $md += "#### Backend Services Detailed Analysis`n`n"
                    $md += "| Service | Code | Controllers | Routes | DTOs | Entities | OpenAPI Ops | Parity % | Score | Status |`n"
                    $md += "|---------|------|-------------|--------|------|----------|-------------|----------|-------|--------|`n"
                    foreach ($service in $section.metrics.detailedServices) {
                        $md += "| $($service.serviceName) | $($service.serviceCode) | $($service.controllersCount) | $($service.routesCount) | $($service.dtoCount) | $($service.entitiesCount) | $($service.openapiOpsCount) | $($service.parityOpsBackendVsOpenAPI)% | $($service.serviceScore)/10 | $($service.serviceStatus) |`n"
                    }
                    $md += "`n"
                }
                
                # Detailed Apps Table (Section 7)
                if ($section.sectionId -eq 7 -and $section.metrics.detailedApps -and $section.metrics.detailedApps.Count -gt 0) {
                    $md += "#### Frontend Apps Detailed Analysis`n`n"
                    $md += "| App | Screens | Routes | API Calls | Operations Used | Screen-OP Coverage % | i18n % | Score | Status |`n"
                    $md += "|-----|---------|--------|-----------|-----------------|----------------------|--------|-------|--------|`n"
                    foreach ($app in $section.metrics.detailedApps) {
                        $md += "| $($app.appName) | $($app.totalScreens) | $($app.routesCount) | $($app.apiCallsCount) | $($app.uniqueOperationsUsed) | $($app.screenToOperationLinkCoverage)% | $($app.i18nReadinessIndex)% | $($app.appScore)/10 | $($app.appStatus) |`n"
                    }
                    $md += "`n"
                }
                
                # Per-Service OpenAPI Analysis (Section 5)
                if ($section.sectionId -eq 5 -and $section.metrics.perServiceAnalysis -and $section.metrics.perServiceAnalysis.Count -gt 0) {
                    $md += "#### OpenAPI Per-Service Analysis`n`n"
                    $md += "| Service | OpenAPI Ops | Backend Ops | Frontend Ops | Only in OpenAPI | Only in Backend | Parity % |`n"
                    $md += "|---------|-------------|-------------|--------------|-----------------|-----------------|----------|`n"
                    foreach ($serviceAnalysis in $section.metrics.perServiceAnalysis) {
                        $md += "| $($serviceAnalysis.serviceCode) | $($serviceAnalysis.openapiOpsCount) | $($serviceAnalysis.opsImplementedInBackend) | $($serviceAnalysis.opsUsedInFrontend) | $($serviceAnalysis.opsOnlyInOpenAPI) | $($serviceAnalysis.opsOnlyInBackend) | $($serviceAnalysis.parityPercentage)% |`n"
                    }
                    $md += "`n"
                }
            }
            
            # Issues
            if ($section.issues -and $section.issues.Count -gt 0) {
                $md += "#### Issues ($($section.issues.Count))`n`n"
                foreach ($issue in $section.issues) {
                    $severityBadge = switch ($issue.severityLevel) {
                        "Critical" { "🔴 **CRITICAL**" }
                        "High" { "🟠 **HIGH**" }
                        "Medium" { "🟡 **MEDIUM**" }
                        "Low" { "🟢 **LOW**" }
                        default { $issue.severityLevel }
                    }
                    $md += @"
- **$($issue.id):** $($issue.title) ($severityBadge)
  - Description: $($issue.description)
  - Impact: $($issue.impactRadius)
  - Affected Layers: $($issue.affectedLayers -join ', ')

"@
                }
            }
            
            # Next Actions
            if ($section.nextActions -and $section.nextActions.Count -gt 0) {
                $md += "#### Next Actions ($($section.nextActions.Count))`n`n"
                foreach ($action in $section.nextActions) {
                    $priorityBadge = switch ($action.priority) {
                        "Critical" { "🔴" }
                        "High" { "🟠" }
                        "Medium" { "🟡" }
                        "Low" { "🟢" }
                        default { "" }
                    }
                    $md += @"
- **$($action.id):** $($action.title) $priorityBadge
  - Description: $($action.description)
  - Priority: $($action.priority)
  - Wave: $($action.waveHint)
  - Owner: $($action.ownerRole)

"@
                }
            }
            
            $md += "`n---`n`n"
        }
    }
    
    # Execution Plan Summary (Section 16)
    $finalSection = $pddr.sections[16]
    if ($finalSection -and $finalSection.metrics) {
        $md += @"

## Execution Plan Summary

### Current State

**Global Progress Score:** $($finalSection.metrics.globalProgressScore)/100  
**Projected Score After Fixes:** $($finalSection.metrics.projectedGlobalScore)/100  
**Overall Status:** $($finalSection.metrics.overallStatus)  
**Confidence Level:** $($finalSection.metrics.confidenceLevel)  

**Issues Breakdown:**
- Critical: $($finalSection.metrics.criticalIssues)
- High: $($finalSection.metrics.highIssues)
- Medium: $($finalSection.metrics.mediumIssues)
- Low: $($finalSection.metrics.lowIssues)
- Total: $($finalSection.metrics.totalIssues)

**Total Next Actions:** $($finalSection.metrics.totalNextActions)

### Top 10 Actions Platform-Wide

"@
        $idx = 1
        foreach ($action in $finalSection.metrics.top10Actions) {
            $priorityBadge = switch ($action.priority) {
                "Critical" { "🔴" }
                "High" { "🟠" }
                "Medium" { "🟡" }
                "Low" { "🟢" }
                default { "" }
            }
            $md += @"
$idx. **$($action.title)** $priorityBadge
   - ID: $($action.id)
   - Section: $($action.sectionName) (Section $($action.sectionId))
   - Priority: $($action.priority)
   - Wave: $($action.waveHint)
   - Expected Impact: $($action.expectedImpact)

"@
            $idx++
        }
        
        # Wave Distribution
        if ($finalSection.metrics.waveDistribution) {
            $waveDist = $finalSection.metrics.waveDistribution
            $md += @"

### Wave Distribution

| Wave | Action Count |
|------|--------------|
| Wave 0 (Immediate) | $($waveDist.wave0Count) |
| Wave 1 (Short-term) | $($waveDist.wave1Count) |
| Wave 2 (Medium-term) | $($waveDist.wave2Count) |
| Wave 3 (Long-term) | $($waveDist.wave3Count) |
| Unassigned | $($waveDist.unassignedCount) |
| **Total** | **$($waveDist.totalActions)** |

"@
        }
        
        # What Works Well
        if ($finalSection.metrics.workingWell -and $finalSection.metrics.workingWell.Count -gt 0) {
            $md += @"

### What Works Well

"@
            foreach ($item in $finalSection.metrics.workingWell) {
                $md += @"
- **$($item.sectionName)** - Score: $($item.score)/10 ($($item.status))

"@
            }
        }
        
        # What's Broken
        if ($finalSection.metrics.broken -and $finalSection.metrics.broken.Count -gt 0) {
            $md += @"

### What Needs Immediate Attention

"@
            foreach ($item in $finalSection.metrics.broken) {
                $md += @"
- **$($item.sectionName)** - Score: $($item.score)/10 ($($item.status)), Critical Issues: $($item.criticalIssues)

"@
            }
        }
        
        # Projected State
        if ($finalSection.metrics.sectionsToImprove -and $finalSection.metrics.sectionsToImprove.Count -gt 0) {
            $md += @"

### Projected State After Top Actions

If the top actions are completed, the following sections are expected to improve:

| Section | Current Score | Current Status | Projected Score | Projected Status | Actions Count |
|---------|---------------|----------------|-----------------|------------------|---------------|
"@
            foreach ($section in $finalSection.metrics.sectionsToImprove) {
                $md += @"
| $($section.sectionName) | $($section.currentScore)/10 | $($section.currentStatus) | $($section.projectedScore)/10 | $($section.projectedStatus) | $($section.actionsCount) |
"@
            }
            $md += "`n"
        }
        
        # Immediate Actions
        if ($finalSection.metrics.immediateActions -and $finalSection.metrics.immediateActions.Count -gt 0) {
            $md += @"

### Immediate Actions (Now)

"@
            foreach ($action in $finalSection.metrics.immediateActions) {
                $md += @"
- **$($action.title)** - Priority: $($action.priority), Wave: $($action.waveHint)

"@
            }
        }
        
        # Short-term Actions
        if ($finalSection.metrics.shortTermActions -and $finalSection.metrics.shortTermActions.Count -gt 0) {
            $md += @"

### Short-term Actions (Wave 1)

"@
            foreach ($action in $finalSection.metrics.shortTermActions) {
                $md += @"
- **$($action.title)** - Priority: $($action.priority), Wave: $($action.waveHint)

"@
            }
        }
    }
    
    # Appendices & Quality Guidelines (Section 17)
    $appendicesSection = $pddr.sections[17]
    if ($appendicesSection) {
        $md += @"

---

## Section 17: Appendices & Quality Guidelines

### CSV Exports

**Total CSV Files Generated:** $($appendicesSection.metrics.csvExportsGenerated)

See `registry/diagnostics/` directory for detailed CSV exports:
- Backend Services Details
- Frontend Apps Details
- OpenAPI Per-Service Analysis
- Top Actions Platform-Wide
- Wave Distribution
- Comparison Reports (if baseline available)

### Quality Guidelines for Future PDDR Runs

**Version:** $($appendicesSection.metrics.qualityGuidelinesVersion)  
**Last Updated:** $($appendicesSection.qualityGuidelines.lastUpdated)  
**Total Guidelines:** $($appendicesSection.metrics.guidelinesCount)

"@
        
        if ($appendicesSection.qualityGuidelines -and $appendicesSection.qualityGuidelines.guidelines) {
            foreach ($guideline in $appendicesSection.qualityGuidelines.guidelines) {
                $priorityBadge = switch ($guideline.priority) {
                    "Critical" { "🔴" }
                    "High" { "🟠" }
                    "Medium" { "🟡" }
                    "Low" { "🟢" }
                    default { "" }
                }
                $md += @"
#### $($guideline.id): $($guideline.title) $priorityBadge

**Priority:** $($guideline.priority)  
**Problem:** $($guideline.problem)  
**Recommendation:** $($guideline.recommendation)  
**Implementation:** $($guideline.implementation)

"@
            }
        }
    }
    
    $md += @"

---

**Report Hash:** \`$($pddr.meta.snapshotHash)\`  
**Generated by:** PDDR Engine v$($pddr.version)
"@
    
    $dir = Split-Path -Parent $Path
    if (-not (Test-Path $dir)) {
        New-Item -ItemType Directory -Path $dir -Force | Out-Null
    }
    $md | Out-File -FilePath $Path -Encoding UTF8
}

function Save-PDDRHTML {
    param([psobject]$Pddr, [string]$Path)
    
    # Rule 5: Use explicit variables instead of PowerShell expressions
    $snapshotId = $pddr.meta.snapshotId
    $commitHash = $pddr.meta.commitHash
    $globalScores = Get-PDDRGlobalScores -Pddr $pddr
    
    # Count issues for summary
    $criticalIssues = 0
    $highIssues = 0
    $mediumIssues = 0
    $lowIssues = 0
    
    foreach ($section in $pddr.sections) {
        if ($section -and $section.issues) {
            foreach ($issue in $section.issues) {
                switch ($issue.severityLevel) {
                    "Critical" { $criticalIssues++ }
                    "High" { $highIssues++ }
                    "Medium" { $mediumIssues++ }
                    "Low" { $lowIssues++ }
                }
            }
        }
    }
    
    $html = @"
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>PDDR - $($pddr.meta.snapshotId)</title>
    <style>
        * { box-sizing: border-box; }
        body { 
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; 
            margin: 0; 
            padding: 20px; 
            background: #f5f5f5; 
            line-height: 1.6;
        }
        .container { 
            max-width: 1400px; 
            margin: 0 auto; 
            background: white; 
            padding: 40px; 
            border-radius: 8px; 
            box-shadow: 0 2px 8px rgba(0,0,0,0.1); 
        }
        h1 { 
            color: #2c3e50; 
            border-bottom: 4px solid #3498db; 
            padding-bottom: 15px; 
            margin-bottom: 30px;
        }
        h2 { 
            color: #34495e; 
            margin-top: 40px; 
            margin-bottom: 20px;
            border-bottom: 2px solid #ecf0f1;
            padding-bottom: 10px;
        }
        h3 {
            color: #2c3e50;
            margin-top: 30px;
        }
        .meta { 
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            padding: 25px; 
            border-radius: 8px; 
            margin: 20px 0; 
            box-shadow: 0 4px 6px rgba(0,0,0,0.1);
        }
        .meta p { margin: 8px 0; }
        .meta strong { font-weight: 600; }
        .summary-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
            gap: 15px;
            margin: 20px 0;
        }
        .summary-card {
            background: #f8f9fa;
            padding: 20px;
            border-radius: 8px;
            border-left: 4px solid #3498db;
        }
        .summary-card h4 {
            margin: 0 0 10px 0;
            color: #2c3e50;
            font-size: 14px;
            text-transform: uppercase;
            letter-spacing: 0.5px;
        }
        .summary-card .value {
            font-size: 32px;
            font-weight: bold;
            color: #2c3e50;
        }
        .section { 
            margin: 30px 0; 
            padding: 25px; 
            border-left: 5px solid #3498db; 
            background: #f8f9fa; 
            border-radius: 5px;
            transition: box-shadow 0.3s;
        }
        .section:hover {
            box-shadow: 0 4px 8px rgba(0,0,0,0.1);
        }
        .section-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 15px;
        }
        .score { 
            font-size: 28px; 
            font-weight: bold; 
            margin: 10px 0;
        }
        .score-ok { color: #27ae60; }
        .score-degraded { color: #f39c12; }
        .score-broken { color: #e74c3c; }
        .status { 
            display: inline-block; 
            padding: 8px 16px; 
            border-radius: 20px; 
            font-weight: bold; 
            font-size: 14px;
            text-transform: uppercase;
            letter-spacing: 0.5px;
        }
        .status-ok { background: #27ae60; color: white; }
        .status-degraded { background: #f39c12; color: white; }
        .status-broken { background: #e74c3c; color: white; }
        .status-pending { background: #95a5a6; color: white; }
        table { 
            width: 100%; 
            border-collapse: collapse; 
            margin: 20px 0; 
            background: white;
            box-shadow: 0 2px 4px rgba(0,0,0,0.05);
        }
        th, td { 
            padding: 12px; 
            text-align: left; 
            border-bottom: 1px solid #ddd; 
        }
        th { 
            background: #34495e; 
            color: white; 
            font-weight: 600;
        }
        tr:hover { background: #f8f9fa; }
        .issue {
            background: white;
            padding: 15px;
            margin: 10px 0;
            border-left: 4px solid #e74c3c;
            border-radius: 4px;
        }
        .issue-critical { border-left-color: #e74c3c; }
        .issue-high { border-left-color: #f39c12; }
        .issue-medium { border-left-color: #f1c40f; }
        .issue-low { border-left-color: #27ae60; }
        .issue-id {
            font-family: 'Courier New', monospace;
            font-weight: bold;
            color: #2c3e50;
        }
        .action {
            background: white;
            padding: 15px;
            margin: 10px 0;
            border-left: 4px solid #3498db;
            border-radius: 4px;
        }
        .badge {
            display: inline-block;
            padding: 4px 8px;
            border-radius: 12px;
            font-size: 11px;
            font-weight: 600;
            text-transform: uppercase;
            margin-left: 8px;
        }
        .badge-critical { background: #e74c3c; color: white; }
        .badge-high { background: #f39c12; color: white; }
        .badge-medium { background: #f1c40f; color: #2c3e50; }
        .badge-low { background: #27ae60; color: white; }
        .guidelines-info {
            background: #e8f4f8;
            padding: 15px;
            border-radius: 5px;
            margin: 20px 0;
        }
        .guideline {
            margin: 20px 0;
            padding: 20px;
            border-radius: 8px;
            border-left: 5px solid #3498db;
            background: #f8f9fa;
        }
        .guideline-critical { border-left-color: #e74c3c; background: #fdf2f2; }
        .guideline-high { border-left-color: #f39c12; background: #fef9e7; }
        .guideline-medium { border-left-color: #f1c40f; background: #fefce8; }
        .guideline-low { border-left-color: #27ae60; background: #eafaf1; }
        .guideline h4 {
            margin-top: 0;
            color: #2c3e50;
        }
        .guideline-content {
            margin-top: 15px;
        }
        .guideline-content p {
            margin: 10px 0;
        }
        .guideline-content strong {
            color: #34495e;
        }
        .metrics-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
            gap: 15px;
            margin: 20px 0;
        }
        .metric-card {
            background: white;
            padding: 15px;
            border-radius: 6px;
            border: 1px solid #ddd;
        }
        .metric-label {
            font-size: 12px;
            color: #7f8c8d;
            text-transform: uppercase;
            letter-spacing: 0.5px;
        }
        .metric-value {
            font-size: 24px;
            font-weight: bold;
            color: #2c3e50;
            margin-top: 5px;
        }
        code {
            background: #ecf0f1;
            padding: 2px 6px;
            border-radius: 3px;
            font-family: 'Courier New', monospace;
            font-size: 0.9em;
        }
        .footer {
            margin-top: 50px;
            padding-top: 20px;
            border-top: 2px solid #ecf0f1;
            text-align: center;
            color: #7f8c8d;
            font-size: 14px;
        }
    </style>
</head>
<body>
    <div class="container">
        <h1>Platform Deep Diagnostic Report (PDDR)</h1>
        
        <div class="meta">
            <p><strong>Report Version:</strong> $($pddr.version)</p>
            <p><strong>Snapshot ID:</strong> <code>$snapshotId</code></p>
            <p><strong>Generated:</strong> $($pddr.meta.createdAt)</p>
            <p><strong>Created By:</strong> $($pddr.meta.createdBy)</p>
            <p><strong>Branch:</strong> $($pddr.meta.branch)</p>
            <p><strong>Commit:</strong> <code>$commitHash</code></p>
            <p><strong>Environment:</strong> $($pddr.meta.environment)</p>
        </div>
        
        <h2>Executive Summary</h2>
        <div class="summary-grid">
            <div class="summary-card">
                <h4>Global Progress Score</h4>
                <div class="value score score-$($pddr.meta.overallStatus.ToLower())">$($pddr.meta.globalProgressScore)/100</div>
            </div>
            <div class="summary-card">
                <h4>Overall Status</h4>
                <div><span class="status status-$($pddr.meta.overallStatus.ToLower())">$($pddr.meta.overallStatus)</span></div>
            </div>
            <div class="summary-card">
                <h4>Confidence Level</h4>
                <div class="value">$($pddr.meta.confidenceLevel)</div>
            </div>
            <div class="summary-card">
                <h4>Critical Issues</h4>
                <div class="value" style="color: #e74c3c;">$criticalIssues</div>
            </div>
        </div>
        
        <h2>Sections Overview</h2>
        <table>
            <thead>
                <tr>
                    <th>Section</th>
                    <th>Name</th>
                    <th>Score</th>
                    <th>Status</th>
                    <th>Summary</th>
                </tr>
            </thead>
            <tbody>
"@
    
    foreach ($section in $pddr.sections) {
        if ($section) {
            $statusClass = $section.status.ToLower()
            $scoreClass = if ($section.sectionScore -ge 8) { "ok" } elseif ($section.sectionScore -ge 6) { "degraded" } else { "broken" }
            
            $html += @"
                <tr>
                    <td><strong>$($section.sectionId)</strong></td>
                    <td>$($section.sectionName)</td>
                    <td><span class="score score-$scoreClass">$($section.sectionScore)/10</span></td>
                    <td><span class="status status-$statusClass">$($section.status)</span></td>
                    <td>$($section.summary)</td>
                </tr>
"@
        }
    }
    
    $html += @"
            </tbody>
        </table>
        
        <h2>Detailed Sections</h2>
"@
    
    # Detailed sections
    foreach ($section in $pddr.sections) {
        if ($section) {
            $statusClass = $section.status.ToLower()
            $scoreClass = if ($section.sectionScore -ge 8) { "ok" } elseif ($section.sectionScore -ge 6) { "degraded" } else { "broken" }
            
            $html += @"
        <div class="section">
            <div class="section-header">
                <h3>Section $($section.sectionId): $($section.sectionName)</h3>
                <span class="status status-$statusClass">$($section.status)</span>
            </div>
            <p class="score score-$scoreClass">Score: $($section.sectionScore)/10</p>
            <p><strong>Summary:</strong> $($section.summary)</p>
"@
            
            # Metrics
            if ($section.metrics -and $section.metrics.Count -gt 0) {
                $html += @"
            <h4>Metrics</h4>
            <div class="metrics-grid">
"@
                foreach ($metric in $section.metrics.GetEnumerator()) {
                    $value = if ($metric.Value -is [array]) { "$($metric.Value.Count) items" } else { $metric.Value }
                    $html += @"
                <div class="metric-card">
                    <div class="metric-label">$($metric.Key)</div>
                    <div class="metric-value">$value</div>
                </div>
"@
                }
                $html += @"
            </div>
"@
            }
            
            # Issues
            if ($section.issues -and $section.issues.Count -gt 0) {
                $html += @"
            <h4>Issues ($($section.issues.Count))</h4>
"@
                foreach ($issue in $section.issues) {
                    $severityClass = $issue.severityLevel.ToLower()
                    $html += @"
            <div class="issue issue-$severityClass">
                <div class="issue-id">$($issue.id)</div>
                <h5>$($issue.title) <span class="badge badge-$severityClass">$($issue.severityLevel)</span></h5>
                <p><strong>Description:</strong> $($issue.description)</p>
                <p><strong>Impact:</strong> $($issue.impactRadius)</p>
                <p><strong>Affected Layers:</strong> $($issue.affectedLayers -join ', ')</p>
            </div>
"@
                }
            }
            
            # Next Actions
            if ($section.nextActions -and $section.nextActions.Count -gt 0) {
                $html += @"
            <h4>Next Actions ($($section.nextActions.Count))</h4>
"@
                foreach ($action in $section.nextActions) {
                    $html += @"
            <div class="action">
                <div class="issue-id">$($action.id)</div>
                <h5>$($action.title)</h5>
                <p><strong>Description:</strong> $($action.description)</p>
                <p><strong>Priority:</strong> $($action.priority) | <strong>Wave:</strong> $($action.waveHint) | <strong>Owner:</strong> $($action.ownerRole)</p>
            </div>
"@
                }
            }
            
            $html += @"
        </div>
"@
        }
    }
    
    # Appendices & Quality Guidelines (Section 17)
    $appendicesSection = $pddr.sections[17]
    if ($appendicesSection) {
        $html += @"
        <div class="section" id="section-17">
            <h2>Section 17: Appendices & Quality Guidelines</h2>
            
            <h3>CSV Exports</h3>
            <p><strong>Total CSV Files Generated:</strong> $($appendicesSection.metrics.csvExportsGenerated)</p>
            <p>See <code>registry/diagnostics/</code> directory for detailed CSV exports.</p>
            
            <h3>Quality Guidelines for Future PDDR Runs</h3>
            <div class="guidelines-info">
                <p><strong>Version:</strong> $($appendicesSection.metrics.qualityGuidelinesVersion)</p>
                <p><strong>Last Updated:</strong> $($appendicesSection.qualityGuidelines.lastUpdated)</p>
                <p><strong>Total Guidelines:</strong> $($appendicesSection.metrics.guidelinesCount)</p>
            </div>
"@
        
        if ($appendicesSection.qualityGuidelines -and $appendicesSection.qualityGuidelines.guidelines) {
            foreach ($guideline in $appendicesSection.qualityGuidelines.guidelines) {
                $priorityClass = switch ($guideline.priority) {
                    "Critical" { "critical" }
                    "High" { "high" }
                    "Medium" { "medium" }
                    "Low" { "low" }
                    default { "" }
                }
                $html += @"
            <div class="guideline guideline-$priorityClass">
                <h4>$($guideline.id): $($guideline.title) <span class="badge badge-$priorityClass">$($guideline.priority)</span></h4>
                <div class="guideline-content">
                    <p><strong>Problem:</strong> $($guideline.problem)</p>
                    <p><strong>Recommendation:</strong> $($guideline.recommendation)</p>
                    <p><strong>Implementation:</strong> $($guideline.implementation)</p>
                </div>
            </div>
"@
            }
        }
        
        $html += @"
        </div>
"@
    }
    
    $html += @"
        <div class="footer">
            <p><strong>Report Hash:</strong> <code>$($pddr.meta.snapshotHash)</code></p>
            <p>Generated by PDDR Engine v$($pddr.version)</p>
        </div>
    </div>
</body>
</html>
"@
    
    $dir = Split-Path -Parent $Path
    if (-not (Test-Path $dir)) {
        New-Item -ItemType Directory -Path $dir -Force | Out-Null
    }
    $html | Out-File -FilePath $Path -Encoding UTF8
}

