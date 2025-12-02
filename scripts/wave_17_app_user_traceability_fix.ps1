param(
    [string]$RepoRoot = "$(Split-Path $PSCommandPath -Parent | Split-Path -Parent)"
)

Write-Host "============================================================"
Write-Host "  Wave 17: إصلاح APP-USER missing traceability"
Write-Host "  RepoRoot : $RepoRoot"
Write-Host "  Time     : $(Get-Date)"
Write-Host "============================================================`n"

$reportDir = Join-Path $RepoRoot "reports"
if (-not (Test-Path $reportDir)) {
    New-Item -ItemType Directory -Path $reportDir -Force | Out-Null
}

# تحميل البيانات
$missingTracePath = Join-Path $RepoRoot "missing_traceability.csv"
$backendAddPath = Join-Path $RepoRoot "backend_trace_additions.csv"
$finalTracesPath = Join-Path $RepoRoot "final_traces.json"

$missingTrace = if (Test-Path $missingTracePath) { Import-Csv $missingTracePath } else { @() }
$backendAdd = if (Test-Path $backendAddPath) { Import-Csv $backendAddPath } else { @() }
$finalTraces = Get-Content $finalTracesPath -Raw | ConvertFrom-Json

Write-Host ("Missing traceability records: {0}" -f $missingTrace.Count)
Write-Host ("Backend additions: {0}" -f $backendAdd.Count)
Write-Host ("Final traces rows: {0}" -f $finalTraces.Count)

# تحليل الشاشات الناقصة في APP-USER
$appUserMissing = $missingTrace | Where-Object { $_.SurfaceId -like 'APP-USER*' }

Write-Host ("APP-USER missing screens: {0}" -f $appUserMissing.Count)

# تصنيف المشاكل
$missingAnalysis = @()

foreach ($record in $appUserMissing) {
    $screenName = $record.ScreenName
    $actionType = $record.ActionType
    $apiCalls = $record.ApiCalls

    $problemType = switch {
        ([string]::IsNullOrWhiteSpace($apiCalls)) { 'NO_API_CALLS' }
        ($apiCalls -like '*AUTO_*') { 'PLACEHOLDER_API' }
        ($screenName -like '*partner*' -or $screenName -like '*store*') { 'WRONG_SURFACE' }
        default { 'MISSING_OPERATION_ID' }
    }

    $suggestedFix = switch ($problemType) {
        'NO_API_CALLS' { 'Add API calls to screen or mark as static content' }
        'PLACEHOLDER_API' { 'Replace AUTO_ placeholders with real operation IDs' }
        'WRONG_SURFACE' { 'Move to APP-PARTNER surface' }
        'MISSING_OPERATION_ID' { 'Map screen actions to existing operation IDs' }
    }

    $missingAnalysis += [PSCustomObject]@{
        screen_name = $screenName
        surface_id = $record.SurfaceId
        action_type = $actionType
        api_calls = $apiCalls
        problem_type = $problemType
        suggested_fix = $suggestedFix
        priority = switch ($problemType) {
            'NO_API_CALLS' { 'LOW' }
            'PLACEHOLDER_API' { 'HIGH' }
            'WRONG_SURFACE' { 'MEDIUM' }
            'MISSING_OPERATION_ID' { 'HIGH' }
        }
    }
}

# تحليل backend additions (AUTO_10xx)
$backendAnalysis = @()

foreach ($record in $backendAdd) {
    $operationId = $record.operation_id
    $screenId = $record.screen_id
    $surfaceId = $record.surface_id

    $backendAnalysis += [PSCustomObject]@{
        operation_id = $operationId
        screen_id = $screenId
        surface_id = $surfaceId
        problem_type = 'AUTO_PLACEHOLDER'
        suggested_operation_id = $operationId -replace '^AUTO_', 'app_user_'
        status = 'NEEDS_MAPPING'
    }
}

# إحصائيات
$highPriority = $missingAnalysis | Where-Object { $_.priority -eq 'HIGH' }
$wrongSurface = $missingAnalysis | Where-Object { $_.problem_type -eq 'WRONG_SURFACE' }
$autoPlaceholders = $backendAnalysis.Count

Write-Host "`nإحصائيات المشاكل:"
Write-Host ("أولوية عالية: {0}" -f $highPriority.Count)
Write-Host ("أسطح خاطئة (يجب نقلها للشريك): {0}" -f $wrongSurface.Count)
Write-Host ("Placeholders تلقائية تحتاج استبدال: {0}" -f $autoPlaceholders)

# كتابة التقارير
$appUserAnalysisPath = Join-Path $reportDir "wave_17_app_user_missing_analysis.csv"
$backendAnalysisPath = Join-Path $reportDir "wave_17_backend_additions_analysis.csv"
$fixPlanPath = Join-Path $reportDir "wave_17_app_user_fix_plan.txt"

$missingAnalysis | Export-Csv $appUserAnalysisPath -NoTypeInformation -Encoding UTF8
$backendAnalysis | Export-Csv $backendAnalysisPath -NoTypeInformation -Encoding UTF8

# خطة الإصلاح
$fixPlan = @"
خطة إصلاح APP-USER Missing Traceability
=======================================

المشاكل المحددة:
- ${highPriority.Count} مشكلة أولوية عالية
- ${wrongSurface.Count} شاشة في سطح خاطئ
- ${autoPlaceholders} placeholder تلقائي

خطوات الإصلاح:

1. إعادة تصنيف الأسطح:
   - نقل الشاشات المتعلقة بالشريك إلى APP-PARTNER
   - التأكد من أن APP-USER يحتوي على عمليات العميل فقط

2. استبدال AUTO_ placeholders:
   - إنشاء operation_id حقيقية لكل شاشة
   - ربطها بالعمليات الموجودة في Universe

3. إضافة operation_id مفقودة:
   - رسم خرائط للشاشات غير المربوطة
   - التأكد من تغطية جميع الوظائف

4. التحقق من التكامل:
   - تشغيل سكريبت الفحص العميق مرة أخرى
   - التأكد من اختفاء الأخطاء
"@

$fixPlan | Out-File $fixPlanPath -Encoding UTF8

Write-Host "`nالتقارير المكتوبة:"
Write-Host "  $appUserAnalysisPath"
Write-Host "  $backendAnalysisPath"
Write-Host "  $fixPlanPath"

Write-Host "`n============================================================"
Write-Host "Wave 17: إكتمل التحليل"
Write-Host "============================================================"
