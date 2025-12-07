# ======================================================
# Auto Inventory System - نظام الجرد التلقائي المحدث
# ======================================================
# نظام جرد تلقائي شامل ومحدث لكل الملفات بغض النظر عن مسمياتها
# ======================================================

function Invoke-AutoInventorySystem {
    param(
        [Parameter(Mandatory = $true)]
        [string]$RepoRoot,
        
        [Parameter(Mandatory = $false)]
        [string]$InventoryDir,
        
        [Parameter(Mandatory = $false)]
        [switch]$FullScan,
        
        [Parameter(Mandatory = $false)]
        [switch]$UpdateOnly
    )
    
    Write-Host "=== Auto Inventory System Starting ===" -ForegroundColor Cyan
    
    # Setup directories
    if (-not $InventoryDir) {
        $InventoryDir = Join-Path $RepoRoot "registry" "orchestrator" "inventory"
    }
    if (-not (Test-Path $InventoryDir)) {
        New-Item -ItemType Directory -Path $InventoryDir -Force | Out-Null
    }
    
    $inventoryStatePath = Join-Path $InventoryDir "inventory-state.json"
    $lastInventory = if (Test-Path $inventoryStatePath) {
        Get-Content $inventoryStatePath -Raw | ConvertFrom-Json
    } else {
        $null
    }
    
    # Task 1: Scan All Files (Simple & Precise)
    Write-Host "Task 1: Scanning all files..." -ForegroundColor Yellow
    $allFiles = Invoke-ScanAllFiles -RepoRoot $RepoRoot -FullScan:$FullScan
    Write-Host "  Found $($allFiles.Count) files" -ForegroundColor Green
    
    # Task 2: Categorize Files by Type
    Write-Host "Task 2: Categorizing files..." -ForegroundColor Yellow
    $categorized = Invoke-CategorizeFiles -Files $allFiles
    Write-Host "  Categories: $($categorized.Keys.Count)" -ForegroundColor Green
    
    # Task 3: Analyze File Content (Row by Row)
    Write-Host "Task 3: Analyzing file content..." -ForegroundColor Yellow
    $contentAnalysis = Invoke-AnalyzeFileContent -Files $allFiles -RepoRoot $RepoRoot
    Write-Host "  Analyzed $($contentAnalysis.Count) files" -ForegroundColor Green
    
    # Task 4: Build Complete Inventory
    Write-Host "Task 4: Building complete inventory..." -ForegroundColor Yellow
    $inventory = [PSCustomObject]@{
        timestamp = (Get-Date).ToString("o")
        repoRoot = $RepoRoot
        totalFiles = $allFiles.Count
        categories = $categorized
        contentAnalysis = $contentAnalysis
        metadata = @{
            scanType = if ($FullScan) { "full" } else { "incremental" }
            updateOnly = $UpdateOnly.IsPresent
        }
    }
    
    # Task 5: Compare with Previous Inventory
    if ($lastInventory -and -not $FullScan) {
        Write-Host "Task 5: Comparing with previous inventory..." -ForegroundColor Yellow
        $changes = Invoke-CompareInventories -Current $inventory -Previous $lastInventory
        $inventory.changes = $changes
        Write-Host "  Changes: $($changes.added.Count) added, $($changes.removed.Count) removed, $($changes.modified.Count) modified" -ForegroundColor Green
    }
    
    # Task 6: Save Inventory
    Write-Host "Task 6: Saving inventory..." -ForegroundColor Yellow
    $inventoryPath = Join-Path $InventoryDir "inventory-$(Get-Date -Format 'yyyyMMdd-HHmmss').json"
    Save-Json -Data $inventory -Path $inventoryPath
    
    # Update state
    $state = [PSCustomObject]@{
        lastScan = (Get-Date).ToString("o")
        lastInventoryPath = $inventoryPath
        totalFiles = $allFiles.Count
    }
    Save-Json -Data $state -Path $inventoryStatePath
    
    Write-Host "=== Auto Inventory Completed ===" -ForegroundColor Green
    Write-Host "Inventory saved to: $inventoryPath" -ForegroundColor Cyan
    
    return $inventory
}

# Task 1: Scan All Files (Simple & Precise)
function Invoke-ScanAllFiles {
    param(
        [Parameter(Mandatory = $true)]
        [string]$RepoRoot,
        
        [Parameter(Mandatory = $false)]
        [switch]$FullScan
    )
    
    $skipDirs = @("node_modules", "dist", ".nx", "build", ".git", "legacy", "ToBeRemoved", ".next")
    
    $allFiles = Get-ChildItem -Path $RepoRoot -Recurse -File -ErrorAction SilentlyContinue |
        Where-Object {
            $rel = $_.FullName.Replace($RepoRoot, "").TrimStart('\', '/')
            $top = ($rel -split '[\\/]', 2)[0]
            $top -notin $skipDirs
        } |
        ForEach-Object {
            [PSCustomObject]@{
                path = $_.FullName.Replace($RepoRoot, "").TrimStart('\', '/')
                fullPath = $_.FullName
                name = $_.Name
                extension = $_.Extension
                size = $_.Length
                lastWriteTime = $_.LastWriteTime.ToString("o")
                lastAccessTime = $_.LastAccessTime.ToString("o")
            }
        }
    
    return $allFiles
}

# Task 2: Categorize Files
function Invoke-CategorizeFiles {
    param(
        [Parameter(Mandatory = $true)]
        [array]$Files
    )
    
    $categories = @{
        openapi = @()
        controllers = @()
        frontend = @()
        ssot = @()
        config = @()
        scripts = @()
        tests = @()
        docs = @()
        other = @()
    }
    
    foreach ($file in $Files) {
        $path = $file.path.ToLowerInvariant()
        $name = $file.name.ToLowerInvariant()
        
        # OpenAPI files (regardless of naming)
        if ($path -match "(openapi|api\.yaml|api\.yml|contract)" -or $name -match "openapi|api\.yaml|api\.yml") {
            $categories.openapi += $file
        }
        # Controllers (regardless of naming)
        elseif ($path -match "(controller|handler|route)" -or $name -match "controller|handler|route") {
            $categories.controllers += $file
        }
        # Frontend files
        elseif ($path -match "(apps|web|frontend|\.tsx|\.jsx)" -or $file.extension -in @(".tsx", ".jsx", ".ts", ".js")) {
            $categories.frontend += $file
        }
        # SSOT files
        elseif ($path -match "(traceability|screens_catalog|master_|operations_catalog|runtime_vars)" -or $name -match "traceability|screens_catalog|master_|operations_catalog|runtime_vars") {
            $categories.ssot += $file
        }
        # Config files
        elseif ($file.extension -in @(".json", ".yaml", ".yml", ".toml", ".ini", ".conf", ".config")) {
            $categories.config += $file
        }
        # Scripts
        elseif ($file.extension -in @(".ps1", ".sh", ".bash", ".py", ".js")) {
            $categories.scripts += $file
        }
        # Tests
        elseif ($path -match "(test|spec)" -or $name -match "test|spec") {
            $categories.tests += $file
        }
        # Docs
        elseif ($file.extension -in @(".md", ".txt", ".rst")) {
            $categories.docs += $file
        }
        # Other
        else {
            $categories.other += $file
        }
    }
    
    return $categories
}

# Task 3: Analyze File Content (Row by Row)
function Invoke-AnalyzeFileContent {
    param(
        [Parameter(Mandatory = $true)]
        [array]$Files,
        
        [Parameter(Mandatory = $true)]
        [string]$RepoRoot
    )
    
    $analysis = @()
    $maxFiles = 1000  # Limit for performance
    
    foreach ($file in ($Files | Select-Object -First $maxFiles)) {
        try {
            $fullPath = Join-Path $RepoRoot $file.path
            if (-not (Test-Path $fullPath)) { continue }
            
            $content = Get-Content $fullPath -Raw -ErrorAction SilentlyContinue
            if (-not $content) { continue }
            
            $lines = $content -split "`n"
            $lineCount = $lines.Count
            
            # Extract key patterns
            $patterns = @{
                imports = [regex]::Matches($content, "(?:import|require|from)\s+['""]([^'""]+)['""]") | ForEach-Object { $_.Groups[1].Value }
                endpoints = [regex]::Matches($content, "(?:@(?:Get|Post|Put|Delete|Patch)\(['""]([^'""]+)['""]|['""](/[^'""]+)['""])") | ForEach-Object { if ($_.Groups[1].Value) { $_.Groups[1].Value } else { $_.Groups[2].Value } }
                operations = [regex]::Matches($content, "operationId:\s*['""]([^'""]+)['""]") | ForEach-Object { $_.Groups[1].Value }
                screenIds = [regex]::Matches($content, "screen[_-]?id['""]?\s*[:=]\s*['""]([^'""]+)['""]") | ForEach-Object { $_.Groups[1].Value }
            }
            
            $analysis += [PSCustomObject]@{
                path = $file.path
                lineCount = $lineCount
                patterns = $patterns
                hasContent = $lineCount -gt 0
            }
        } catch {
            # Skip files that can't be read
        }
    }
    
    return $analysis
}

# Task 5: Compare Inventories
function Invoke-CompareInventories {
    param(
        [Parameter(Mandatory = $true)]
        [psobject]$Current,
        
        [Parameter(Mandatory = $true)]
        [psobject]$Previous
    )
    
    $currentPaths = $Current.contentAnalysis | ForEach-Object { $_.path } | Sort-Object
    $previousPaths = $Previous.contentAnalysis | ForEach-Object { $_.path } | Sort-Object
    
    $added = $currentPaths | Where-Object { $_ -notin $previousPaths }
    $removed = $previousPaths | Where-Object { $_ -notin $currentPaths }
    $modified = @()
    
    # Check for modified files
    $commonPaths = $currentPaths | Where-Object { $_ -in $previousPaths }
    foreach ($path in $commonPaths) {
        $current = $Current.contentAnalysis | Where-Object { $_.path -eq $path } | Select-Object -First 1
        $previous = $Previous.contentAnalysis | Where-Object { $_.path -eq $path } | Select-Object -First 1
        
        if ($current -and $previous -and $current.lineCount -ne $previous.lineCount) {
            $modified += $path
        }
    }
    
    return [PSCustomObject]@{
        added = $added
        removed = $removed
        modified = $modified
        addedCount = $added.Count
        removedCount = $removed.Count
        modifiedCount = $modified.Count
    }
}

# Export
Export-ModuleMember -Function Invoke-AutoInventorySystem
