# Fix ORC Profile
$profilePath = $PROFILE
$repoRoot = (Get-Location).Path

Write-Host "Fixing ORC profile..." -ForegroundColor Cyan

# Read profile
$content = Get-Content $profilePath -Raw -ErrorAction SilentlyContinue
if (-not $content) { $content = "" }

# Remove all ORC/ORCCORE functions completely
$content = $content -replace '(?s)function ORC[^R].*?^}', ''
$content = $content -replace '(?s)function ORCCORE.*?^}', ''

# Clean up extra braces and empty lines
$content = $content -replace '(?m)^\s*\}\s*$', ''
$content = $content -replace '(?m)^\s+$', ''
$content = $content.Trim()

# Now add fresh ORC functions from setup script
$setupScript = Join-Path $repoRoot "scripts\orchestrator\setup-orc-command.ps1"
$setupContent = Get-Content $setupScript -Raw

# Extract functions block
$startMarker = '$orcFunctions = @"'
$endMarker = '"@'

$startIdx = $setupContent.IndexOf($startMarker)
if ($startIdx -ge 0) {
    $startIdx += $startMarker.Length
    $endIdx = $setupContent.IndexOf($endMarker, $startIdx)
    
    if ($endIdx -gt $startIdx) {
        $functionsBlock = $setupContent.Substring($startIdx, $endIdx - $startIdx).Trim()
        
        # Append to cleaned content
        if (-not [string]::IsNullOrWhiteSpace($content)) {
            $content += "`n`n"
        }
        $content += $functionsBlock
        
        # Write back
        $content | Out-File -FilePath $profilePath -Encoding UTF8 -Force
        Write-Host "✅ Profile fixed!" -ForegroundColor Green
        Write-Host ""
        Write-Host "Reload profile with: . `$PROFILE" -ForegroundColor Yellow
    } else {
        Write-Error "Could not extract functions block"
    }
} else {
    Write-Error "Could not find functions block in setup script"
}

