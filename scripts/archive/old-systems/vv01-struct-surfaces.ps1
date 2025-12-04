[CmdletBinding()]
param(
  [string]$RepoRoot = $(Get-Location)
)

$ErrorActionPreference = "Stop"

$RepoRoot = (Resolve-Path $RepoRoot).Path

Write-Host "============================================================"
Write-Host "  BThwani - vv01 Surfaces Struct Catalog"
Write-Host "  RepoRoot: $RepoRoot"
Write-Host "  Time    : $(Get-Date)"
Write-Host "============================================================"

$reportsDir = Join-Path $RepoRoot "reports"
if (-not (Test-Path $reportsDir)) {
  New-Item -Path $reportsDir -ItemType Directory -Force | Out-Null
}

$catalogPath = Join-Path $reportsDir "surfaces_catalog.csv"

$surfaces = @()

function Add-Surface {
  param(
    [string]$SurfaceCode,
    [string]$SurfaceType,
    [string]$RelPath,
    [string]$PackageName,
    [string]$PackageVersion
  )

  $script:surfaces += [PSCustomObject]@{
    SurfaceCode    = $SurfaceCode
    SurfaceType    = $SurfaceType
    RelPath        = $RelPath
    PackageName    = $PackageName
    PackageVersion = $PackageVersion
    ServiceScope   = "PLACEHOLDER"   # نضبطها لاحقًا لكل سطح
    IsPrimary      = "PLACEHOLDER"   # نحدد السطح الأساسي لاحقًا (مثلاً APP-USER, WEB-WEBAPP...)
  }
}

Write-Host "------------------------------------------------------------"
Write-Host "[STRUCT] Apps (mobile)"
Write-Host "------------------------------------------------------------"

$appsRoot = Join-Path $RepoRoot "apps"
if (Test-Path $appsRoot) {
  Get-ChildItem $appsRoot -Directory | ForEach-Object {
    $pkgPath = Join-Path $_.FullName "package.json"
    if (Test-Path $pkgPath) {
      $pkg = Get-Content $pkgPath -Raw | ConvertFrom-Json
      $rel = $_.FullName.Substring($RepoRoot.Length).TrimStart('\')
      $code = ("APP-" + $_.Name).ToUpper()
      Add-Surface -SurfaceCode $code -SurfaceType "mobile_app" -RelPath $rel `
        -PackageName $pkg.name -PackageVersion $pkg.version
      Write-Host "  [+] $code ($rel)"
    }
  }
} else {
  Write-Host "apps/ not found, skipping." -ForegroundColor Yellow
}

Write-Host "------------------------------------------------------------"
Write-Host "[STRUCT] Web surfaces"
Write-Host "------------------------------------------------------------"

$webRoot = Join-Path $RepoRoot "web"
if (Test-Path $webRoot) {
  Get-ChildItem $webRoot -Directory | ForEach-Object {
    $pkgPath = Join-Path $_.FullName "package.json"
    if (Test-Path $pkgPath) {
      $pkg = Get-Content $pkgPath -Raw | ConvertFrom-Json
      $rel = $_.FullName.Substring($RepoRoot.Length).TrimStart('\')
      $code = ("WEB-" + $_.Name).ToUpper()
      Add-Surface -SurfaceCode $code -SurfaceType "web_app" -RelPath $rel `
        -PackageName $pkg.name -PackageVersion $pkg.version
      Write-Host "  [+] $code ($rel)"
    }
  }
} else {
  Write-Host "web/ not found, skipping." -ForegroundColor Yellow
}

Write-Host "------------------------------------------------------------"
Write-Host "[STRUCT] Dashboards"
Write-Host "------------------------------------------------------------"

$dashRoot = Join-Path $RepoRoot "dashboards"
if (Test-Path $dashRoot) {
  Get-ChildItem $dashRoot -Directory | ForEach-Object {
    $pkgPath = Join-Path $_.FullName "package.json"
    if (Test-Path $pkgPath) {
      $pkg = Get-Content $pkgPath -Raw | ConvertFrom-Json
      $rel = $_.FullName.Substring($RepoRoot.Length).TrimStart('\')
      $suffix = ($_.Name -replace '^dash-','')
      $code = ("DASH-" + $suffix).ToUpper()
      Add-Surface -SurfaceCode $code -SurfaceType "dashboard" -RelPath $rel `
        -PackageName $pkg.name -PackageVersion $pkg.version
      Write-Host "  [+] $code ($rel)"
    }
  }
} else {
  Write-Host "dashboards/ not found, skipping." -ForegroundColor Yellow
}

if ($surfaces.Count -eq 0) {
  Write-Host "No surfaces detected under apps/, web/, dashboards/." -ForegroundColor Yellow
  exit 0
}

$surfaces |
  Sort-Object SurfaceCode |
  Export-Csv -Path $catalogPath -NoTypeInformation -Encoding UTF8

Write-Host ""
Write-Host "Surfaces catalog written to:"
Write-Host "  $catalogPath"
Write-Host "Edit ServiceScope / IsPrimary columns manually as needed."
