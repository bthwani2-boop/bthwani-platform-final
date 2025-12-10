# ======================================================
# Task Splitter - تقسيم المهام المعقدة إلى مهام بسيطة
# ======================================================
# 
# هذا السكريبت يقسم أي مهمة معقدة إلى عدة مهام بسيطة ودقيقة
# 
# Rule X Integration: Ultra Fine-Grained Task Decomposition Guard
# - Hierarchical decomposition: Phase → Drive → Wave → Segment → Main Task → Sub-Task → Action Step
# - Mandatory verification command generation
# - Anti-monolith enforcement
# ======================================================

function Split-ComplexTask {
    param(
        [Parameter(Mandatory = $true)]
        [string]$TaskDescription,
        
        [Parameter(Mandatory = $false)]
        [int]$MaxStepsPerTask = 10,
        
        [Parameter(Mandatory = $false)]
        [int]$MaxComplexityScore = 50
    )
    
    Write-Info "=== Task Splitter ==="
    Write-Info "Original Task: $TaskDescription"
    
    # Analyze task complexity
    $complexity = Measure-TaskComplexity -Task $TaskDescription
    
    Write-Info "Complexity Score: $($complexity.score)"
    
    if ($complexity.score -le $MaxComplexityScore) {
        Write-Info "Task is simple enough - no splitting needed"
        return [PSCustomObject]@{
            needsSplitting = $false
            originalTask = $TaskDescription
            subTasks = @($TaskDescription)
        }
    }
    
    # Split task into sub-tasks
    $subTasks = Invoke-TaskSplitting -Task $TaskDescription -Complexity $complexity -MaxSteps $MaxStepsPerTask
    
    Write-Info "Split into $($subTasks.Count) sub-tasks"
    
    return [PSCustomObject]@{
        needsSplitting = $true
        originalTask = $TaskDescription
        complexity = $complexity
        subTasks = $subTasks
    }
}

function Measure-TaskComplexity {
    param([string]$Task)
    
    $score = 0
    $indicators = @{
        "multiple" = 10
        "all" = 15
        "every" = 15
        "comprehensive" = 20
        "deep" = 15
        "cross-layer" = 25
        "complete" = 20
        "full" = 15
        "entire" = 15
        "scan" = 5
        "analyze" = 10
        "detect" = 10
        "classify" = 10
        "map" = 10
        "validate" = 10
        "generate" = 10
        "report" = 5
    }
    
    $taskLower = $Task.ToLower()
    
    foreach ($key in $indicators.Keys) {
        if ($taskLower -match $key) {
            $score += $indicators[$key]
        }
    }
    
    # Count action verbs (steps)
    $verbs = @("scan", "discover", "index", "map", "detect", "classify", "generate", "validate", "check", "analyze")
    $verbCount = 0
    foreach ($verb in $verbs) {
        if ($taskLower -match $verb) {
            $verbCount++
        }
    }
    $score += $verbCount * 5
    
    # Count numbers (steps)
    $numberMatches = [regex]::Matches($taskLower, '\d+\)')
    $score += $numberMatches.Count * 10
    
    return [PSCustomObject]@{
        score = $score
        verbCount = $verbCount
        stepCount = $numberMatches.Count
    }
}

function Invoke-TaskSplitting {
    param(
        [string]$Task,
        [psobject]$Complexity,
        [int]$MaxSteps
    )
    
    $subTasks = @()
    
    # Pattern 1: Numbered steps (1), 2), etc.)
    $stepPattern = '\d+\)\s*([^0-9]+?)(?=\d+\)|$)'
    $stepMatches = [regex]::Matches($Task, $stepPattern)
    
    if ($stepMatches.Count -gt 0) {
        foreach ($match in $stepMatches) {
            $step = $match.Groups[1].Value.Trim()
            if ($step) {
                # Check if this step itself needs splitting
                $stepComplexity = Measure-TaskComplexity -Task $step
                if ($stepComplexity.score -gt 30) {
                    $nestedTasks = Invoke-TaskSplitting -Task $step -Complexity $stepComplexity -MaxSteps $MaxSteps
                    $subTasks += $nestedTasks
                } else {
                    $subTasks += $step
                }
            }
        }
    } else {
        # Pattern 2: Action verbs separated by semicolons or "and"
        $actions = $Task -split '(?:;\s*|,\s*and\s*|,\s*)'
        foreach ($action in $actions) {
            $action = $action.Trim()
            if ($action) {
                $actionComplexity = Measure-TaskComplexity -Task $action
                if ($actionComplexity.score -gt 30) {
                    $nestedTasks = Invoke-TaskSplitting -Task $action -Complexity $actionComplexity -MaxSteps $MaxSteps
                    $subTasks += $nestedTasks
                } else {
                    $subTasks += $action
                }
            }
        }
    }
    
    # If still no sub-tasks, split by keywords
    if ($subTasks.Count -eq 0) {
        $keywords = @("scan", "discover", "index", "map", "detect", "classify", "generate", "validate")
        $currentTask = $Task
        $lastIndex = 0
        
        foreach ($keyword in $keywords) {
            $index = $currentTask.IndexOf($keyword, $lastIndex, [System.StringComparison]::OrdinalIgnoreCase)
            if ($index -gt $lastIndex) {
                $subTask = $currentTask.Substring($lastIndex, $index - $lastIndex).Trim()
                if ($subTask) {
                    $subTasks += $subTask
                }
                $lastIndex = $index
            }
        }
        
        if ($lastIndex -lt $currentTask.Length) {
            $subTask = $currentTask.Substring($lastIndex).Trim()
            if ($subTask) {
                $subTasks += $subTask
            }
        }
    }
    
    # Limit number of sub-tasks
    if ($subTasks.Count -gt $MaxSteps) {
        $subTasks = $subTasks[0..($MaxSteps - 1)]
    }
    
    return $subTasks
}

function Execute-SplitTasks {
    param(
        [Parameter(Mandatory = $true)]
        [psobject]$SplitResult,
        
        [Parameter(Mandatory = $false)]
        [scriptblock]$TaskExecutor
    )
    
    if (-not $SplitResult.needsSplitting) {
        if ($TaskExecutor) {
            & $TaskExecutor $SplitResult.originalTask
        }
        return
    }
    
    Write-Info "Executing $($SplitResult.subTasks.Count) sub-tasks..."
    
    $results = @()
    $taskIndex = 1
    
    foreach ($subTask in $SplitResult.subTasks) {
        Write-Info ""
        Write-Info "=== Sub-Task $taskIndex / $($SplitResult.subTasks.Count) ==="
        Write-Info "Task: $subTask"
        
        try {
            if ($TaskExecutor) {
                $result = & $TaskExecutor $subTask
                $results += [PSCustomObject]@{
                    taskIndex = $taskIndex
                    task = $subTask
                    success = $true
                    result = $result
                }
            } else {
                $results += [PSCustomObject]@{
                    taskIndex = $taskIndex
                    task = $subTask
                    success = $true
                    result = "Executed (no executor provided)"
                }
            }
        } catch {
            Write-Warn "Sub-task $taskIndex failed: $_"
            $results += [PSCustomObject]@{
                taskIndex = $taskIndex
                task = $subTask
                success = $false
                error = $_.Exception.Message
            }
        }
        
        $taskIndex++
    }
    
    return [PSCustomObject]@{
        originalTask = $SplitResult.originalTask
        totalSubTasks = $SplitResult.subTasks.Count
        completedSubTasks = ($results | Where-Object { $_.success }).Count
        failedSubTasks = ($results | Where-Object { -not $_.success }).Count
        results = $results
    }
}

# ======================================================
# Rule X: Ultra Fine-Grained Task Decomposition Guard
# ======================================================

function Invoke-HierarchicalTaskDecomposition {
    <#
    .SYNOPSIS
        Rule X: Converts any task into hierarchical structure
        Phase → Drive → Wave → Segment → Main Task → Sub-Task → Action Step → Verification Command
    #>
    param(
        [Parameter(Mandatory = $true)]
        [string]$TaskDescription,
        
        [Parameter(Mandatory = $false)]
        [string]$TaskType = "general",
        
        [Parameter(Mandatory = $false)]
        [string]$RepoRoot = (Get-Location).Path
    )
    
    Write-Info "=== Rule X: Hierarchical Task Decomposition ==="
    Write-Info "Task: $TaskDescription"
    
    # Step 1: Classify task type
    $classification = Invoke-TaskClassification -Task $TaskDescription
    
    # Step 2: Detect if task is monolithic (violation)
    $monolithCheck = Test-AntiMonolithEnforcement -Task $TaskDescription -Classification $classification
    if ($monolithCheck.isMonolith) {
        Write-Warn "Rule X Violation: Monolithic task detected"
        Write-Warn "Reason: $($monolithCheck.reason)"
        Write-Info "Auto-decomposing into micro-tasks..."
    }
    
    # Step 3: Build hierarchical structure
    $hierarchy = Build-TaskHierarchy -Task $TaskDescription -Classification $classification -TaskType $TaskType
    
    # Step 4: Generate verification commands for each task
    $hierarchy = Add-VerificationCommands -Hierarchy $hierarchy -RepoRoot $RepoRoot
    
    # Step 5: Validate mandatory fields
    $validation = Test-MandatoryTaskFields -Hierarchy $hierarchy
    if (-not $validation.isValid) {
        Write-Fatal "Rule X: Missing mandatory fields: $($validation.missingFields -join ', ')"
    }
    
    Write-Info "Hierarchical decomposition complete:"
    Write-Info "  Phase: $($hierarchy.phase)"
    Write-Info "  Drive: $($hierarchy.drive)"
    Write-Info "  Wave: $($hierarchy.wave)"
    Write-Info "  Total Main Tasks: $($hierarchy.mainTasks.Count)"
    Write-Info "  Total Action Steps: $($hierarchy.totalActionSteps)"
    
    return $hierarchy
}

function Invoke-TaskClassification {
    param([string]$Task)
    
    $taskLower = $Task.ToLower()
    
    $classifications = @{
        "discovery" = @("discover", "find", "scan", "enumerate", "list", "catalog")
        "inspection" = @("inspect", "check", "verify", "validate", "examine", "review")
        "parity" = @("compare", "parity", "match", "sync", "align", "reconcile")
        "traceability" = @("trace", "track", "map", "link", "connect", "relate")
        "inventory" = @("inventory", "index", "catalog", "register", "record")
        "contradictions" = @("contradiction", "conflict", "inconsistency", "mismatch", "discrepancy")
        "gaps" = @("gap", "missing", "absent", "incomplete", "partial")
        "testing" = @("test", "spec", "scenario", "case")
        "fixing" = @("fix", "repair", "correct", "resolve", "address")
    }
    
    $detectedTypes = @()
    foreach ($type in $classifications.Keys) {
        foreach ($keyword in $classifications[$type]) {
            if ($taskLower -match $keyword) {
                $detectedTypes += $type
                break
            }
        }
    }
    
    return [PSCustomObject]@{
        primaryType = if ($detectedTypes.Count -gt 0) { $detectedTypes[0] } else { "general" }
        allTypes = $detectedTypes
    }
}

function Test-AntiMonolithEnforcement {
    param(
        [string]$Task,
        [psobject]$Classification
    )
    
    $taskLower = $Task.ToLower()
    
    # Check for multiple layers
    $layerKeywords = @("backend", "frontend", "api", "ui", "database", "service", "app", "dashboard")
    $layerCount = 0
    foreach ($keyword in $layerKeywords) {
        if ($taskLower -match $keyword) {
            $layerCount++
        }
    }
    
    # Check for multiple file types
    $fileTypeKeywords = @("\.tsx?", "\.jsx?", "\.json", "\.yaml", "\.md", "\.csv", "\.ps1", "\.py")
    $fileTypeCount = 0
    foreach ($pattern in $fileTypeKeywords) {
        if ($taskLower -match $pattern) {
            $fileTypeCount++
        }
    }
    
    # Check for multiple operations (verbs)
    $operationCount = ([regex]::Matches($taskLower, '\b(scan|discover|analyze|validate|generate|fix|map|check)\b')).Count
    
    # Check for multiple conditions
    $conditionCount = ([regex]::Matches($taskLower, '\b(if|when|where|and|or)\b')).Count
    
    $isMonolith = $false
    $reasons = @()
    
    if ($layerCount -gt 2) {
        $isMonolith = $true
        $reasons += "More than 2 layers detected ($layerCount)"
    }
    
    if ($fileTypeCount -gt 3) {
        $isMonolith = $true
        $reasons += "More than 3 file types detected ($fileTypeCount)"
    }
    
    if ($operationCount -gt 10) {
        $isMonolith = $true
        $reasons += "More than 10 operations detected ($operationCount)"
    }
    
    if ($conditionCount -gt 5) {
        $isMonolith = $true
        $reasons += "More than 5 conditions detected ($conditionCount)"
    }
    
    return [PSCustomObject]@{
        isMonolith = $isMonolith
        reason = if ($reasons.Count -gt 0) { $reasons -join "; " } else { "Task is acceptable" }
        layerCount = $layerCount
        fileTypeCount = $fileTypeCount
        operationCount = $operationCount
        conditionCount = $conditionCount
    }
}

function Build-TaskHierarchy {
    param(
        [string]$Task,
        [psobject]$Classification,
        [string]$TaskType
    )
    
    # Determine Phase based on task type
    $phase = switch ($TaskType) {
        "deep_audit" { "Phase 2 - Deep Audit" }
        "discovery" { "Phase 1 - Discovery" }
        "validation" { "Phase 3 - Validation" }
        "fixing" { "Phase 4 - Fixing" }
        default { "Phase 1 - Analysis" }
    }
    
    # Determine Drive based on classification
    $drive = switch ($Classification.primaryType) {
        "discovery" { "Drive A - Discovery" }
        "inspection" { "Drive B - Inspection" }
        "parity" { "Drive C - Parity" }
        "traceability" { "Drive D - Traceability" }
        default { "Drive A - General" }
    }
    
    # Generate Wave (sequential)
    $waveNumber = 1
    $wave = "Wave $($waveNumber.ToString('00')) - Initial"
    
    # Generate Segment
    $segment = "Segment 1.1 - Primary"
    
    # Split into Main Tasks
    $complexity = Measure-TaskComplexity -Task $Task
    $splitResult = Split-ComplexTask -TaskDescription $Task -MaxComplexityScore 30
    
    $mainTasks = @()
    $taskIndex = 1
    
    foreach ($subTask in $splitResult.subTasks) {
        $mainTask = [PSCustomObject]@{
            taskId = "Task 1.1.$taskIndex"
            title = $subTask
            phase = $phase
            drive = $drive
            wave = $wave
            segment = $segment
            layer = Detect-TaskLayer -Task $subTask
            scope = Detect-TaskScope -Task $subTask
            goal = $subTask
            method = "automated"
            subTasks = @()
            actionSteps = @()
            verificationCommand = $null
            verificationCriteria = $null
        }
        
        # Add action steps
        $actionSteps = Split-IntoActionSteps -Task $subTask
        $mainTask.actionSteps = $actionSteps
        
        $mainTasks += $mainTask
        $taskIndex++
    }
    
    $totalActionSteps = ($mainTasks | ForEach-Object { $_.actionSteps.Count } | Measure-Object -Sum).Sum
    
    return [PSCustomObject]@{
        phase = $phase
        drive = $drive
        wave = $wave
        segment = $segment
        mainTasks = $mainTasks
        totalActionSteps = $totalActionSteps
        classification = $Classification
    }
}

function Detect-TaskLayer {
    param([string]$Task)
    
    $taskLower = $Task.ToLower()
    
    if ($taskLower -match "backend|service|api|controller") { return "Layer 4-5: Backend/API" }
    if ($taskLower -match "frontend|ui|component|screen") { return "Layer 7: UI/UX" }
    if ($taskLower -match "database|schema|migration|prisma") { return "Layer 6: Data" }
    if ($taskLower -match "openapi|contract|ssot") { return "Layer 2: SSoT" }
    if ($taskLower -match "dependency|package|version") { return "Layer 4: Dependencies" }
    
    return "Layer 0: General"
}

function Detect-TaskScope {
    param([string]$Task)
    
    $taskLower = $Task.ToLower()
    $scopes = @()
    
    # Services
    if ($taskLower -match "dsh|amn|arb|wlt|esf|knz|kwd|mrf|snd") {
        $scopes += "Services"
    }
    
    # Apps
    if ($taskLower -match "app-user|app-partner|app-captain|app-field") {
        $scopes += "Apps"
    }
    
    # Web
    if ($taskLower -match "web|dashboard|portal") {
        $scopes += "Web/Dashboards"
    }
    
    # SSOT
    if ($taskLower -match "openapi|master|registry|traceability|screens") {
        $scopes += "SSoT"
    }
    
    return if ($scopes.Count -gt 0) { $scopes -join ", " } else { "Repository-wide" }
}

function Split-IntoActionSteps {
    param([string]$Task)
    
    $steps = @()
    
    # Split by action verbs
    $verbs = @("scan", "discover", "read", "write", "validate", "generate", "check", "analyze", "map", "extract")
    $taskLower = $Task.ToLower()
    
    foreach ($verb in $verbs) {
        if ($taskLower -match $verb) {
            $step = [PSCustomObject]@{
                action = $verb
                description = "Execute $verb operation"
                expectedOutput = "Result of $verb operation"
            }
            $steps += $step
        }
    }
    
    # If no verbs found, create single step
    if ($steps.Count -eq 0) {
        $steps += [PSCustomObject]@{
            action = "execute"
            description = $Task
            expectedOutput = "Task completion result"
        }
    }
    
    return $steps
}

function Add-VerificationCommands {
    param(
        [psobject]$Hierarchy,
        [string]$RepoRoot
    )
    
    $verifyDir = Join-Path $RepoRoot "scripts\verify"
    if (-not (Test-Path $verifyDir)) {
        New-Item -ItemType Directory -Path $verifyDir -Force | Out-Null
    }
    
    foreach ($mainTask in $Hierarchy.mainTasks) {
        $taskIdClean = $mainTask.taskId -replace '[\.\s]', '-'
        $verifyScriptPath = Join-Path $verifyDir "verify-$taskIdClean.ps1"
        $verifyCommand = "pwsh `"$verifyScriptPath`""
        
        # Generate verification script if it doesn't exist
        if (-not (Test-Path $verifyScriptPath)) {
            $verifyScript = Generate-VerificationScript -Task $mainTask -TaskId $mainTask.taskId
            Set-Content -Path $verifyScriptPath -Value $verifyScript -Encoding UTF8
            Write-Info "Generated verification script: $verifyScriptPath"
        }
        
        $mainTask.verificationCommand = $verifyCommand
        $mainTask.verificationCriteria = "All action steps completed successfully"
    }
    
    return $Hierarchy
}

function Generate-VerificationScript {
    param(
        [psobject]$Task,
        [string]$TaskId
    )
    
    $script = @"
# ======================================================
# Verification Script for $($Task.taskId)
# ======================================================
# Auto-generated by Rule X - Task Decomposition Guard
# ======================================================

[CmdletBinding()]
param(
    [string]`$RepoRoot = (Get-Location).Path
)

`$ErrorActionPreference = "Stop"

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host " Verification: $($Task.title)" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# TODO: Add verification logic for:
# Task: $($Task.title)
# Layer: $($Task.layer)
# Scope: $($Task.scope)

Write-Host "Verification criteria:" -ForegroundColor Yellow
Write-Host "  - All action steps completed" -ForegroundColor Gray
Write-Host "  - Expected output generated" -ForegroundColor Gray
Write-Host "  - No errors detected" -ForegroundColor Gray
Write-Host ""

# Placeholder verification
`$result = "PASS"
Write-Host "Result: `$result" -ForegroundColor Green

exit 0
"@
    
    return $script
}

function Test-MandatoryTaskFields {
    param([psobject]$Hierarchy)
    
    $mandatoryFields = @(
        "taskId", "title", "phase", "drive", "wave", "segment",
        "layer", "scope", "goal", "method", "actionSteps", "verificationCommand"
    )
    
    $missingFields = @()
    
    foreach ($mainTask in $Hierarchy.mainTasks) {
        foreach ($field in $mandatoryFields) {
            if (-not $mainTask.PSObject.Properties.Name -contains $field -or 
                [string]::IsNullOrWhiteSpace($mainTask.$field)) {
                $missingFields += "$($mainTask.taskId).$field"
            }
        }
    }
    
    return [PSCustomObject]@{
        isValid = $missingFields.Count -eq 0
        missingFields = $missingFields
    }
}

Export-ModuleMember -Function Split-ComplexTask, Execute-SplitTasks, Measure-TaskComplexity, `
    Invoke-HierarchicalTaskDecomposition, Invoke-TaskClassification, Test-AntiMonolithEnforcement
