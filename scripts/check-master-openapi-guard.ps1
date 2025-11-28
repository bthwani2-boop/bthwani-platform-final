# Guard Script: Check for single Master_OpenAPI.yaml file
# This script ensures there is exactly one Master_OpenAPI.yaml file in registry/master/

param(
    [switch]$Fix
)

$masterDir = "registry/master"
$openApiFiles = Get-ChildItem -Path $masterDir -Filter "Master_OpenAPI*.yaml" -File

Write-Host "Checking Master_OpenAPI files in $masterDir..." -ForegroundColor Cyan

if ($openApiFiles.Count -eq 0) {
    Write-Host "ERROR: No Master_OpenAPI.yaml file found in $masterDir" -ForegroundColor Red
    exit 1
}

if ($openApiFiles.Count -gt 1) {
    Write-Host "ERROR: Multiple Master_OpenAPI files found:" -ForegroundColor Red
    $openApiFiles | ForEach-Object { Write-Host "  - $($_.Name)" -ForegroundColor Yellow }
    Write-Host "Only one Master_OpenAPI.yaml file is allowed in $masterDir" -ForegroundColor Red

    if ($Fix) {
        Write-Host "Fix mode: Moving extra files to legacy/" -ForegroundColor Yellow
        $legacyDir = "registry/legacy"
        if (!(Test-Path $legacyDir)) { New-Item -ItemType Directory -Path $legacyDir | Out-Null }

        $primaryFile = $openApiFiles[0]
        $extraFiles = $openApiFiles[1..($openApiFiles.Count-1)]

        foreach ($file in $extraFiles) {
            $destPath = Join-Path $legacyDir $file.Name
            Move-Item $file.FullName $destPath -Force
            Write-Host "Moved $($file.Name) to legacy/" -ForegroundColor Green
        }
    }

    exit 1
}

Write-Host "SUCCESS: Exactly one Master_OpenAPI.yaml file found: $($openApiFiles[0].Name)" -ForegroundColor Green
exit 0
