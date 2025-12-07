# ======================================================
# Task Organizer - Always-On vs Per-Task Components
# ======================================================
# Orchestrator Charter v1.0 - Task Type-based Layer Activation
# ======================================================
# Determines which layers and components should run for each task type
# ======================================================

function Get-TaskOrganizerConfig {
    param(
        [Parameter(Mandatory = $true)]
        [string]$TaskType
    )
    
    # Define what runs ALWAYS (for every task)
    $alwaysOn = @{
        layers = @(
            "HIIL + Paraphrase + NTS",
            "Task Typing",
            "SSoT Validation (basic)",
            "Tree / Path Index Guards (read/verify)",
            "Self-Healing Pre-Check",
            "Audit Trail / Logging"
        )
        components = @(
            "hiil.ps1",
            "logging.ps1",
            "self-healing.ps1",
            "orchestrator-path-validator.ps1",
            "audit-trail.ps1"
        )
    }
    
    # Define what runs PER-TASK (based on task type)
    $perTask = @{
        repo_cleaning = @{
            layers = @(
                "Full-Root Deep Analysis",
                "Duplicate File Detection",
                "Legacy vs Live Scanning",
                "Path Index Update"
            )
            components = @(
                "full-root-analysis.ps1",
                "name-index-manager.ps1",
                "path-index-manager.ps1"
            )
            tools = @()
        }
        terminal_fix = @{
            layers = @(
                "Terminal / ExecutionPolicy Checks",
                "Script Discovery",
                "Path Convention Validation"
            )
            components = @(
                "terminal-guard.ps1",
                "script-discovery.ps1"
            )
            tools = @()
        }
        dashboard_ia = @{
            layers = @(
                "UI/UX Analysis",
                "IA / C4 / SCREENS_CATALOG Analysis",
                "UI Consistency Checking"
            )
            components = @(
                "ui-consistency-checker.ps1"
            )
            tools = @()
        }
        api_contract_review = @{
            layers = @(
                "OpenAPI Linting",
                "API Validation",
                "SSoT Integrity Checks"
            )
            components = @(
                "openapi-linter.ps1",
                "api-validator.ps1",
                "ssot-validator.ps1"
            )
            tools = @("spectral", "swagger-parser")
        }
        db_migrations = @{
            layers = @(
                "Prisma Schema Analysis",
                "Migration Script Validation",
                "Database Dependency Checks"
            )
            components = @(
                "dependency-scanner.ps1"
            )
            tools = @("prisma", "migration-checker")
        }
        tests_and_quality = @{
            layers = @(
                "Test Coverage Analysis",
                "Linting",
                "Quality Metrics"
            )
            components = @(
                "code-analyzer.ps1"
            )
            tools = @("pnpm test", "pnpm lint")
        }
        fin_guard_check = @{
            layers = @(
                "Finance Guard Validation",
                "Wallet/Ledger Integrity",
                "Dual-Sign Checks"
            )
            components = @(
                "governance.ps1"
            )
            tools = @()
        }
        orchestrator_maintenance = @{
            layers = @(
                "Orchestrator Path Validation",
                "Immutable Guard Check",
                "Restore Point Creation"
            )
            components = @(
                "immutable-lock.ps1",
                "restore-points.ps1",
                "orchestrator-path-validator.ps1"
            )
            tools = @()
        }
        general_analysis = @{
            layers = @(
                "Full-Root Analysis",
                "Reverse-Logical-Technical Analysis",
                "Dependency Scanning"
            )
            components = @(
                "full-root-analysis.ps1",
                "reverse-logical-technical.ps1",
                "dependency-scanner.ps1"
            )
            tools = @()
        }
    }
    
    $config = [PSCustomObject]@{
        alwaysOn = $alwaysOn
        perTask = if ($perTask.ContainsKey($TaskType)) { $perTask[$TaskType] } else { $perTask.general_analysis }
        taskType = $TaskType
    }
    
    return $config
}

function Invoke-TaskOrganizer {
    param(
        [Parameter(Mandatory = $true)]
        [string]$TaskType,
        
        [Parameter(Mandatory = $true)]
        [string]$Mode
    )
    
    Write-Info "=== Task Organizer ==="
    Write-Info "Task Type: $TaskType"
    Write-Info "Mode: $Mode"
    
    $config = Get-TaskOrganizerConfig -TaskType $TaskType
    
    Write-Info "Always-On Layers: $($config.alwaysOn.layers.Count)"
    Write-Info "Per-Task Layers: $($config.perTask.layers.Count)"
    
    return $config
}
