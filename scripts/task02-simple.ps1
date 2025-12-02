# Task-02: Simple and Fast

$varsFile = "registry/master-ops/Master_RUNTIME_VARS_CATALOG.csv"

Write-Host "`nTask-02: Enriching Runtime Vars..." -ForegroundColor Cyan

# قراءة
$content = Get-Content $varsFile -Raw -Encoding UTF8
$lines = $content -split "`n" | Where-Object { $_.Trim() }

# التحقق
if ($lines[0] -like '*description*') {
    Write-Host "Already enriched - skipping" -ForegroundColor Yellow
    exit 0
}

Write-Host "Processing $($lines.Count - 1) vars..." -ForegroundColor Green

# Header جديد
$output = @('"key","description","service","type","default_value","required","source_file"')

# معالجة
for ($i = 1; $i -lt $lines.Count; $i++) {
    $key = $lines[$i] -replace '"',''
    if (-not $key -or $key -eq 'key') { continue }
    
    $service = 'COMMON'
    if ($key -like 'VAR_AMN_*') { $service = 'AMN' }
    elseif ($key -like 'VAR_ARB_*') { $service = 'ARB' }
    elseif ($key -like 'VAR_DSH_*') { $service = 'DSH' }
    elseif ($key -like 'VAR_ESF_*') { $service = 'ESF' }
    elseif ($key -like 'VAR_KNZ_*') { $service = 'KNZ' }
    elseif ($key -like 'VAR_KWD_*') { $service = 'KWD' }
    elseif ($key -like 'VAR_MRF_*') { $service = 'MRF' }
    elseif ($key -like 'VAR_SND_*') { $service = 'SND' }
    elseif ($key -like 'VAR_WLT_*') { $service = 'WLT' }
    elseif ($key -like 'VAR_FIN_*') { $service = 'FIN' }
    elseif ($key -like 'VAR_HR_*') { $service = 'HR' }
    elseif ($key -like 'VAR_APP_*') { $service = 'APP' }
    
    $type = 'string'
    $default = ''
    
    if ($key -like '*_ENABLED' -or $key -like '*_REQUIRED') {
        $type = 'boolean'
        $default = 'false'
    } elseif ($key -like '*_RATE*' -or $key -like '*_FEE*' -or $key -like '*_MINUTES*' -or $key -like '*_SECONDS*' -or $key -like '*_COUNT*' -or $key -like '*_SIZE*' -or $key -like '*_MAX*' -or $key -like '*_MIN*' -or $key -like '*_PCT*') {
        $type = 'number'
        $default = '0'
    } elseif ($key -like '*_IDS' -or $key -like '*_LIST*' -or $key -like '*_REGIONS*') {
        $type = 'array'
        $default = '[]'
    }
    
    $desc = 'Configuration variable'
    $sourceFile = "services/srv-$($service.ToLower())/src/config"
    
    $output += """$key"",""$desc"",""$service"",""$type"",""$default"",""false"",""$sourceFile"""
}

# حفظ
$output -join "`n" | Out-File -FilePath $varsFile -Encoding UTF8 -NoNewline

Write-Host "✅ Enriched $($output.Count - 1) vars" -ForegroundColor Green
Write-Host "✅ Saved: $varsFile`n" -ForegroundColor Green

