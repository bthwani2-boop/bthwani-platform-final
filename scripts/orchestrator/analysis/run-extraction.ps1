# استخراج بيانات OpenAPI
$ErrorActionPreference = "Continue"

$base = "c:\Users\b\Documents\GitHub\bthwani-platform"
$source = "$base\ىىىىىىىىىىىىىىىىىىىىىىىىىىى\Master_OpenAPI.yaml"
$out = "$base\registry\orchestrator\extracted"

Write-Host "Source: $source"
Write-Host "Output: $out"

if (-not (Test-Path $source)) {
    Write-Host "ERROR: Source not found" -ForegroundColor Red
    exit 1
}

# إنشاء المجلدات
$dirs = @('operations', 'paths', 'schemas', 'services', 'tags', 'contracts', 'typescript', 'clients', 'docs', 'tests')
foreach ($dir in $dirs) {
    $dirPath = Join-Path $out $dir
    New-Item -ItemType Directory -Force -Path $dirPath | Out-Null
}

# تشغيل Python script
$script = Join-Path $base "scripts\orchestrator\analysis\extract-final.py"
Write-Host "Running: $script"

python $script 2>&1 | ForEach-Object {
    Write-Host $_
}

Write-Host "`nChecking output..."
if (Test-Path "$out\operations\operations.json") {
    $ops = Get-Content "$out\operations\operations.json" | ConvertFrom-Json
    Write-Host "✅ Operations: $($ops.Count)" -ForegroundColor Green
}

if (Test-Path "$out\services\service-mapping.json") {
    $services = Get-Content "$out\services\service-mapping.json" | ConvertFrom-Json
    Write-Host "✅ Services: $($services.PSObject.Properties.Count)" -ForegroundColor Green
}

$files = Get-ChildItem $out -Recurse -File
Write-Host "✅ Total files: $($files.Count)" -ForegroundColor Green
