# Force update ORC profile
$profilePath = $PROFILE
$repoRoot = (Get-Location).Path

# Read existing content
$existingContent = Get-Content $profilePath -Raw -ErrorAction SilentlyContinue
if (-not $existingContent) { $existingContent = "" }

# Remove ORC/ORCCORE functions
$lines = $existingContent -split "`n"
$newLines = @()
$skipUntilEnd = $false

foreach ($line in $lines) {
    if ($line -match "^function (ORC|ORCCORE)") {
        $skipUntilEnd = $true
        continue
    }
    if ($skipUntilEnd -and ($line -match "^}$" -or $line -match "^function ")) {
        $skipUntilEnd = $false
        if ($line -notmatch "^function (ORC|ORCCORE)") {
            $newLines += $line
        }
        continue
    }
    if (-not $skipUntilEnd) {
        $newLines += $line
    }
}

$cleanedContent = $newLines -join "`n"

# Run setup-orc-command.ps1 to add new functions
$setupScript = Join-Path $repoRoot "scripts\orchestrator\setup-orc-command.ps1"
$setupContent = Get-Content $setupScript -Raw

# Extract the ORC functions block
$startPattern = '\$orcFunctions = @"'
$endPattern = '"@'

$startMatch = [regex]::Match($setupContent, $startPattern)
if ($startMatch.Success) {
    $startPos = $startMatch.Index + $startMatch.Length
    $endMatch = [regex]::Match($setupContent.Substring($startPos), $endPattern)
    
    if ($endMatch.Success) {
        $functionsBlock = $setupContent.Substring($startPos, $endMatch.Index).Trim()
        
        # Append to cleaned content
        $finalContent = $cleanedContent
        if (-not $finalContent.EndsWith("`n") -and -not [string]::IsNullOrWhiteSpace($finalContent)) {
            $finalContent += "`n"
        }
        $finalContent += $functionsBlock
        
        # Write to profile
        $finalContent | Out-File -FilePath $profilePath -Encoding UTF8 -Force
        Write-Host "✅ Profile updated successfully!" -ForegroundColor Green
    } else {
        Write-Error "Could not find end marker in setup script"
    }
} else {
    Write-Error "Could not find start marker in setup script"
}

