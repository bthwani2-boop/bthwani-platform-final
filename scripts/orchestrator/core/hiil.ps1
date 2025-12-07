# ======================================================
# HIIL - Human Input Interpretation Layer
# ======================================================
# Orchestrator Charter v1.0 - HIIL with Paraphrase + NTS + Task Typing
# ======================================================
# Converts human input (Arabic/English) to Normalized Task Statement (NTS)
# and classifies task types for optimal orchestrator layer activation
# ======================================================

function Invoke-HIIL {
    param(
        [Parameter(Mandatory = $true)]
        [string]$RawInput,
        
        [Parameter(Mandatory = $true)]
        [string]$RepoRoot,
        
        [Parameter(Mandatory = $false)]
        [string]$CurrentBranch = $null,
        
        [Parameter(Mandatory = $false)]
        [string]$Mode = "analyze"
    )
    
    Write-Info "=== HIIL: Human Input Interpretation Layer ==="
    Write-Info "Raw Input: $RawInput"
    
    # Step 1: Paraphrase & Normalization
    $paraphrased = Invoke-ParaphraseInput -RawInput $RawInput -RepoRoot $RepoRoot -CurrentBranch $CurrentBranch -Mode $Mode
    
    # Step 2: Generate NTS (Normalized Task Statement)
    $nts = ConvertTo-NTS -ParaphrasedInput $paraphrased -RepoRoot $RepoRoot -Mode $Mode
    
    # Step 3: Task Typing
    $taskType = Classify-TaskType -NTS $nts -RawInput $RawInput
    
    # Step 4: Build normalized task data structure
    $normalizedTask = [PSCustomObject]@{
        rawInput = $RawInput
        paraphrased = $paraphrased
        nts = $nts
        taskType = $taskType
        initialScope = Extract-InitialScope -NTS $nts -TaskType $taskType
        hints = Extract-Hints -RawInput $RawInput -NTS $nts
        context = [PSCustomObject]@{
            repoRoot = $RepoRoot
            currentBranch = $CurrentBranch
            mode = $Mode
            timestamp = (Get-Date).ToString("o")
        }
    }
    
    Write-Info "NTS Generated: $($normalizedTask.nts)"
    Write-Info "Task Type: $($normalizedTask.taskType)"
    
    return $normalizedTask
}

function Invoke-ParaphraseInput {
    param(
        [Parameter(Mandatory = $true)]
        [string]$RawInput,
        
        [Parameter(Mandatory = $true)]
        [string]$RepoRoot,
        
        [Parameter(Mandatory = $false)]
        [string]$CurrentBranch,
        
        [Parameter(Mandatory = $false)]
        [string]$Mode
    )
    
    # Normalize input (trim, lowercase keywords)
    $normalized = $RawInput.Trim()
    
    # Context-aware paraphrasing rules
    $paraphrased = $normalized
    
    # Detect orchestrator protection hints
    if ($normalized -match "(?:لا|don't|do not|avoid|skip|exclude).*(?:orchestrator|orchestra|orc)") {
        $paraphrased = $paraphrased + " [PROTECTED: orchestrator files must not be modified]"
    }
    
    # Detect branch-specific hints
    if ($normalized -match "(?:الفرع|branch|current|الحالي)") {
        $paraphrased = $paraphrased + " [SCOPE: current git branch only]"
    }
    
    # Ensure Mode context is clear
    if ($Mode -eq "analyze") {
        if ($paraphrased -notmatch "analyze|analysis|فحص|تحليل") {
            $paraphrased = $paraphrased + " [MODE: analyze only, no apply yet]"
        }
    }
    
    return $paraphrased
}

function ConvertTo-NTS {
    param(
        [Parameter(Mandatory = $true)]
        [string]$ParaphrasedInput,
        
        [Parameter(Mandatory = $true)]
        [string]$RepoRoot,
        
        [Parameter(Mandatory = $false)]
        [string]$Mode = "analyze"
    )
    
    # Build NTS from paraphrased input
    $nts = ""
    
    # Extract core action
    if ($ParaphrasedInput -match "(?:cross-layer|cross.*layer|طبقات|ربط.*طبقات|openapi.*backend.*frontend)") {
        $nts = "Perform cross-layer deep analysis"
    } elseif ($ParaphrasedInput -match "(?:نظف|clean|organize|ترتيب)") {
        $nts = "Clean and normalize the repository structure"
    } elseif ($ParaphrasedInput -match "(?:صلح|fix|repair|إصلاح)") {
        $nts = "Fix identified issues in the repository"
    } elseif ($ParaphrasedInput -match "(?:تحقق|validate|verify|check)") {
        $nts = "Validate repository structure and conventions"
    } elseif ($ParaphrasedInput -match "(?:حلل|analyze|analysis|فحص)") {
        $nts = "Analyze repository structure and dependencies"
    } else {
        $nts = "Execute task: $ParaphrasedInput"
    }
    
    # Add scope constraints
    if ($ParaphrasedInput -match "PROTECTED.*orchestrator") {
        $nts = $nts + " without modifying any orchestrator scripts or orchestrator-related folders"
    }
    
    if ($ParaphrasedInput -match "SCOPE.*current.*branch") {
        $nts = $nts + " for the current Git branch only"
    }
    
    # Add mode constraint
    if ($Mode -eq "analyze") {
        $nts = $nts + " and generate an ANALYZE plan first (no direct APPLY yet)"
    }
    
    return $nts
}

function Classify-TaskType {
    param(
        [Parameter(Mandatory = $true)]
        [string]$NTS,
        
        [Parameter(Mandatory = $true)]
        [string]$RawInput
    )
    
    $combined = ($NTS + " " + $RawInput).ToLowerInvariant()
    
    # Task type classification patterns
    if ($combined -match "(?:cross-layer|cross.*layer|openapi.*backend.*frontend|ربط.*طبقات|طبقات.*عميق)") {
        return "cross_layer_analysis"
    } elseif ($combined -match "(?:repo.*clean|organize.*repo|clean.*structure|نظف.*مشروع)") {
        return "repo_cleaning"
    }
    elseif ($combined -match "(?:terminal|execution|policy|command|تيرمنال|أوامر)") {
        return "terminal_fix"
    }
    elseif ($combined -match "(?:dashboard|ui|ux|interface|واجهة|لوحة)") {
        return "dashboard_ia"
    }
    elseif ($combined -match "(?:api|openapi|contract|endpoint|واجهة.*برمجية)") {
        return "api_contract_review"
    }
    elseif ($combined -match "(?:migration|database|db|prisma|schema|هجرة|قاعدة.*بيانات)") {
        return "db_migrations"
    }
    elseif ($combined -match "(?:test|quality|lint|coverage|اختبار|جودة)") {
        return "tests_and_quality"
    }
    elseif ($combined -match "(?:finance|wallet|ledger|guard|مالي|محفظة)") {
        return "fin_guard_check"
    }
    elseif ($combined -match "(?:orchestrator|orchestra|orc|maintenance|أوركسترا)") {
        return "orchestrator_maintenance"
    }
    else {
        return "general_analysis"
    }
}

function Extract-InitialScope {
    param(
        [Parameter(Mandatory = $true)]
        [string]$NTS,
        
        [Parameter(Mandatory = $true)]
        [string]$TaskType
    )
    
    $scope = @{
        paths = @()
        services = @()
        modules = @()
    }
    
    # Extract path hints from NTS
    if ($NTS -match "apps/(\w+)") {
        $scope.paths += "apps/$($matches[1])"
    }
    if ($NTS -match "services/(\w+)") {
        $scope.services += $matches[1]
    }
    
    # Task-type specific default scopes
    switch ($TaskType) {
        "dashboard_ia" {
            $scope.paths += "apps/*dashboard*", "apps/*web*"
        }
        "api_contract_review" {
            $scope.paths += "oas/", "services/*/src/**/*.controller.ts"
        }
        "db_migrations" {
            $scope.paths += "services/*/prisma/", "**/migrations/"
        }
        "tests_and_quality" {
            $scope.paths += "**/*.spec.ts", "**/*.test.ts"
        }
    }
    
    return $scope
}

function Extract-Hints {
    param(
        [Parameter(Mandatory = $true)]
        [string]$RawInput,
        
        [Parameter(Mandatory = $true)]
        [string]$NTS
    )
    
    $hints = @{
        risks = @()
        constraints = @()
        exclusions = @()
    }
    
    # Extract risk hints
    if ($RawInput -match "(?:خطير|dangerous|risky|حذر)") {
        $hints.risks += "High risk operation detected in input"
    }
    
    # Extract constraint hints
    if ($RawInput -match "PROTECTED.*orchestrator") {
        $hints.constraints += "Do not touch orchestrator/*"
        $hints.exclusions += "scripts/orchestrator/**"
    }
    
    if ($RawInput -match "SCOPE.*current.*branch") {
        $hints.constraints += "Work on current branch only"
    }
    
    return $hints
}
