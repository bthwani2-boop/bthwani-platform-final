# ======================================================
# Task Splitter - تقسيم المهام المعقدة إلى مهام بسيطة
# ======================================================
# 
# هذا السكريبت يقسم أي مهمة معقدة إلى عدة مهام بسيطة ودقيقة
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

Export-ModuleMember -Function Split-ComplexTask, Execute-SplitTasks, Measure-TaskComplexity
