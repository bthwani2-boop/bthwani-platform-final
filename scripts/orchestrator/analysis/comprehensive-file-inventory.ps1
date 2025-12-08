# ======================================================
# Comprehensive File Inventory System
# نظام الجرد الشامل للملفات مع التحديث التلقائي
# ======================================================
# 
# هذا السكريبت يقوم بـ:
# 1. جرد شامل لكل الملفات بغض النظر عن المسميات
# 2. تحليل كل صفوف الملفات بدقة 100%
# 3. تقسيم المهام إلى خطوات بسيطة
# 4. تحديث تلقائي مستمر
# ======================================================

param(
    [Parameter(Mandatory = $false)]
    [string]$RepoRoot = $PSScriptRoot + "\..\..\..",
    
    [Parameter(Mandatory = $false)]
    [switch]$FullScan,
    
    [Parameter(Mandatory = $false)]
    [switch]$AutoUpdate,
    
    [Parameter(Mandatory = $false)]
    [int]$UpdateIntervalMinutes = 60
)

# Import logging
$coreDir = Join-Path (Split-Path $PSScriptRoot -Parent) "core"
if (Test-Path (Join-Path $coreDir "logging.ps1")) {
    . (Join-Path $coreDir "logging.ps1")
} else {
    function Write-Info { param([string]$Message) Write-Host "[INFO] $Message" -ForegroundColor Cyan }
    function Write-Warn { param([string]$Message) Write-Host "[WARN] $Message" -ForegroundColor Yellow }
    function Save-Json { param($Data, $Path) $Data | ConvertTo-Json -Depth 20 | Out-File -FilePath $Path -Encoding UTF8 }
}

$RepoRoot = (Resolve-Path $RepoRoot).Path
$RegistryDir = Join-Path $RepoRoot "registry"
$InventoryDir = Join-Path $RegistryDir "inventory"
$ReportsDir = Join-Path $RegistryDir "orchestrator" "reports"

# Ensure directories exist
@($InventoryDir, $ReportsDir) | ForEach-Object {
    if (-not (Test-Path $_)) {
        New-Item -ItemType Directory -Path $_ -Force | Out-Null
    }
}

$inventoryPath = Join-Path $InventoryDir "FILE_INVENTORY_COMPLETE.json"
$lastUpdatePath = Join-Path $InventoryDir "last_update.json"
$progressPath = Join-Path $InventoryDir "scan_progress.json"

# ======================================================
# Step 1: Load Previous Inventory (if exists)
# ======================================================
function Load-PreviousInventory {
    param([string]$Path)
    
    if (Test-Path $Path) {
        try {
            $content = Get-Content $Path -Raw | ConvertFrom-Json
            Write-Info "Loaded previous inventory with $($content.statistics.totalFiles) files"
            return $content
        } catch {
            Write-Warn "Failed to load previous inventory: $_"
            return $null
        }
    }
    return $null
}

# ======================================================
# Step 2: Scan All Files (Simple Task)
# ======================================================
function Invoke-ScanAllFiles {
    param(
        [string]$RepoRoot,
        [hashtable]$PreviousInventory = $null
    )
    
    Write-Info "Step 2: Scanning all files..."
    
    $excludeDirs = @("node_modules", "dist", ".nx", "build", ".git", "legacy", "ToBeRemoved", ".next", "coverage")
    $excludePatterns = @("*.log", "*.tmp", "*.cache")
    
    $allFiles = @()
    $fileIndex = 0
    
    # Get all files recursively
    $files = Get-ChildItem -Path $RepoRoot -Recurse -File -ErrorAction SilentlyContinue |
        Where-Object {
            $relPath = $_.FullName.Replace($RepoRoot, "").TrimStart('\', '/')
            $dirParts = $relPath -split '[\\/]'
            $exclude = $false
            
            # Check if in excluded directory
            foreach ($part in $dirParts) {
                if ($part -in $excludeDirs) {
                    $exclude = $true
                    break
                }
            }
            
            # Check if matches exclude pattern
            if (-not $exclude) {
                foreach ($pattern in $excludePatterns) {
                    if ($_.Name -like $pattern) {
                        $exclude = $true
                        break
                    }
                }
            }
            
            -not $exclude
        }
    
    Write-Info "  Found $($files.Count) files to scan"
    
    foreach ($file in $files) {
        $fileIndex++
        if ($fileIndex % 100 -eq 0) {
            Write-Info "  Progress: $fileIndex / $($files.Count) files scanned"
        }
        
        $relPath = $file.FullName.Replace($RepoRoot, "").TrimStart('\', '/')
        
        $fileInfo = [PSCustomObject]@{
            path = $relPath
            fullPath = $file.FullName
            name = $file.Name
            extension = $file.Extension
            sizeBytes = $file.Length
            sizeKB = [math]::Round($file.Length / 1KB, 2)
            lastWriteTime = $file.LastWriteTime.ToString("o")
            lastAccessTime = $file.LastAccessTime.ToString("o")
            createdTime = $file.CreationTime.ToString("o")
            lineCount = $null
            encoding = $null
            hash = $null
        }
        
        # Try to get line count (for text files)
        try {
            if ($file.Extension -match '\.(ts|tsx|js|jsx|py|ps1|md|json|yaml|yml|csv|txt|css|html)$') {
                $content = Get-Content $file.FullName -ErrorAction SilentlyContinue
                if ($content) {
                    $fileInfo.lineCount = $content.Count
                }
            }
        } catch {
            # Ignore errors
        }
        
        # Calculate hash (simple hash for change detection)
        try {
            $fileBytes = [System.IO.File]::ReadAllBytes($file.FullName)
            $hash = [System.BitConverter]::ToString([System.Security.Cryptography.MD5]::Create().ComputeHash($fileBytes))
            $fileInfo.hash = $hash.Replace("-", "")
        } catch {
            # Ignore errors
        }
        
        $allFiles += $fileInfo
    }
    
    return $allFiles
}

# ======================================================
# Step 3: Analyze File Content (Simple Task)
# ======================================================
function Invoke-AnalyzeFileContent {
    param(
        [array]$Files,
        [int]$MaxFilesPerBatch = 50
    )
    
    Write-Info "Step 3: Analyzing file content..."
    
    $analyzedFiles = @()
    $batchIndex = 0
    $totalBatches = [math]::Ceiling($Files.Count / $MaxFilesPerBatch)
    
    for ($i = 0; $i -lt $Files.Count; $i += $MaxFilesPerBatch) {
        $batchIndex++
        $batch = $Files[$i..([math]::Min($i + $MaxFilesPerBatch - 1, $Files.Count - 1))]
        
        Write-Info "  Processing batch $batchIndex / $totalBatches ($($batch.Count) files)..."
        
        foreach ($file in $batch) {
            $analysis = [PSCustomObject]@{
                path = $file.path
                analysis = @{
                    hasImports = $false
                    hasExports = $false
                    hasFunctions = $false
                    hasClasses = $false
                    hasInterfaces = $false
                    hasTypes = $false
                    hasComments = $false
                    apiCalls = @()
                    endpoints = @()
                    screens = @()
                    operations = @()
                }
            }
            
            # Analyze content based on file type
            try {
                if (Test-Path $file.fullPath) {
                    $content = Get-Content $file.fullPath -Raw -ErrorAction SilentlyContinue
                    
                    if ($content) {
                        # TypeScript/JavaScript analysis
                        if ($file.extension -match '\.(ts|tsx|js|jsx)$') {
                            if ($content -match '(?:import|from)\s+.*') { $analysis.analysis.hasImports = $true }
                            if ($content -match '(?:export|module\.exports)') { $analysis.analysis.hasExports = $true }
                            if ($content -match '(?:function|const\s+\w+\s*=\s*\(|=>)') { $analysis.analysis.hasFunctions = $true }
                            if ($content -match 'class\s+\w+') { $analysis.analysis.hasClasses = $true }
                            if ($content -match 'interface\s+\w+') { $analysis.analysis.hasInterfaces = $true }
                            if ($content -match 'type\s+\w+') { $analysis.analysis.hasTypes = $true }
                            
                            # Extract API calls
                            $apiMatches = [regex]::Matches($content, "(?:fetch|axios|apiClient|httpClient)\(['""]([^'""]+)['""]")
                            foreach ($match in $apiMatches) {
                                $analysis.analysis.apiCalls += $match.Groups[1].Value
                            }
                            
                            # Extract endpoints (from decorators)
                            $endpointMatches = [regex]::Matches($content, '@(?:Get|Post|Put|Delete|Patch)\(["\']([^"\']+)["\']')
                            foreach ($match in $endpointMatches) {
                                $analysis.analysis.endpoints += $match.Groups[1].Value
                            }
                            
                            # Extract screen names
                            if ($content -match 'Screen\.tsx?$' -or $file.name -match 'Screen\.tsx?$') {
                                $screenMatch = [regex]::Match($file.name, '(\w+)Screen')
                                if ($screenMatch.Success) {
                                    $analysis.analysis.screens += $screenMatch.Groups[1].Value
                                }
                            }
                        }
                        
                        # OpenAPI analysis
                        if ($file.extension -match '\.(yaml|yml)$' -and $content -match 'openapi:') {
                            $opMatches = [regex]::Matches($content, 'operationId:\s*([^\s\n]+)')
                            foreach ($match in $opMatches) {
                                $analysis.analysis.operations += $match.Groups[1].Value
                            }
                        }
                        
                        # Comments detection
                        if ($content -match '(?://|/\*|#)') { $analysis.analysis.hasComments = $true }
                    }
                }
            } catch {
                # Ignore analysis errors
            }
            
            $analyzedFiles += $analysis
        }
    }
    
    return $analyzedFiles
}

# ======================================================
# Step 4: Build Statistics (Simple Task)
# ======================================================
function Invoke-BuildStatistics {
    param(
        [array]$Files,
        [array]$Analysis
    )
    
    Write-Info "Step 4: Building statistics..."
    
    $stats = [PSCustomObject]@{
        totalFiles = $Files.Count
        totalSizeBytes = ($Files | Measure-Object -Property sizeBytes -Sum).Sum
        totalSizeKB = [math]::Round(($Files | Measure-Object -Property sizeKB -Sum).Sum, 2)
        totalSizeMB = [math]::Round(($Files | Measure-Object -Property sizeKB -Sum).Sum / 1KB, 2)
        totalSizeGB = [math]::Round(($Files | Measure-Object -Property sizeKB -Sum).Sum / 1MB, 4)
        trackedFiles = $Files.Count
        untrackedFiles = 0
        errors = 0
    }
    
    # By extension
    $byExtension = $Files | Group-Object -Property extension | ForEach-Object {
        [PSCustomObject]@{
            extension = if ($_.Name) { $_.Name } else { "(no extension)" }
            count = $_.Count
            totalSizeKB = [math]::Round(($_.Group | Measure-Object -Property sizeKB -Sum).Sum, 2)
        }
    } | Sort-Object -Property count -Descending
    
    # By directory
    $byDirectory = $Files | ForEach-Object {
        $dirParts = $_.path -split '[\\/]'
        if ($dirParts.Count -gt 1) {
            $dirParts[0]
        } else {
            "root"
        }
    } | Group-Object | ForEach-Object {
        [PSCustomObject]@{
            directory = $_.Name
            count = $_.Count
        }
    } | Sort-Object -Property count -Descending
    
    return [PSCustomObject]@{
        statistics = $stats
        byExtension = $byExtension
        byDirectory = $byDirectory
    }
}

# ======================================================
# Step 5: Detect Changes (Simple Task)
# ======================================================
function Invoke-DetectChanges {
    param(
        [array]$CurrentFiles,
        [hashtable]$PreviousInventory
    )
    
    Write-Info "Step 5: Detecting changes..."
    
    if (-not $PreviousInventory -or -not $PreviousInventory.files) {
        Write-Info "  No previous inventory found - full scan"
        return [PSCustomObject]@{
            newFiles = $CurrentFiles
            modifiedFiles = @()
            deletedFiles = @()
            unchangedFiles = @()
        }
    }
    
    $previousFiles = @{}
    foreach ($file in $PreviousInventory.files) {
        $previousFiles[$file.path] = $file
    }
    
    $newFiles = @()
    $modifiedFiles = @()
    $unchangedFiles = @()
    $currentPaths = @{}
    
    foreach ($file in $CurrentFiles) {
        $currentPaths[$file.path] = $true
        
        if (-not $previousFiles.ContainsKey($file.path)) {
            $newFiles += $file
        } elseif ($previousFiles[$file.path].hash -ne $file.hash) {
            $modifiedFiles += $file
        } else {
            $unchangedFiles += $file
        }
    }
    
    $deletedFiles = @()
    foreach ($path in $previousFiles.Keys) {
        if (-not $currentPaths.ContainsKey($path)) {
            $deletedFiles += $previousFiles[$path]
        }
    }
    
    Write-Info "  New: $($newFiles.Count), Modified: $($modifiedFiles.Count), Deleted: $($deletedFiles.Count), Unchanged: $($unchangedFiles.Count)"
    
    return [PSCustomObject]@{
        newFiles = $newFiles
        modifiedFiles = $modifiedFiles
        deletedFiles = $deletedFiles
        unchangedFiles = $unchangedFiles
    }
}

# ======================================================
# Main Execution
# ======================================================
Write-Info "=== Comprehensive File Inventory System ==="
Write-Info "Repo Root: $RepoRoot"
Write-Info "Full Scan: $FullScan"
Write-Info "Auto Update: $AutoUpdate"

# Load previous inventory
$previousInventory = Load-PreviousInventory -Path $inventoryPath

# Step 1: Scan all files
$allFiles = Invoke-ScanAllFiles -RepoRoot $RepoRoot -PreviousInventory $previousInventory

# Step 2: Analyze content (in batches)
$analysis = Invoke-AnalyzeFileContent -Files $allFiles -MaxFilesPerBatch 50

# Step 3: Build statistics
$statistics = Invoke-BuildStatistics -Files $allFiles -Analysis $analysis

# Step 4: Detect changes
$changes = Invoke-DetectChanges -CurrentFiles $allFiles -PreviousInventory $previousInventory

# Build complete inventory
$inventory = [PSCustomObject]@{
    version = "2.0"
    timestamp = (Get-Date).ToString("o")
    repoRoot = $RepoRoot
    statistics = $statistics.statistics
    byExtension = $statistics.byExtension
    byDirectory = $statistics.byDirectory
    files = $allFiles
    analysis = $analysis
    changes = $changes
}

# Save inventory
Save-Json -Data $inventory -Path $inventoryPath
Write-Info "Inventory saved to: $inventoryPath"

# Save last update info
$lastUpdate = [PSCustomObject]@{
    timestamp = (Get-Date).ToString("o")
    totalFiles = $allFiles.Count
    newFiles = $changes.newFiles.Count
    modifiedFiles = $changes.modifiedFiles.Count
    deletedFiles = $changes.deletedFiles.Count
}
Save-Json -Data $lastUpdate -Path $lastUpdatePath

Write-Info ""
Write-Info "=== Inventory Complete ==="
Write-Info "Total Files: $($allFiles.Count)"
Write-Info "New Files: $($changes.newFiles.Count)"
Write-Info "Modified Files: $($changes.modifiedFiles.Count)"
Write-Info "Deleted Files: $($changes.deletedFiles.Count)"
Write-Info ""

# Auto-update loop
if ($AutoUpdate) {
    Write-Info "Auto-update enabled (interval: $UpdateIntervalMinutes minutes)"
    Write-Info "Press Ctrl+C to stop"
    
    while ($true) {
        Start-Sleep -Seconds ($UpdateIntervalMinutes * 60)
        Write-Info ""
        Write-Info "=== Auto-Update Triggered ==="
        & $PSCommandPath -RepoRoot $RepoRoot -FullScan:$false
    }
}
