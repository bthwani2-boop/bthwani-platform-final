# Task-02: إثراء Master_RUNTIME_VARS بسرعة

$varsFile = "registry/master-ops/Master_RUNTIME_VARS_CATALOG.csv"

Write-Host "`n📋 Task-02: إثراء Master_RUNTIME_VARS..." -ForegroundColor Cyan

# قراءة الملف
$lines = Get-Content $varsFile
$header = $lines[0]

# التحقق إذا كان مُثرى مسبقًا
if ($header -like '*description*') {
    Write-Host "⚠️  الملف مُثرى مسبقًا - تم التخطي" -ForegroundColor Yellow
    exit 0
}

Write-Host "✓ قراءة $($lines.Count - 1) متغير" -ForegroundColor Green

# إنشاء header جديد
$newHeader = '"key","description","service","type","default_value","required","source_file"'
$newLines = @($newHeader)

# معالجة كل سطر
for ($i = 1; $i -lt $lines.Count; $i++) {
    $key = $lines[$i] -replace '^"|"$',''
    if (-not $key -or $key -eq 'key') { continue }
    
    # Extract service
    if ($key -match '^VAR_([A-Z]+)_') {
        $service = $matches[1]
    } else {
        $service = 'COMMON'
    }
    
    # Determine type
    $type = 'string'
    $defaultValue = ''
    
    if ($key -like '*_ENABLED' -or $key -like '*_REQUIRED') {
        $type = 'boolean'
        $defaultValue = 'false'
    } elseif ($key -like '*_RATE*' -or $key -like '*_FEE*' -or $key -like '*_FARE*' -or
              $key -like '*_TIMEOUT*' -or $key -like '*_MINUTES*' -or $key -like '*_HOURS*' -or
              $key -like '*_SECONDS*' -or $key -like '*_COUNT*' -or $key -like '*_SIZE*' -or
              $key -like '*_MAX*' -or $key -like '*_MIN*' -or $key -like '*_PCT*' -or
              $key -like '*_AGE*' -or $key -like '*_RADIUS*' -or $key -like '*_DURATION*' -or
              $key -like '*_LIMIT*' -or $key -like '*_THRESHOLD*' -or $key -like '*_HOUR*') {
        $type = 'number'
        $defaultValue = '0'
    } elseif ($key -like '*_IDS' -or $key -like '*_LIST*' -or $key -like '*_REGIONS*') {
        $type = 'array'
        $defaultValue = '[]'
    }
    
    # Generate description
    $description = "Configuration variable"
    if ($key -like '*_BASE_FARE*') { $description = 'Base fare for service' }
    elseif ($key -like '*_PER_MIN_RATE*') { $description = 'Rate charged per minute' }
    elseif ($key -like '*_MIN_FARE*') { $description = 'Minimum fare amount' }
    elseif ($key -like '*_SLAB_*') { $description = 'Distance slab pricing rate' }
    elseif ($key -like '*_NIGHT_SURCHARGE*') { $description = 'Night time surcharge percentage' }
    elseif ($key -like '*_CANCEL_FEE*') { $description = 'Cancellation fee amount' }
    elseif ($key -like '*_SOS_*') { $description = 'SOS emergency configuration' }
    elseif ($key -like '*_NEGOTIATION_*') { $description = 'Negotiation feature configuration' }
    
    # Source file
    $sourceFile = if ($service -ne 'COMMON') {
        "services/srv-$($service.ToLower())/src/config/$($service.ToLower()).config.ts"
    } else {
        'config/common.ts'
    }
    
    $newLine = """$key"",""$description"",""$service"",""$type"",""$defaultValue"",""false"",""$sourceFile"""
    $newLines += $newLine
}

# حفظ الملف
$newLines -join "`n" | Out-File -FilePath $varsFile -Encoding UTF8 -NoNewline
Add-Content -Path $varsFile -Value "`n" -NoNewline -Encoding UTF8

Write-Host "✓ إثراء $($newLines.Count - 1) متغير" -ForegroundColor Green
Write-Host "✓ حفظ الملف: $varsFile`n" -ForegroundColor Green
Write-Host "✅ Task-02 مكتمل!" -ForegroundColor Green

