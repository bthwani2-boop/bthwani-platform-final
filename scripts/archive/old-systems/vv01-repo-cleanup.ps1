param(
    [ValidateSet('scan','apply')]
    [string]$Mode = 'scan'
)

$ErrorActionPreference = 'Stop'

Write-Host '============================================================'
Write-Host '  BThwani - vv01 Repo Cleanup & Duplicates Orchestrator'
Write-Host ("  Mode    : {0}" -f $Mode)
Write-Host ("  Time    : {0}" -f (Get-Date))
Write-Host '============================================================'
Write-Host ''

function Get-RepoRoot {
    $scriptPath = $MyInvocation.MyCommand.Path
    if ([string]::IsNullOrEmpty($scriptPath)) {
        return (Get-Location)
    }

    $dir = Split-Path -Parent $scriptPath
    while ($dir -and -not (Test-Path (Join-Path $dir 'package.json'))) {
        $parent = Split-Path -Parent $dir
        if ($parent -eq $dir) { break }
        $dir = $parent
    }

    if (-not $dir -or -not (Test-Path (Join-Path $dir 'package.json'))) {
        throw 'Could not find repo root (package.json).'
    }

    return $dir
}

$repoRoot = Get-RepoRoot
Write-Host ("RepoRoot detected: {0}" -f $repoRoot)
Set-Location $repoRoot

if (-not (Test-Path 'reports')) {
    New-Item -ItemType Directory -Path 'reports' | Out-Null
}
if (-not (Test-Path 'legacy')) {
    New-Item -ItemType Directory -Path 'legacy' | Out-Null
}

$ignoreDirNames = @(
    '.git',
    'node_modules',
    'dist',
    'build',
    '.next',
    'coverage',
    '.expo',
    '.hypothesis',
    '.turbo',
    '.nx'
)

function Get-AllFiles {
    param([string]$Root)

    $rootFull = (Resolve-Path $Root).Path

    # نتجاهل أخطاء المسارات المكسورة مثل node_modules/.pnpm
    Get-ChildItem -Path $rootFull -Recurse -File -ErrorAction SilentlyContinue |
        Where-Object {
            $p = $_.FullName
            foreach ($name in $ignoreDirNames) {
                if ($p -match ("[\\/]" + [regex]::Escape($name) + "([\\/]|$)")) {
                    return $false
                }
            }
            return $true
        } |
        Select-Object `
            @{Name='FullPath';Expression={$_.FullName}}, `
            @{Name='RelativePath';Expression={$_.FullName.Substring($rootFull.Length).TrimStart('\','/')}}, `
            Name, Length, LastWriteTime
}

Write-Host '--- SCAN: Collecting files (this may take some time)...'
$allFiles = Get-AllFiles -Root $repoRoot
Write-Host ("Total files scanned (after filters): {0}" -f $allFiles.Count)
Write-Host ''

$candidates = @()

# ===== Exact duplicates =====
Write-Host '--- SCAN: Detecting exact duplicates...'
$groupsByName = $allFiles | Group-Object Name | Where-Object { $_.Count -gt 1 }
$hashMap = @{}

foreach ($g in $groupsByName) {
    foreach ($f in $g.Group) {
        $hash = (Get-FileHash -LiteralPath $f.FullPath -Algorithm SHA256).Hash
        $hashMap[$f.FullPath] = $hash
    }
}

foreach ($g in $groupsByName) {
    $byHash = $g.Group | Group-Object { $hashMap[$_.FullPath] }
    foreach ($hGroup in $byHash) {
        if ($hGroup.Count -gt 1) {
            $hash = $hGroup.Name
            $nonLegacy = $hGroup.Group | Where-Object { $_.RelativePath -notmatch '(^|[\\/])legacy[\\/]' }
            if ($nonLegacy.Count -gt 0) {
                $canonical = $nonLegacy | Sort-Object LastWriteTime | Select-Object -First 1
            } else {
                $canonical = $hGroup.Group | Sort-Object LastWriteTime | Select-Object -First 1
            }

            foreach ($f in $hGroup.Group) {
                $isCanonical = ($f.FullPath -eq $canonical.FullPath)
                $relNorm = ($f.RelativePath -replace '\\','/')
                $underLegacy = $relNorm -match '^legacy/'

                $recommendedAction = if ($isCanonical -or $underLegacy) { 'Keep' } else { 'MoveToLegacy' }

                $candidates += [pscustomobject]@{
                    Kind              = 'ExactDuplicate'
                    RecommendedAction = $recommendedAction
                    GroupKey          = "NAME:$($g.Name)|HASH:$hash"
                    FullPath          = $f.FullPath
                    RelativePath      = $f.RelativePath
                    SizeBytes         = $f.Length
                    LastWriteTime     = $f.LastWriteTime
                    Hash              = $hash
                    IsCanonical       = $isCanonical
                    UnderLegacy       = $underLegacy
                    Reason            = if ($isCanonical) { 'Canonical copy' } elseif ($underLegacy) { 'Already under legacy' } else { 'Duplicate of canonical (same hash)' }
                }
            }
        }
    }
}

$dupCount = ($candidates | Where-Object { $_.Kind -eq 'ExactDuplicate' }).Count
Write-Host ("Exact duplicate entries: {0}" -f $dupCount)
Write-Host ''

# ===== Derived / intermediate artifacts =====
Write-Host '--- SCAN: Marking derived/intermediate artifacts...'

$derivedPatterns = @(
    'reports/parity_full_output.txt',
    'reports/parity_debug.txt',
    'reports/routes_extraction_phase1*.json',
    'reports/routes_normalized_phase1*.json',
    'reports/routes_classification_phase1*.csv',
    'reports/routes_classification_phase1*.json',
    'reports/routes_orphans_phase1*.md',
    'reports/loose-files-analysis.csv',
    'reports/project-graph.txt',
    'reports/improved_coverage_analysis.json',
    'reports/json_patches_priority1.yaml',
    'artifacts/final-build/reports/project-graph.txt'
)

foreach ($f in $allFiles) {
    $relNorm = ($f.RelativePath -replace '\\','/')
    $isMatch = $false
    foreach ($pat in $derivedPatterns) {
        if ($relNorm -like $pat) {
            $isMatch = $true
            break
        }
    }

    if ($isMatch) {
        $alreadyListed = $candidates | Where-Object { $_.FullPath -eq $f.FullPath }
        if (-not $alreadyListed) {
            $candidates += [pscustomobject]@{
                Kind              = 'DerivedArtifact'
                RecommendedAction = 'MoveToLegacy'
                GroupKey          = "DERIVED:$relNorm"
                FullPath          = $f.FullPath
                RelativePath      = $f.RelativePath
                SizeBytes         = $f.Length
                LastWriteTime     = $f.LastWriteTime
                Hash              = ''
                IsCanonical       = $false
                UnderLegacy       = ($relNorm -match '^legacy/')
                Reason            = 'Intermediate report / debug output can be regenerated'
            }
        }
    }
}

$derivedCount = ($candidates | Where-Object { $_.Kind -eq 'DerivedArtifact' }).Count
Write-Host ("Derived artifacts: {0}" -f $derivedCount)
Write-Host ''

# ===== Report =====
Write-Host '--- REPORT: Writing repo_cleanup_candidates.csv...'

$reportPath = Join-Path $repoRoot 'reports/repo_cleanup_candidates.csv'
$candidates | Sort-Object Kind, GroupKey, RelativePath |
    Export-Csv -NoTypeInformation -Encoding UTF8 -Path $reportPath

Write-Host ("Report written to: {0}" -f $reportPath)
Write-Host ''

# ===== Apply (move) =====
if ($Mode -eq 'apply') {
    Write-Host '--- APPLY: Moving files to legacy/cleanup/<date>...'

    $targetRoot = Join-Path $repoRoot ("legacy/cleanup/" + (Get-Date -Format 'yyyyMMdd'))
    if (-not (Test-Path $targetRoot)) {
        New-Item -ItemType Directory -Path $targetRoot -Force | Out-Null
    }

    $toMove = $candidates | Where-Object {
        $_.RecommendedAction -eq 'MoveToLegacy' -and -not $_.UnderLegacy
    }

    foreach ($item in $toMove) {
        $relNorm = ($item.RelativePath -replace '\\','/')
        $destPath = Join-Path $targetRoot $relNorm
        $destDir  = Split-Path $destPath -Parent

        if (-not (Test-Path $destDir)) {
            New-Item -ItemType Directory -Path $destDir -Force | Out-Null
        }

        if (Test-Path $destPath) {
            Write-Host ("Skipping (already exists): {0}" -f $destPath) -ForegroundColor Yellow
        } else {
            Write-Host ("Moving: {0} -> {1}" -f $item.FullPath, $destPath)
            Move-Item -LiteralPath $item.FullPath -Destination $destPath
        }
    }

    Write-Host ("Total files moved: {0}" -f $toMove.Count)
}

Write-Host '============================================================'
Write-Host '  Done. Report: reports/repo_cleanup_candidates.csv'
Write-Host '============================================================'
