param(
    [ValidateSet("Preview","Apply")]
    [string]$Mode = "Preview"
)

$repoRoot = Split-Path $PSScriptRoot -Parent
Set-Location $repoRoot

Write-Host "============================================================"
Write-Host "  BThwani - Bootstrap: Fix generic_api_call"
Write-Host "  Mode     : $Mode"
Write-Host "  RepoRoot : $repoRoot"
Write-Host "  Time     : $(Get-Date)"
Write-Host "============================================================"

$oas = Get-ChildItem -Path $repoRoot -Filter "Master_OpenAPI.yaml" -Recurse -ErrorAction SilentlyContinue | Select-Object -First 1

if (-not $oas) {
    Write-Error "لم يتم العثور على أي ملف Master_OpenAPI.yaml في المستودع. تأكد من الاسم أو الامتداد."
    exit 1
}

Write-Host "Using OpenAPI file: $($oas.FullName)"

powershell -ExecutionPolicy Bypass -File ".\scripts\ops-fix-generic-operation-ids.ps1" -Mode $Mode -OpenApiPath $oas.FullName
