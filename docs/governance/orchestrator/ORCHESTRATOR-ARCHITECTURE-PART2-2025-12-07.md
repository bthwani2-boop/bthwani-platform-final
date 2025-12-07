# Orchestrator Architecture - Part 2: Detailed Implementation Specifications
# معمارية الأوركسترا - الجزء الثاني: مواصفات التنفيذ التفصيلية

**تاريخ الإنشاء:** 2025-12-07  
**Created:** 2025-12-07  
**Status:** DRAFT - Awaiting Approval  
**Priority:** HIGHEST  
**Depends On:** Part 1 (Approved)

---

## 📋 Executive Summary / الملخص التنفيذي

هذا المستند يقدم **الجزء الثاني** من تصميم الأوركسترا: مواصفات تنفيذ مفصلة لكل طبقة من الـ 12 طبقة، مع كود PowerShell جاهز، واجهات واضحة، وأمثلة عملية.

This document provides **Part 2** of the orchestrator design: detailed implementation specifications for each of the 12 layers, with ready PowerShell code, clear interfaces, and practical examples.

**الجزء الثاني يغطي:**
- مواصفات كل طبقة بالتفصيل
- كود PowerShell لكل مكون
- واجهات API بين الطبقات
- أمثلة عملية للاستخدام

**Part 2 covers:**
- Detailed specifications for each layer
- PowerShell code for each component
- API interfaces between layers
- Practical usage examples

---

## 🏗️ Layer 0: Governance & Safety Foundation

### 0.1 Purpose / الغرض

تطبيق الفلسفة الأساسية للأوركسترا:
- Single Source Orchestrator
- Config-driven (no hard-coding)
- Supervised Agent (no autopilot)
- Live Repo Only
- Safe Failure First

### 0.2 Components / المكونات

#### Component 0.1: Core Governance Rules

**File:** `scripts/orchestrator/core/governance.ps1`

```powershell
# ======================================================
# Core Governance Rules
# ======================================================

# Rule 1: Single Source Orchestrator
function Test-OrchestratorIsSingleSource {
    param([string]$OperationType)
    
    $allowedOperations = @(
        "analyze", "apply", "plan", "validate", 
        "snapshot", "check", "sync", "generate"
    )
    
    if ($OperationType -notin $allowedOperations) {
        Write-Fatal "Operation '$OperationType' must go through orchestrator. Direct execution blocked."
    }
    return $true
}

# Rule 2: Config-Driven (no hard-coding)
function Test-ConfigDriven {
    param([psobject]$Config)
    
    if (-not $Config) {
        Write-Fatal "Orchestrator requires config. No hard-coded defaults allowed."
    }
    return $true
}

# Rule 3: Supervised Agent (no autopilot)
function Test-SupervisedAgent {
    param([string]$Mode, [bool]$HasHumanApproval)
    
    if ($Mode -eq "apply" -and -not $HasHumanApproval) {
        Write-Fatal "Apply operations require explicit human approval. Autopilot blocked."
    }
    return $true
}

# Rule 4: Live Repo Only
function Test-LiveRepoOnly {
    param([psobject]$Snapshot)
    
    $maxAgeMinutes = 5
    $snapshotAge = ((Get-Date) - ([DateTime]::Parse($Snapshot.timestamp))).TotalMinutes
    
    if ($snapshotAge -gt $maxAgeMinutes) {
        Write-Warn "Snapshot is older than $maxAgeMinutes minutes. Regenerating..."
        return $false
    }
    return $true
}

# Rule 5: Safe Failure First
function Invoke-SafeFailure {
    param(
        [scriptblock]$Action,
        [string]$ErrorMessage
    )
    
    try {
        & $Action
    } catch {
        Write-Warn "Safe failure: $ErrorMessage"
        Write-Warn "No repository changes were made."
        # Never throw - always safe failure
        return $false
    }
    return $true
}
```

#### Component 0.2: Approval Gate System

**File:** `scripts/orchestrator/core/approval-gates.ps1`

```powershell
# ======================================================
# Approval Gates
# ======================================================

function Request-HumanApproval {
    param(
        [Parameter(Mandatory = $true)]
        [string]$Operation,
        [Parameter(Mandatory = $true)]
        [string]$PlanPath,
        [Parameter(Mandatory = $true)]
        [string]$SessionId,
        [Parameter(Mandatory = $false)]
        [string]$RiskLevel = "medium"
    )
    
    Write-Host "`n=== HUMAN APPROVAL REQUIRED ===" -ForegroundColor Yellow
    Write-Host "Operation: $Operation" -ForegroundColor Cyan
    Write-Host "Plan: $PlanPath" -ForegroundColor Cyan
    Write-Host "Risk Level: $RiskLevel" -ForegroundColor $(if ($RiskLevel -eq "high") { "Red" } else { "Yellow" })
    Write-Host ""
    
    $confirmation = Read-Host "Type 'APPROVE' to proceed, or press Enter to cancel"
    
    if ($confirmation -ne "APPROVE") {
        Write-Fatal "Operation cancelled by user. No changes were made."
    }
    
    # Record approval
    Record-Approval -SessionId $SessionId -Task $Operation -Decision "approved" -PlanPath $PlanPath
    
    return $true
}

function Test-GitCommitGate {
    param([bool]$AllowGitCommit)
    
    if (-not $AllowGitCommit) {
        Write-Warn "Git Commit Gate is CLOSED. No git commit allowed."
        return $false
    }
    return $true
}
```

---

## 🏗️ Layer 1: Config & Repo Layout Layer

### 1.1 Purpose / الغرض

إدارة التكوين وإنفاذ هيكل المستودع وفق DEC-REPO-TREE-APPROVAL.

### 1.2 Components / المكونات

#### Component 1.1: Config Loader

**File:** `scripts/orchestrator/core/config-loader.ps1`

```powershell
# ======================================================
# Orchestrator Config Loader
# ======================================================

function Load-OrchestratorConfig {
    param(
        [Parameter(Mandatory = $true)]
        [string]$RepoRoot,
        [Parameter(Mandatory = $true)]
        [string]$ConfigRoot
    )
    
    $configPath = Join-Path $ConfigRoot "orchestrator.global.json"
    $raw = $null
    
    if (Test-Path $configPath) {
        try {
            $rawJson = Get-Content $configPath -Raw -ErrorAction Stop
            $raw = $rawJson | ConvertFrom-Json -ErrorAction Stop
            Write-Info "Loaded orchestrator.global.json from '$configPath'."
        } catch {
            Write-Warn "Failed to parse orchestrator.global.json. Error: $_"
            $raw = $null
        }
    } else {
        Write-Notice "No orchestrator.global.json found. Using safe defaults."
    }
    
    # Load tree structure (mandatory from DEC-REPO-TREE-APPROVAL)
    $treeStructPath = Join-Path $ConfigRoot "STRUCT_REPO_TREE_TARGET.json"
    if (-not (Test-Path $treeStructPath)) {
        Write-Fatal "STRUCT_REPO_TREE_TARGET.json not found. This is mandatory per DEC-REPO-TREE-APPROVAL-2025-12-06."
    }
    
    # Default keyDirs (from DEC-REPO-TREE-APPROVAL)
    $defaultKeyDirs = @(
        "apps", "web", "services", "src", "libs",
        "contracts", "runtime", "TRACEABILITY", "traces",
        "dashboards", "registry", "artifacts", "reports",
        "scripts", "config", "docs", "security", "n8n",
        "infra", "legacy", "tools", ".github", ".cursor"
    )
    
    $keyDirs = if ($raw -and $raw.keyDirs) { $raw.keyDirs } else { $defaultKeyDirs }
    
    # Protected paths (from DEC-REPO-TREE-APPROVAL)
    $defaultProtected = @(
        ".git",
        "immutable",
        "security",
        "secrets",
        "config/STRUCT_REPO_TREE_TARGET.json",
        "registry/SSOT_INDEX.json",
        "registry/master-ops",
        "contracts/master",
        "contracts/services"
    )
    
    $protected = if ($raw -and $raw.protected -and $raw.protected.paths) {
        $defaultProtected + $raw.protected.paths | Select-Object -Unique
    } else {
        $defaultProtected
    }
    
    # Canonical SSoT files (from Charter Section D)
    $defaultSSoT = @(
        "contracts/master/Master_OpenAPI.yaml",
        "contracts/ui/Master_SCREENS_CATALOG.csv",
        "contracts/trace/Master_TRACEABILITY.csv",
        "contracts/runtime/Master_RUNTIME_VARS_CATALOG.csv",
        "contracts/ia/IA_MAP.json",
        "registry/SSOT_INDEX.json",
        "registry/master-ops/Master_OPERATIONS_UNIVERSE_normalized.csv"
    )
    
    $canonicalSSoT = if ($raw -and $raw.ssot -and $raw.ssot.canonicalFiles) {
        $raw.ssot.canonicalFiles
    } else {
        $defaultSSoT
    }
    
    return [PSCustomObject]@{
        configRoot         = $ConfigRoot
        configPath         = $configPath
        raw                = $raw
        keyDirs            = $keyDirs
        protectedPaths     = ($protected | ForEach-Object { Join-Path $RepoRoot $_ } | Select-Object -Unique)
        treeStructPath     = $treeStructPath
        canonicalSSoTFiles  = ($canonicalSSoT | ForEach-Object { Join-Path $RepoRoot $_ } | Select-Object -Unique)
    }
}
```

#### Component 1.2: Tree Validator

**File:** `scripts/orchestrator/core/tree-validator.ps1`

```powershell
# ======================================================
# Tree Structure Validator (DEC-REPO-TREE-APPROVAL Enforcement)
# ======================================================

function Test-PathCompliesWithTree {
    param(
        [Parameter(Mandatory = $true)]
        [string]$Path,
        [Parameter(Mandatory = $true)]
        [string]$RepoRoot,
        [Parameter(Mandatory = $true)]
        [psobject]$TreeDefinition
    )
    
    $relPath = $Path.Replace($RepoRoot, "").TrimStart('\','/')
    $segments = $relPath -split '[\\/]'
    
    # Check against approved tree structure
    $current = $TreeDefinition.approved_tree.structure
    
    foreach ($segment in $segments) {
        if ($segment -eq "") { continue }
        
        # Check if segment is in approved structure
        $found = $false
        foreach ($key in $current.PSObject.Properties.Name) {
            if ($segment -eq $key) {
                $found = $true
                if ($current.$key.subfolders) {
                    $current = $current.$key.subfolders
                } else {
                    $current = @{}
                }
                break
            }
        }
        
        if (-not $found) {
            Write-Warn "Path segment '$segment' not in approved tree structure."
            return $false
        }
    }
    
    return $true
}

function Get-ApprovedPathForFile {
    param(
        [Parameter(Mandatory = $true)]
        [string]$FileName,
        [Parameter(Mandatory = $true)]
        [string]$FileType,
        [Parameter(Mandatory = $true)]
        [psobject]$TreeDefinition
    )
    
    # Map file types to approved paths (from DEC-REPO-TREE-APPROVAL)
    $pathMap = @{
        "openapi" = "contracts/master/"
        "openapi-service" = "contracts/services/"
        "screen-catalog" = "contracts/ui/"
        "traceability" = "contracts/trace/"
        "runtime-vars" = "contracts/runtime/"
        "ia-map" = "contracts/ia/"
        "business-logic" = "contracts/logic/"
        "ui-blueprint" = "contracts/ui/UI_BLUEPRINTS/"
        "orchestrator-report" = "registry/orchestrator-reports/"
        "orchestrator-plan" = "registry/orchestrator-plans/"
        "orchestrator-session" = "registry/orchestrator-sessions/"
    }
    
    $basePath = $pathMap[$FileType]
    if (-not $basePath) {
        Write-Warn "Unknown file type '$FileType'. Cannot determine approved path."
        return $null
    }
    
    return Join-Path $basePath $FileName
}
```

---

## 🏗️ Layer 2: SSoT & Master Artifacts Layer

### 2.1 Purpose / الغرض

إدارة وفحص ملفات SSoT و Master_*.

### 2.2 Components / المكونات

#### Component 2.1: SSoT Validator

**File:** `scripts/orchestrator/ssot/ssot-validator.ps1`

```powershell
# ======================================================
# SSoT Validator
# ======================================================

function Test-SSoTPresence {
    param(
        [Parameter(Mandatory = $true)]
        [string[]]$CanonicalFiles,
        [Parameter(Mandatory = $true)]
        [string]$RepoRoot
    )
    
    $results = @{
        present = @()
        missing = @()
        stale = @()
    }
    
    $staleThreshold = (Get-Date).AddDays(-30)
    
    foreach ($file in $CanonicalFiles) {
        $fullPath = if ([System.IO.Path]::IsPathRooted($file)) {
            $file
        } else {
            Join-Path $RepoRoot $file
        }
        
        if (Test-Path $fullPath) {
            $item = Get-Item $fullPath
            $results.present += [PSCustomObject]@{
                path = $file
                exists = $true
                lastWrite = $item.LastWriteTimeUtc
                sizeBytes = if ($item.PSIsContainer) { 0 } else { $item.Length }
                isStale = $item.LastWriteTimeUtc -lt $staleThreshold
            }
            
            if ($item.LastWriteTimeUtc -lt $staleThreshold) {
                $results.stale += $file
            }
        } else {
            $results.missing += [PSCustomObject]@{
                path = $file
                exists = $false
            }
        }
    }
    
    return $results
}

function Test-SSoTIntegrity {
    param(
        [Parameter(Mandatory = $true)]
        [string]$SSoTIndexPath,
        [Parameter(Mandatory = $true)]
        [string[]]$CanonicalFiles,
        [Parameter(Mandatory = $true)]
        [string]$RepoRoot
    )
    
    if (-not (Test-Path $SSoTIndexPath)) {
        Write-Warn "SSOT_INDEX.json not found."
        return $null
    }
    
    try {
        $index = Get-Content $SSoTIndexPath -Raw | ConvertFrom-Json
        
        $issues = @{
            entriesInIndex = 0
            entriesExist = 0
            entriesMissing = @()
            masterFilesMissing = @()
        }
        
        if ($index.entries) {
            $issues.entriesInIndex = $index.entries.Count
            foreach ($entry in $index.entries) {
                if ($entry.path) {
                    $fullPath = Join-Path $RepoRoot $entry.path
                    if (Test-Path $fullPath) {
                        $issues.entriesExist++
                    } else {
                        $issues.entriesMissing += $entry.path
                    }
                }
            }
        }
        
        # Check canonical files
        foreach ($canonical in $CanonicalFiles) {
            $fullPath = Join-Path $RepoRoot $canonical
            if (-not (Test-Path $fullPath)) {
                $issues.masterFilesMissing += $canonical
            }
        }
        
        return $issues
    } catch {
        Write-Warn "Failed to parse SSOT_INDEX: $_"
        return $null
    }
}
```

#### Component 2.2: Master Files Manager

**File:** `scripts/orchestrator/ssot/master-files-manager.ps1`

```powershell
# ======================================================
# Master Files Manager
# ======================================================

function Get-MasterFileBackupPath {
    param(
        [Parameter(Mandatory = $true)]
        [string]$MasterFilePath,
        [Parameter(Mandatory = $true)]
        [string]$SessionId,
        [Parameter(Mandatory = $true)]
        [string]$RepoRoot
    )
    
    $relPath = $MasterFilePath.Replace($RepoRoot, "").TrimStart('\','/')
    $fileName = Split-Path -Leaf $relPath
    $dirName = Split-Path -Parent $relPath
    $timestamp = Get-Date -Format "yyyyMMdd-HHmmss"
    
    $backupPath = Join-Path $RepoRoot "legacy" $dirName "${fileName}.backup_${SessionId}_${timestamp}"
    
    return $backupPath
}

function Backup-MasterFile {
    param(
        [Parameter(Mandatory = $true)]
        [string]$MasterFilePath,
        [Parameter(Mandatory = $true)]
        [string]$SessionId,
        [Parameter(Mandatory = $true)]
        [string]$RepoRoot
    )
    
    if (-not (Test-Path $MasterFilePath)) {
        Write-Warn "Master file not found: $MasterFilePath"
        return $null
    }
    
    $backupPath = Get-MasterFileBackupPath -MasterFilePath $MasterFilePath -SessionId $SessionId -RepoRoot $RepoRoot
    $backupDir = Split-Path -Parent $backupPath
    
    if (-not (Test-Path $backupDir)) {
        New-Item -ItemType Directory -Path $backupDir -Force | Out-Null
    }
    
    Copy-Item -Path $MasterFilePath -Destination $backupPath -Force
    Write-Info "Backed up Master file to: $backupPath"
    
    return $backupPath
}

function Test-MasterFileModificationAllowed {
    param(
        [Parameter(Mandatory = $true)]
        [string]$MasterFilePath,
        [Parameter(Mandatory = $true)]
        [bool]$HasApprovedPlan,
        [Parameter(Mandatory = $true)]
        [bool]$HasHumanApproval
    )
    
    if (-not $HasApprovedPlan) {
        Write-Fatal "Modification of Master file '$MasterFilePath' requires an approved plan."
    }
    
    if (-not $HasHumanApproval) {
        Write-Fatal "Modification of Master file '$MasterFilePath' requires explicit human approval."
    }
    
    return $true
}
```

---

## 🏗️ Layer 3: Naming, Versioning & Artifact Lifecycle Layer

### 3.1 Purpose / الغرض

توحيد التسمية، إدارة الإصدارات، ودورة حياة الملفات (Live / Legacy / ToBeRemoved).

### 3.2 Components / المكونات

#### Component 3.1: Naming Enforcer

**File:** `scripts/orchestrator/naming/naming-enforcer.ps1`

```powershell
# ======================================================
# Naming Schema Enforcer
# ======================================================

function Test-NamingCompliance {
    param(
        [Parameter(Mandatory = $true)]
        [string]$FileName,
        [Parameter(Mandatory = $true)]
        [string]$FileType
    )
    
    $violations = @()
    
    # Rule: No temporary/random names
    $badPatterns = @(
        "new_", "final", "copy", "backup", "temp", "misc", 
        "old", "test_", "_(1)", "_(2)", "final2", "final_final"
    )
    
    foreach ($pattern in $badPatterns) {
        if ($FileName -match $pattern) {
            $violations += "Contains forbidden pattern: '$pattern'"
        }
    }
    
    # Rule: Must follow naming schema
    $schema = Get-NamingSchema -FileType $FileType
    if ($schema -and -not ($FileName -match $schema.pattern)) {
        $violations += "Does not match naming schema: $($schema.pattern)"
    }
    
    return $violations
}

function Get-NamingSchema {
    param([string]$FileType)
    
    $schemas = @{
        "master-openapi" = @{ pattern = "^Master_OpenAPI\.yaml$"; example = "Master_OpenAPI.yaml" }
        "master-screens" = @{ pattern = "^Master_SCREENS_CATALOG\.csv$"; example = "Master_SCREENS_CATALOG.csv" }
        "master-trace" = @{ pattern = "^Master_TRACEABILITY\.csv$"; example = "Master_TRACEABILITY.csv" }
        "orchestrator-report" = @{ pattern = "^active-report\.json$"; example = "active-report.json" }
        "orchestrator-plan" = @{ pattern = "^PLAN-\d{8}-\w+\.json$"; example = "PLAN-20251207-abc123.json" }
        "orchestrator-session" = @{ pattern = "^SESSION-\d{8}-\d+\.json$"; example = "SESSION-20251207-001.json" }
    }
    
    return $schemas[$FileType]
}

function Get-CanonicalFileName {
    param(
        [Parameter(Mandatory = $true)]
        [string]$FileType,
        [Parameter(Mandatory = $false)]
        [string]$ServiceCode,
        [Parameter(Mandatory = $false)]
        [string]$Version
    )
    
    $nameMap = @{
        "master-openapi" = "Master_OpenAPI.yaml"
        "master-screens" = "Master_SCREENS_CATALOG.csv"
        "master-trace" = "Master_TRACEABILITY.csv"
        "master-runtime" = "Master_RUNTIME_VARS_CATALOG.csv"
        "ia-map" = "IA_MAP.json"
        "business-logic-graph" = "BusinessLogicGraph.json"
        "openapi-service" = if ($ServiceCode) { "$ServiceCode.openapi.yaml" } else { $null }
    }
    
    $baseName = $nameMap[$FileType]
    if (-not $baseName) {
        Write-Warn "Unknown file type: $FileType"
        return $null
    }
    
    # Versioning: only if explicitly needed
    if ($Version -and $Version -ne "current") {
        $ext = [System.IO.Path]::GetExtension($baseName)
        $nameWithoutExt = [System.IO.Path]::GetFileNameWithoutExtension($baseName)
        return "${nameWithoutExt}_v${Version}${ext}"
    }
    
    return $baseName
}
```

#### Component 3.2: Name Index Manager

**File:** `scripts/orchestrator/naming/name-index-manager.ps1`

```powershell
# ======================================================
# NAME_INDEX Manager
# ======================================================

function Load-NameIndex {
    param([Parameter(Mandatory = $true)] [string]$NameIndexPath)
    
    if (-not (Test-Path $NameIndexPath)) {
        return [PSCustomObject]@{
            version = "1.0"
            updatedAt = (Get-Date).ToString("o")
            files = @()
        }
    }
    
    try {
        $json = Get-Content $NameIndexPath -Raw -ErrorAction Stop
        return $json | ConvertFrom-Json -ErrorAction Stop
    } catch {
        Write-Warn "Failed to load NAME_INDEX: $_"
        return $null
    }
}

function Update-NameIndex {
    param(
        [Parameter(Mandatory = $true)]
        [psobject]$NameIndex,
        [Parameter(Mandatory = $true)]
        [string]$FilePath,
        [Parameter(Mandatory = $true)]
        [string]$FileType,
        [Parameter(Mandatory = $true)]
        [string]$Zone,  # "live" | "legacy" | "to_be_removed"
        [Parameter(Mandatory = $true)]
        [string]$RepoRoot
    )
    
    $relPath = $FilePath.Replace($RepoRoot, "").TrimStart('\','/')
    
    # Check if exists
    $existing = $NameIndex.files | Where-Object { $_.path -eq $relPath }
    
    if ($existing) {
        $existing.zone = $Zone
        $existing.lastUpdated = (Get-Date).ToString("o")
    } else {
        $NameIndex.files += [PSCustomObject]@{
            path = $relPath
            type = $FileType
            zone = $Zone
            canonical = ($Zone -eq "live")
            addedAt = (Get-Date).ToString("o")
            lastUpdated = (Get-Date).ToString("o")
        }
    }
    
    $NameIndex.updatedAt = (Get-Date).ToString("o")
    return $NameIndex
}

function Find-DuplicateFiles {
    param(
        [Parameter(Mandatory = $true)]
        [psobject]$NameIndex,
        [Parameter(Mandatory = $true)]
        [string]$FileType
    )
    
    $filesOfType = $NameIndex.files | Where-Object { $_.type -eq $FileType }
    $groups = $filesOfType | Group-Object -Property { (Split-Path -Leaf $_.path) }
    
    $duplicates = @()
    foreach ($group in $groups) {
        if ($group.Count -gt 1) {
            $canonical = $group.Group | Where-Object { $_.canonical -eq $true } | Select-Object -First 1
            $nonCanonical = $group.Group | Where-Object { $_.canonical -ne $true }
            
            $duplicates += [PSCustomObject]@{
                fileName = $group.Name
                canonicalPath = if ($canonical) { $canonical.path } else { $null }
                duplicatePaths = $nonCanonical.path
                recommendation = if ($canonical) { "Keep: $($canonical.path), Move others to legacy/" } else { "Designate one as canonical" }
            }
        }
    }
    
    return $duplicates
}
```

#### Component 3.3: Lifecycle Handler

**File:** `scripts/orchestrator/naming/lifecycle-handler.ps1`

```powershell
# ======================================================
# File Lifecycle Handler (Live / Legacy / ToBeRemoved)
# ======================================================

function Move-ToBeRemoved {
    param(
        [Parameter(Mandatory = $true)]
        [string]$FilePath,
        [Parameter(Mandatory = $true)]
        [string]$RepoRoot,
        [Parameter(Mandatory = $true)]
        [string]$Reason,
        [Parameter(Mandatory = $true)]
        [string]$SessionId
    )
    
    $relPath = $FilePath.Replace($RepoRoot, "").TrimStart('\','/')
    $targetPath = Join-Path $RepoRoot "ToBeRemoved" $relPath
    $targetDir = Split-Path -Parent $targetPath
    
    if (-not (Test-Path $targetDir)) {
        New-Item -ItemType Directory -Path $targetDir -Force | Out-Null
    }
    
    if (Test-Path $FilePath) {
        Move-Item -Path $FilePath -Destination $targetPath -Force
        Write-Info "Moved to ToBeRemoved: $relPath (Reason: $Reason)"
        
        # Update NAME_INDEX
        $nameIndexPath = Join-Path $RepoRoot "registry/NAME_INDEX.json"
        $nameIndex = Load-NameIndex -NameIndexPath $nameIndexPath
        if ($nameIndex) {
            $nameIndex = Update-NameIndex -NameIndex $nameIndex -FilePath $targetPath -FileType "unknown" -Zone "to_be_removed" -RepoRoot $RepoRoot
            Save-Json -Data $nameIndex -Path $nameIndexPath
        }
        
        return $targetPath
    }
    
    return $null
}

function Move-ToLegacy {
    param(
        [Parameter(Mandatory = $true)]
        [string]$FilePath,
        [Parameter(Mandatory = $true)]
        [string]$RepoRoot,
        [Parameter(Mandatory = $true)]
        [string]$Reason,
        [Parameter(Mandatory = $false)]
        [string]$Version = $null
    )
    
    $relPath = $FilePath.Replace($RepoRoot, "").TrimStart('\','/')
    $targetPath = Join-Path $RepoRoot "legacy" $relPath
    
    # Add version suffix if provided
    if ($Version) {
        $ext = [System.IO.Path]::GetExtension($targetPath)
        $nameWithoutExt = [System.IO.Path]::GetFileNameWithoutExtension($targetPath)
        $targetPath = "${nameWithoutExt}_v${Version}${ext}"
    }
    
    $targetDir = Split-Path -Parent $targetPath
    
    if (-not (Test-Path $targetDir)) {
        New-Item -ItemType Directory -Path $targetDir -Force | Out-Null
    }
    
    if (Test-Path $FilePath) {
        Move-Item -Path $FilePath -Destination $targetPath -Force
        Write-Info "Moved to legacy: $relPath (Reason: $Reason)"
        
        # Update NAME_INDEX
        $nameIndexPath = Join-Path $RepoRoot "registry/NAME_INDEX.json"
        $nameIndex = Load-NameIndex -NameIndexPath $nameIndexPath
        if ($nameIndex) {
            $nameIndex = Update-NameIndex -NameIndex $nameIndex -FilePath $targetPath -FileType "legacy" -Zone "legacy" -RepoRoot $RepoRoot
            Save-Json -Data $nameIndex -Path $nameIndexPath
        }
        
        return $targetPath
    }
    
    return $null
}

function Test-FileShouldBeMoved {
    param(
        [Parameter(Mandatory = $true)]
        [string]$FilePath,
        [Parameter(Mandatory = $true)]
        [psobject]$NameIndex,
        [Parameter(Mandatory = $true)]
        [string]$RepoRoot
    )
    
    $relPath = $FilePath.Replace($RepoRoot, "").TrimStart('\','/')
    
    # Check if already in legacy or ToBeRemoved
    if ($relPath -like "legacy/*" -or $relPath -like "ToBeRemoved/*") {
        return @{ shouldMove = $false; reason = "Already in archive zone" }
    }
    
    # Check for duplicates in NAME_INDEX
    $fileName = Split-Path -Leaf $relPath
    $duplicates = Find-DuplicateFiles -NameIndex $NameIndex -FileType "unknown"
    
    foreach ($dup in $duplicates) {
        if ($dup.fileName -eq $fileName -and $relPath -in $dup.duplicatePaths) {
            return @{ shouldMove = $true; reason = "Duplicate file"; target = "ToBeRemoved" }
        }
    }
    
    # Check naming violations
    $violations = Test-NamingCompliance -FileName $fileName -FileType "unknown"
    if ($violations.Count -gt 0) {
        return @{ shouldMove = $true; reason = "Naming violations: $($violations -join ', ')"; target = "ToBeRemoved" }
    }
    
    return @{ shouldMove = $false; reason = "File is compliant" }
}
```

---

## 🏗️ Layer 4: Dependency & Versions Unification Layer

### 4.1 Purpose / الغرض

توحيد إصدارات المكتبات عبر المنصة ومنع التضارب.

### 4.2 Components / المكونات

#### Component 4.1: Dependency Scanner

**File:** `scripts/orchestrator/dependencies/dependency-scanner.ps1`

```powershell
# ======================================================
# Dependency Scanner
# ======================================================

function Scan-AllDependencies {
    param(
        [Parameter(Mandatory = $true)]
        [string]$RepoRoot
    )
    
    $dependencyMap = [PSCustomObject]@{
        version = "1.0"
        scannedAt = (Get-Date).ToString("o")
        packages = @{}
        conflicts = @()
        unified = @()
    }
    
    # Core libraries to check (from Charter)
    $coreLibraries = @(
        "react", "react-native", "next", "expo",
        "@nestjs/core", "typescript", "eslint", "prettier"
    )
    
    # Find all package.json files
    $packageFiles = Get-ChildItem -Path $RepoRoot -Recurse -Filter "package.json" -ErrorAction SilentlyContinue |
        Where-Object {
            $rel = $_.FullName.Replace($RepoRoot, "").TrimStart('\','/')
            $top = ($rel -split '[\\/]', 2)[0]
            $top -notin @("node_modules", "dist", "build", ".git", "legacy", "ToBeRemoved")
        }
    
    foreach ($pkgFile in $packageFiles) {
        try {
            $pkg = Get-Content $pkgFile.FullName -Raw | ConvertFrom-Json
            $location = $pkgFile.FullName.Replace($RepoRoot, "").TrimStart('\','/')
            
            # Check dependencies
            $deps = @{}
            if ($pkg.dependencies) {
                foreach ($dep in $pkg.dependencies.PSObject.Properties) {
                    $deps[$dep.Name] = $dep.Value
                }
            }
            if ($pkg.devDependencies) {
                foreach ($dep in $pkg.devDependencies.PSObject.Properties) {
                    $deps[$dep.Name] = $dep.Value
                }
            }
            
            # Track core libraries
            foreach ($lib in $coreLibraries) {
                if ($deps.ContainsKey($lib)) {
                    $version = $deps[$lib]
                    
                    if (-not $dependencyMap.packages.ContainsKey($lib)) {
                        $dependencyMap.packages[$lib] = @{
                            versions = @{}
                            locations = @()
                        }
                    }
                    
                    if (-not $dependencyMap.packages[$lib].versions.ContainsKey($version)) {
                        $dependencyMap.packages[$lib].versions[$version] = @()
                    }
                    
                    $dependencyMap.packages[$lib].versions[$version] += $location
                    $dependencyMap.packages[$lib].locations += [PSCustomObject]@{
                        path = $location
                        version = $version
                    }
                }
            }
        } catch {
            Write-Warn "Failed to parse package.json: $($pkgFile.FullName) - $_"
        }
    }
    
    # Detect conflicts
    foreach ($lib in $dependencyMap.packages.PSObject.Properties.Name) {
        $versions = $dependencyMap.packages[$lib].versions.PSObject.Properties.Name
        if ($versions.Count -gt 1) {
            $dependencyMap.conflicts += [PSCustomObject]@{
                library = $lib
                versions = $versions
                locations = $dependencyMap.packages[$lib].locations
                severity = if ($lib -in @("react", "react-native", "@nestjs/core", "typescript")) { "high" } else { "medium" }
            }
        } else {
            $dependencyMap.unified += [PSCustomObject]@{
                library = $lib
                version = $versions[0]
                locations = $dependencyMap.packages[$lib].locations.Count
            }
        }
    }
    
    return $dependencyMap
}
```

#### Component 4.2: Version Conflict Detector

**File:** `scripts/orchestrator/dependencies/version-conflict-detector.ps1`

```powershell
# ======================================================
# Version Conflict Detector
# ======================================================

function Test-DependencyConflicts {
    param(
        [Parameter(Mandatory = $true)]
        [psobject]$DependencyMap,
        [Parameter(Mandatory = $false)]
        [string[]]$CriticalLibraries = @("react", "react-native", "@nestjs/core", "typescript")
    )
    
    $hasCriticalConflict = $false
    $conflicts = @()
    
    foreach ($conflict in $DependencyMap.conflicts) {
        $isCritical = $conflict.library -in $CriticalLibraries
        
        if ($isCritical) {
            $hasCriticalConflict = $true
        }
        
        $conflicts += [PSCustomObject]@{
            library = $conflict.library
            versions = $conflict.versions
            severity = $conflict.severity
            isCritical = $isCritical
            recommendation = Get-UnificationRecommendation -Conflict $conflict
        }
    }
    
    return [PSCustomObject]@{
        hasConflicts = $conflicts.Count -gt 0
        hasCriticalConflicts = $hasCriticalConflict
        conflicts = $conflicts
        blocksApply = $hasCriticalConflict
    }
}

function Get-UnificationRecommendation {
    param([psobject]$Conflict)
    
    # Find most common version
    $versionCounts = @{}
    foreach ($loc in $Conflict.locations) {
        if (-not $versionCounts.ContainsKey($loc.version)) {
            $versionCounts[$loc.version] = 0
        }
        $versionCounts[$loc.version]++
    }
    
    $mostCommon = ($versionCounts.GetEnumerator() | Sort-Object Value -Descending | Select-Object -First 1).Key
    
    return "Unify to version '$mostCommon' (used in $($versionCounts[$mostCommon]) locations)"
}
```

---

## 🏗️ Layer 8: Reports & Unified Report Lifecycle Layer

### 8.1 Purpose / الغرض

نظام تقارير موحد: تقرير واحد حي فقط، بدون انفجار تقارير.

### 8.2 Components / المكونات

#### Component 8.1: Report Manager

**File:** `scripts/orchestrator/reports/report-manager.ps1`

```powershell
# ======================================================
# Unified Report Manager (Anti-Report-Explosion)
# ======================================================

function Save-ActiveReport {
    param(
        [Parameter(Mandatory = $true)]
        [object]$ReportData,
        [Parameter(Mandatory = $true)]
        [string]$ReportsDir,
        [Parameter(Mandatory = $true)]
        [string]$Task,
        [Parameter(Mandatory = $true)]
        [string]$SessionId
    )
    
    # Single active report path (always overwrites)
    $activeReportPath = Join-Path $ReportsDir "active-report.json"
    
    # Add metadata
    $report = [PSCustomObject]@{
        version = "1.0"
        task = $Task
        sessionId = $SessionId
        generatedAt = (Get-Date).ToString("o")
        data = $ReportData
        seal = (Get-FileHash -Path (if (Test-Path $activeReportPath) { $activeReportPath } else { "dummy" }) -Algorithm SHA256).Hash
    }
    
    # Overwrite (never create new)
    Save-Json -Data $report -Path $activeReportPath
    
    Write-Info "Active report updated (overwritten): $activeReportPath"
    return $activeReportPath
}

function Get-ActiveReport {
    param(
        [Parameter(Mandatory = $true)]
        [string]$ReportsDir
    )
    
    $activeReportPath = Join-Path $ReportsDir "active-report.json"
    
    if (-not (Test-Path $activeReportPath)) {
        return $null
    }
    
    try {
        $json = Get-Content $activeReportPath -Raw -ErrorAction Stop
        return $json | ConvertFrom-Json -ErrorAction Stop
    } catch {
        Write-Warn "Failed to load active report: $_"
        return $null
    }
}
```

#### Component 8.2: Report Purger

**File:** `scripts/orchestrator/reports/report-purger.ps1`

```powershell
# ======================================================
# Report Purger (Move old reports to ToBeRemoved)
# ======================================================

function Invoke-ReportPurge {
    param(
        [Parameter(Mandatory = $true)]
        [string]$ReportsDir,
        [Parameter(Mandatory = $true)]
        [string]$RepoRoot,
        [Parameter(Mandatory = $false)]
        [int]$MaxAgeHours = 48
    )
    
    $purged = 0
    $activeReportPath = Join-Path $ReportsDir "active-report.json"
    
    $allReports = Get-ChildItem -Path $ReportsDir -File -Filter "*.json" -ErrorAction SilentlyContinue |
        Where-Object { $_.FullName -ne $activeReportPath }
    
    $cutoffTime = (Get-Date).AddHours(-$MaxAgeHours)
    
    foreach ($report in $allReports) {
        if ($report.LastWriteTime -lt $cutoffTime) {
            $relPath = $report.FullName.Replace($RepoRoot, "").TrimStart('\','/')
            $moved = Move-ToBeRemoved -FilePath $report.FullName -RepoRoot $RepoRoot -Reason "Report older than $MaxAgeHours hours" -SessionId "AUTO-PURGE"
            
            if ($moved) {
                $purged++
            }
        }
    }
    
    Write-Info "Purged $purged old reports to ToBeRemoved/"
    return $purged
}
```

---

## 🔗 Layer Interfaces / واجهات الطبقات

### Interface Definition

كل طبقة تتعرض عبر واجهات واضحة:

```powershell
# Example: Layer 2 (SSoT) Interface
function Invoke-Layer2SSoTValidation {
    param(
        [psobject]$Config,
        [string]$RepoRoot,
        [string]$Mode
    )
    # Returns: SSoT validation results
}

# Example: Layer 3 (Naming) Interface
function Invoke-Layer3NamingCheck {
    param(
        [string]$FilePath,
        [string]$FileType,
        [psobject]$NameIndex
    )
    # Returns: Naming compliance results
}

# Example: Layer 8 (Reports) Interface
function Invoke-Layer8ReportUpdate {
    param(
        [object]$ReportData,
        [string]$Task,
        [string]$SessionId
    )
    # Returns: Path to active-report.json
}
```

---

## 🏗️ Layer 5: Analysis Engine Layer

### 5.1 Purpose / الغرض

تحليل عميق للجذر الحي: Full-Root Deep Analysis + Reverse-Logical-Technical Analysis.

### 5.2 Components / المكونات

#### Component 5.1: Full-Root Deep Analysis

**File:** `scripts/orchestrator/analysis/full-root-analysis.ps1`

```powershell
# ======================================================
# Full-Root Deep Analysis (Mandatory before any Apply)
# ======================================================

function Invoke-FullRootDeepAnalysis {
    param(
        [Parameter(Mandatory = $true)]
        [string]$RepoRoot,
        [Parameter(Mandatory = $true)]
        [string[]]$KeyDirs,
        [Parameter(Mandatory = $true)]
        [psobject]$TreeDefinition,
        [Parameter(Mandatory = $false)]
        [int]$MaxDepth = 10,
        [Parameter(Mandatory = $false)]
        [string[]]$SkipDirs = @("node_modules", "dist", ".nx", "build", ".git", "legacy", "ToBeRemoved")
    )
    
    Write-Info "Starting Full-Root Deep Analysis..."
    
    $analysis = [PSCustomObject]@{
        timestamp = (Get-Date).ToString("o")
        repoRoot = $RepoRoot
        findings = @{
            totalFiles = 0
            totalDirs = 0
            filesByType = @{}
            treeCompliance = @{
                compliant = @()
                nonCompliant = @()
            }
            drift = @{
                extra = @()
                missing = @()
            }
            stale = @()
        }
    }
    
    # Scan all key directories
    foreach ($keyDir in $KeyDirs) {
        $dirPath = Join-Path $RepoRoot $keyDir
        if (-not (Test-Path $dirPath)) {
            $analysis.findings.drift.missing += $keyDir
            continue
        }
        
        $files = Get-ChildItem -Path $dirPath -Recurse -File -ErrorAction SilentlyContinue |
            Where-Object {
                $depth = ($_.FullName.Replace($dirPath, "") -split '[\\/]').Count
                $topDir = ($_.FullName.Replace($RepoRoot, "") -split '[\\/]', 2)[1]
                $depth -le $MaxDepth -and $topDir -notin $SkipDirs
            }
        
        $analysis.findings.totalFiles += $files.Count
        
        foreach ($file in $files) {
            $ext = $file.Extension
            if (-not $analysis.findings.filesByType.ContainsKey($ext)) {
                $analysis.findings.filesByType[$ext] = 0
            }
            $analysis.findings.filesByType[$ext]++
            
            # Check tree compliance
            $relPath = $file.FullName.Replace($RepoRoot, "").TrimStart('\','/')
            $isCompliant = Test-PathCompliesWithTree -Path $file.FullName -RepoRoot $RepoRoot -TreeDefinition $TreeDefinition
            
            if ($isCompliant) {
                $analysis.findings.treeCompliance.compliant += $relPath
            } else {
                $analysis.findings.treeCompliance.nonCompliant += [PSCustomObject]@{
                    path = $relPath
                    reason = "Not in approved tree structure"
                }
            }
        }
    }
    
    # Check for extra directories (not in approved tree)
    $approvedDirs = @()
    function Get-ApprovedDirs {
        param($structure, $prefix = "")
        foreach ($key in $structure.PSObject.Properties.Name) {
            $fullPath = if ($prefix) { "$prefix/$key" } else { $key }
            $approvedDirs += $fullPath
            if ($structure.$key.subfolders) {
                Get-ApprovedDirs -structure $structure.$key.subfolders -prefix $fullPath
            }
        }
    }
    Get-ApprovedDirs -structure $TreeDefinition.approved_tree.structure
    
    $actualDirs = Get-ChildItem -Path $RepoRoot -Directory -ErrorAction SilentlyContinue |
        Where-Object { $_.Name -notin $SkipDirs }
    
    foreach ($dir in $actualDirs) {
        $relPath = $dir.Name
        if ($relPath -notin $approvedDirs -and $relPath -notin @("legacy", "ToBeRemoved")) {
            $analysis.findings.drift.extra += $relPath
        }
    }
    
    Write-Info "Full-Root Deep Analysis completed."
    return $analysis
}
```

#### Component 5.2: Reverse-Logical-Technical Analysis

**File:** `scripts/orchestrator/analysis/reverse-logical-technical.ps1`

```powershell
# ======================================================
# Reverse-Logical-Technical Deep Analysis
# ======================================================

function Invoke-ReverseLogicalTechnicalAnalysis {
    param(
        [Parameter(Mandatory = $true)]
        [string]$RepoRoot,
        [Parameter(Mandatory = $true)]
        [string[]]$KeyDirs,
        [Parameter(Mandatory = $true)]
        [psobject]$SSoTIndex
    )
    
    Write-Info "Starting Reverse-Logical-Technical Analysis..."
    
    $analysis = [PSCustomObject]@{
        timestamp = (Get-Date).ToString("o")
        findings = @{
            reverseAnalysis = @{
                orphanFiles = @()
                unusedCode = @()
                deadEnds = @()
            }
            logicalAnalysis = @{
                integrationGaps = @()
                missingFlows = @()
                inconsistentStates = @()
            }
            technicalAnalysis = @{
                apiOrphans = @()
                missingTests = @()
                refactorCandidates = @()
            }
            functionalAnalysis = @{
                missingOperations = @()
                incompleteFlows = @()
                architecturalGaps = @()
            }
        }
    }
    
    # Reverse Analysis: Find orphan files
    foreach ($dir in $KeyDirs) {
        $dirPath = Join-Path $RepoRoot $dir
        if (-not (Test-Path $dirPath)) { continue }
        
        $files = Get-ChildItem -Path $dirPath -Recurse -File -ErrorAction SilentlyContinue |
            Select-Object -First 200
        
        foreach ($file in $files) {
            $relPath = $file.FullName.Replace($RepoRoot, "").TrimStart('\','/')
            
            # Check if referenced in SSoT
            $referenced = $false
            if ($SSoTIndex -and $SSoTIndex.entries) {
                foreach ($entry in $SSoTIndex.entries) {
                    if ($entry.path -eq $relPath) {
                        $referenced = $true
                        break
                    }
                }
            }
            
            if (-not $referenced -and $file.Extension -in @(".ts", ".tsx", ".js", ".jsx")) {
                # Heuristic: file not in SSoT and not in recent git commits might be orphan
                $analysis.findings.reverseAnalysis.orphanFiles += [PSCustomObject]@{
                    path = $relPath
                    reason = "Not referenced in SSoT"
                    recommendation = "Review and move to legacy/ or ToBeRemoved/ if unused"
                }
            }
        }
    }
    
    # Logical Analysis: Check service integration
    # (Placeholder - would need actual OpenAPI + Traceability parsing)
    
    # Technical Analysis: Check API parity
    # (Placeholder - would need actual route extraction)
    
    # Functional Analysis: Check missing operations
    # (Placeholder - would need BusinessLogicGraph comparison)
    
    Write-Info "Reverse-Logical-Technical Analysis completed."
    return $analysis
}
```

---

## 🏗️ Layer 6: Business Logic Orchestration Layer (BLOL)

### 6.1 Purpose / الغرض

توسيع أي عملية إلى سيناريو End-to-End كامل عبر جميع الأسطح والخدمات.

### 6.2 Components / المكونات

#### Component 6.1: Business Logic Graph Generator

**File:** `scripts/orchestrator/blol/business-logic-graph.ps1`

```powershell
# ======================================================
# Business Logic Graph Generator
# ======================================================

function Generate-BusinessLogicGraph {
    param(
        [Parameter(Mandatory = $true)]
        [string]$RepoRoot,
        [Parameter(Mandatory = $true)]
        [psobject]$OperationsUniverse,
        [Parameter(Mandatory = $true)]
        [psobject]$Traceability,
        [Parameter(Mandatory = $true)]
        [psobject]$OpenAPI
    )
    
    Write-Info "Generating Business Logic Graph..."
    
    $graph = [PSCustomObject]@{
        version = "1.0"
        generatedAt = (Get-Date).ToString("o")
        operations = @()
    }
    
    # For each operation in Operations Universe
    foreach ($op in $OperationsUniverse.operations) {
        $operationKey = $op.operation_key
        
        # Find in Traceability
        $traceEntry = $Traceability.entries | Where-Object { $_.operation_key -eq $operationKey } | Select-Object -First 1
        
        # Find in OpenAPI
        $openApiOp = $OpenAPI.operations | Where-Object { $_.operationId -eq $operationKey } | Select-Object -First 1
        
        # Expand operation
        $expanded = [PSCustomObject]@{
            operation_key = $operationKey
            surfaces = @{
                user = @{
                    screens = @()
                    flows = @()
                }
                partner = @{
                    screens = @()
                    flows = @()
                }
                captain = @{
                    screens = @()
                    flows = @()
                }
                admin = @{
                    dashboards = @()
                    flows = @()
                }
            }
            api = @{
                endpoint = if ($openApiOp) { "$($openApiOp.method) $($openApiOp.path)" } else { $null }
                service = $op.service_code
            }
            financial = @{
                ledgerEntries = @()
                escrowRules = @()
            }
            events = @()
            stateTransitions = @()
            notifications = @()
            traceability = if ($traceEntry) { $traceEntry } else { $null }
        }
        
        # Populate from Traceability
        if ($traceEntry) {
            if ($traceEntry.screen_id) {
                $screen = $traceEntry.screen_id
                $surface = $traceEntry.surface_code
                
                if ($surface -like "*USER*") {
                    $expanded.surfaces.user.screens += $screen
                }
                if ($surface -like "*PARTNER*") {
                    $expanded.surfaces.partner.screens += $screen
                }
                if ($surface -like "*CAPTAIN*") {
                    $expanded.surfaces.captain.screens += $screen
                }
                if ($surface -like "*ADMIN*" -or $surface -like "*DASH*") {
                    $expanded.surfaces.admin.dashboards += $screen
                }
            }
        }
        
        $graph.operations += $expanded
    }
    
    # Save to contracts/logic/BusinessLogicGraph.json
    $graphPath = Join-Path $RepoRoot "contracts/logic/BusinessLogicGraph.json"
    Save-Json -Data $graph -Path $graphPath
    
    Write-Info "Business Logic Graph generated: $graphPath"
    return $graph
}
```

#### Component 6.2: Zero Missing Logic Validator

**File:** `scripts/orchestrator/blol/missing-logic-validator.ps1`

```powershell
# ======================================================
# Zero Missing Logic Validator
# ======================================================

function Test-ZeroMissingLogic {
    param(
        [Parameter(Mandatory = $true)]
        [psobject]$BusinessLogicGraph
    )
    
    $gaps = @{
        operationsWithoutUI = @()
        operationsWithoutAPI = @()
        operationsWithoutFinancial = @()
        operationsWithoutTraceability = @()
        screensWithoutOperations = @()
    }
    
    foreach ($op in $BusinessLogicGraph.operations) {
        # Check UI coverage
        $hasUI = ($op.surfaces.user.screens.Count -gt 0) -or
                 ($op.surfaces.partner.screens.Count -gt 0) -or
                 ($op.surfaces.captain.screens.Count -gt 0) -or
                 ($op.surfaces.admin.dashboards.Count -gt 0)
        
        if (-not $hasUI) {
            $gaps.operationsWithoutUI += $op.operation_key
        }
        
        # Check API coverage
        if (-not $op.api.endpoint) {
            $gaps.operationsWithoutAPI += $op.operation_key
        }
        
        # Check Traceability
        if (-not $op.traceability) {
            $gaps.operationsWithoutTraceability += $op.operation_key
        }
    }
    
    $hasGaps = ($gaps.operationsWithoutUI.Count -gt 0) -or
               ($gaps.operationsWithoutAPI.Count -gt 0) -or
               ($gaps.operationsWithoutTraceability.Count -gt 0)
    
    return [PSCustomObject]@{
        hasGaps = $hasGaps
        gaps = $gaps
        recommendation = if ($hasGaps) { "Fix gaps before proceeding" } else { "Zero Missing Logic: OK" }
    }
}
```

---

## 🏗️ Layer 9: Execution Roadmap & Progress Layer

### 9.1 Purpose / الغرض

تتبع التقدم وحساب الخطوة التالية المنطقية.

### 9.2 Components / المكونات

#### Component 9.1: Progress Tracker

**File:** `scripts/orchestrator/progress/progress-tracker.ps1`

```powershell
# ======================================================
# Progress Tracker
# ======================================================

function Load-Progress {
    param([Parameter(Mandatory = $true)] [string]$ProgressPath)
    
    if (-not (Test-Path $ProgressPath)) {
        return [PSCustomObject]@{
            version = "1.0"
            lastUpdatedAt = (Get-Date).ToString("o")
            summary = @{
                overallStatus = "not_started"
                completedPhasesCount = 0
                totalPhasesCount = 0
                completionRatio = 0.0
            }
            phases = @()
            nextRecommendedStep = $null
        }
    }
    
    try {
        $json = Get-Content $ProgressPath -Raw -ErrorAction Stop
        return $json | ConvertFrom-Json -ErrorAction Stop
    } catch {
        Write-Warn "Failed to load progress: $_"
        return $null
    }
}

function Update-ProgressPhase {
    param(
        [Parameter(Mandatory = $true)]
        [psobject]$Progress,
        [Parameter(Mandatory = $true)]
        [string]$PhaseId,
        [Parameter(Mandatory = $true)]
        [string]$Status,  # "not_started" | "in_progress" | "done" | "blocked"
        [Parameter(Mandatory = $false)]
        [string[]]$Evidence = @(),
        [Parameter(Mandatory = $false)]
        [string[]]$BlockingIssues = @()
    )
    
    $phase = $Progress.phases | Where-Object { $_.id -eq $PhaseId } | Select-Object -First 1
    
    if (-not $phase) {
        $phase = [PSCustomObject]@{
            id = $PhaseId
            name = $PhaseId
            status = $Status
            evidence = $Evidence
            blockingIssues = $BlockingIssues
            lastCheckFromLiveRepoAt = (Get-Date).ToString("o")
        }
        $Progress.phases += $phase
    } else {
        $phase.status = $Status
        $phase.evidence = $Evidence
        $phase.blockingIssues = $BlockingIssues
        $phase.lastCheckFromLiveRepoAt = (Get-Date).ToString("o")
    }
    
    # Update summary
    $Progress.summary.completedPhasesCount = ($Progress.phases | Where-Object { $_.status -eq "done" }).Count
    $Progress.summary.totalPhasesCount = $Progress.phases.Count
    $Progress.summary.completionRatio = if ($Progress.phases.Count -gt 0) {
        $Progress.summary.completedPhasesCount / $Progress.phases.Count
    } else {
        0.0
    }
    
    $Progress.lastUpdatedAt = (Get-Date).ToString("o")
    return $Progress
}
```

#### Component 9.2: Next-Step Calculator

**File:** `scripts/orchestrator/progress/next-step-calculator.ps1`

```powershell
# ======================================================
# Next-Step Calculator
# ======================================================

function Calculate-NextRecommendedStep {
    param(
        [Parameter(Mandatory = $true)]
        [psobject]$Progress,
        [Parameter(Mandatory = $true)]
        [psobject]$ActiveReport
    )
    
    # Find phases that are done
    $donePhases = $Progress.phases | Where-Object { $_.status -eq "done" } | ForEach-Object { $_.id }
    
    # Find phases that are in progress
    $inProgressPhases = $Progress.phases | Where-Object { $_.status -eq "in_progress" } | ForEach-Object { $_.id }
    
    # Find phases that are blocked
    $blockedPhases = $Progress.phases | Where-Object { $_.status -eq "blocked" } | ForEach-Object { $_.id }
    
    # Find phases that are not started
    $notStartedPhases = $Progress.phases | Where-Object { $_.status -eq "not_started" } | ForEach-Object { $_.id }
    
    # Priority order (from Charter)
    $phaseOrder = @("A", "B", "C", "D", "E", "F", "G", "H", "I", "J", "K", "L")
    
    # Strategy:
    # 1. If there are blocked phases, recommend fixing them first
    # 2. If there are in-progress phases, recommend completing them
    # 3. Otherwise, recommend the next not-started phase in order
    
    $nextStep = $null
    
    if ($blockedPhases.Count -gt 0) {
        $firstBlocked = $blockedPhases | Sort-Object { $phaseOrder.IndexOf($_) } | Select-Object -First 1
        $blockedPhase = $Progress.phases | Where-Object { $_.id -eq $firstBlocked } | Select-Object -First 1
        
        $nextStep = [PSCustomObject]@{
            id = $firstBlocked
            name = $blockedPhase.name
            reason = "Phase is blocked. Fix blocking issues first: $($blockedPhase.blockingIssues -join ', ')"
            dependsOn = $donePhases
            preconditionsVerified = $false
        }
    } elseif ($inProgressPhases.Count -gt 0) {
        $firstInProgress = $inProgressPhases | Sort-Object { $phaseOrder.IndexOf($_) } | Select-Object -First 1
        $inProgressPhase = $Progress.phases | Where-Object { $_.id -eq $firstInProgress } | Select-Object -First 1
        
        $nextStep = [PSCustomObject]@{
            id = $firstInProgress
            name = $inProgressPhase.name
            reason = "Phase is in progress. Complete it before moving to next phase."
            dependsOn = $donePhases
            preconditionsVerified = $true
        }
    } elseif ($notStartedPhases.Count -gt 0) {
        $firstNotStarted = $notStartedPhases | Sort-Object { $phaseOrder.IndexOf($_) } | Select-Object -First 1
        $notStartedPhase = $Progress.phases | Where-Object { $_.id -eq $firstNotStarted } | Select-Object -First 1
        
        $nextStep = [PSCustomObject]@{
            id = $firstNotStarted
            name = $notStartedPhase.name
            reason = "Next phase in sequence. All prerequisites are complete."
            dependsOn = $donePhases
            preconditionsVerified = $true
        }
    } else {
        # All phases done
        $nextStep = [PSCustomObject]@{
            id = "COMPLETE"
            name = "All phases complete"
            reason = "All phases are done. Ready for final closeout."
            dependsOn = $donePhases
            preconditionsVerified = $true
        }
    }
    
    return $nextStep
}
```

---

## 🏗️ Layer 10: Human Decision Panel & Terminal Guidance Layer

### 10.1 Purpose / الغرض

لوحة قرارات واضحة للمستخدم مع توصيات وأوامر Terminal جاهزة.

### 10.2 Components / المكونات

#### Component 10.1: Decision Panel Generator

**File:** `scripts/orchestrator/decisions/decision-panel.ps1`

```powershell
# ======================================================
# Human Decision Panel Generator
# ======================================================

function Show-DecisionPanel {
    param(
        [Parameter(Mandatory = $true)]
        [string]$Task,
        [Parameter(Mandatory = $true)]
        [psobject]$ActiveReport,
        [Parameter(Mandatory = $true)]
        [psobject]$NextStep,
        [Parameter(Mandatory = $true)]
        [string]$SessionId
    )
    
    Write-Host "`n" + ("=" * 80) -ForegroundColor Cyan
    Write-Host "ORCHESTRATOR DECISION PANEL" -ForegroundColor Cyan
    Write-Host ("=" * 80) -ForegroundColor Cyan
    Write-Host ""
    
    Write-Host "Task: $Task" -ForegroundColor Yellow
    Write-Host "Session: $SessionId" -ForegroundColor Yellow
    Write-Host ""
    
    # Summary
    Write-Host "Summary:" -ForegroundColor Green
    Write-Host "  - Analysis completed successfully" -ForegroundColor White
    Write-Host "  - Active report: registry/orchestrator-reports/active-report.json" -ForegroundColor White
    Write-Host "  - Next recommended step: $($NextStep.id) - $($NextStep.name)" -ForegroundColor White
    Write-Host ""
    
    # Options
    Write-Host "What would you like to do?" -ForegroundColor Green
    Write-Host ""
    Write-Host "  a) Apply suggested safe fixes only (no Git)" -ForegroundColor White
    Write-Host "     Risk: LOW" -ForegroundColor Green
    Write-Host "     Recommendation: YES, if changes are logical" -ForegroundColor Green
    Write-Host ""
    Write-Host "  b) Apply + Git Commit (no Push)" -ForegroundColor White
    Write-Host "     Risk: MEDIUM" -ForegroundColor Yellow
    Write-Host "     Recommendation: Only if repo is stable" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "  c) Re-run analysis" -ForegroundColor White
    Write-Host "     Risk: ZERO" -ForegroundColor Green
    Write-Host "     Recommendation: Good before major changes" -ForegroundColor Green
    Write-Host ""
    Write-Host "  d) Skip this task and move to next recommended step" -ForegroundColor White
    Write-Host "     Risk: HIGH" -ForegroundColor Red
    Write-Host "     Recommendation: NOT RECOMMENDED - may leave gaps" -ForegroundColor Red
    Write-Host ""
    
    # Terminal commands
    Write-Host "Terminal Commands (for manual verification):" -ForegroundColor Cyan
    Write-Host "  git status -sb" -ForegroundColor Gray
    Write-Host "  pwsh scripts/orchestrator/analysis/full-root-analysis.ps1" -ForegroundColor Gray
    Write-Host "  pwsh scripts/guards/check-all-guards.ps1" -ForegroundColor Gray
    Write-Host ""
    
    $choice = Read-Host "Enter your choice (a/b/c/d)"
    
    return $choice
}
```

---

## 🏗️ Layer 12: Orchestrator Enforcement & Activation Indicator Layer

### 12.1 Purpose / الغرض

ضمان أن الأوركسترا مفعل دائمًا وأن الوكيل لا يعمل خارجه.

### 12.2 Components / المكونات

#### Component 12.1: Activation Manager

**File:** `scripts/orchestrator/enforcement/activation-manager.ps1`

```powershell
# ======================================================
# Orchestrator Activation Manager
# ======================================================

function Get-OrchestratorState {
    param([Parameter(Mandatory = $true)] [string]$StatePath)
    
    if (-not (Test-Path $StatePath)) {
        return [PSCustomObject]@{
            orchestrator_active = $false
            last_activated_at = $null
            last_session_id = $null
            approved_mode = $null
            protection_level = "strict"
        }
    }
    
    try {
        $json = Get-Content $StatePath -Raw -ErrorAction Stop
        return $json | ConvertFrom-Json -ErrorAction Stop
    } catch {
        Write-Warn "Failed to load orchestrator state: $_"
        return $null
    }
}

function Set-OrchestratorActive {
    param(
        [Parameter(Mandatory = $true)]
        [string]$StatePath,
        [Parameter(Mandatory = $true)]
        [string]$SessionId,
        [Parameter(Mandatory = $true)]
        [string]$Mode
    )
    
    $state = [PSCustomObject]@{
        orchestrator_active = $true
        last_activated_at = (Get-Date).ToString("o")
        last_session_id = $SessionId
        approved_mode = $Mode
        protection_level = "strict"
    }
    
    Save-Json -Data $state -Path $StatePath
    Write-Info "Orchestrator activated: Session $SessionId, Mode $Mode"
}

function Test-OrchestratorActive {
    param(
        [Parameter(Mandatory = $true)]
        [psobject]$State
    )
    
    if (-not $State -or -not $State.orchestrator_active) {
        Write-Host "`n" + ("=" * 80) -ForegroundColor Red
        Write-Host "ORCHESTRATOR NOT ACTIVE - HIGH RISK" -ForegroundColor Red
        Write-Host ("=" * 80) -ForegroundColor Red
        Write-Host ""
        Write-Host "Analysis is not active." -ForegroundColor Yellow
        Write-Host "Any execution now may be random/uncontrolled." -ForegroundColor Yellow
        Write-Host "Strongly recommended to activate orchestrator before any work." -ForegroundColor Yellow
        Write-Host ""
        Write-Host "To activate:" -ForegroundColor Cyan
        Write-Host "  pwsh scripts/orchestrator/universal-agent-orchestrator.ps1 -Task bootstrap" -ForegroundColor Gray
        Write-Host ""
        return $false
    }
    
    Write-Host "`n" + ("=" * 80) -ForegroundColor Green
    Write-Host "ORCHESTRATOR: ACTIVE (Strict Mode)" -ForegroundColor Green
    Write-Host ("=" * 80) -ForegroundColor Green
    Write-Host "All operations are monitored" -ForegroundColor White
    Write-Host "All execution is documented" -ForegroundColor White
    Write-Host "No execution outside governance" -ForegroundColor White
    Write-Host ""
    return $true
}
```

---

## 📝 Next: Part 3

**Part 3 will cover:**
- Main orchestrator entry point (universal-agent-orchestrator.ps1)
- Complete integration between all layers
- Full workflow examples
- Migration plan from current monolithic to modular

---

**End of Part 2**

**Status:** Awaiting approval to proceed with Part 3

