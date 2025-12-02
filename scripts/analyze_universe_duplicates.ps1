# Analyze Universe op_uid duplicates
# Wave 2 - T1: جرد وتحليل op_uid المكررة

param(
    [string]$UniverseFile = "registry/master/Master_OPERATIONS_UNIVERSE_normalized.csv",
    [string]$OutputFile = "reports/universe/universe_opuid_duplicates.csv"
)

Write-Host "============================================================"
Write-Host "  BThwani - Universe op_uid Duplicates Analysis"
Write-Host "  Wave 2 - T1: جرد وتحليل op_uid المكررة"
Write-Host "  Time: $(Get-Date)"
Write-Host "============================================================"

# إنشاء مجلد التقارير إذا لم يكن موجوداً
$reportsDir = Split-Path $OutputFile -Parent
if (-not (Test-Path $reportsDir)) {
    New-Item -ItemType Directory -Path $reportsDir -Force | Out-Null
    Write-Host "Created reports directory: $reportsDir"
}

# قراءة ملف الكون
if (-not (Test-Path $UniverseFile)) {
    Write-Error "Universe file not found: $UniverseFile"
    exit 1
}

Write-Host "Reading universe file: $UniverseFile"

# قراءة CSV مع دعم Unicode
$universeData = Import-Csv -Path $UniverseFile -Encoding UTF8

Write-Host "Loaded $($universeData.Count) operations from universe"

# تجميع البيانات حسب op_uid
$groupedByOpUid = $universeData | Group-Object -Property op_uid

Write-Host "Analyzing op_uid duplicates..."

# إيجاد op_uid المكررة (التي لها أكثر من صف واحد)
$duplicates = $groupedByOpUid | Where-Object { $_.Count -gt 1 }

Write-Host "Found $($duplicates.Count) duplicated op_uid entries"

# إعداد تقرير المكررة
$duplicateReport = @()

foreach ($group in $duplicates) {
    $opUid = $group.Name
    $entries = $group.Group

    Write-Host "Processing duplicate op_uid: $opUid ($($entries.Count) entries)"

    # تحليل الاختلافات بين الصفوف
    $serviceCodes = $entries | Select-Object -ExpandProperty service_code -Unique
    $httpMethods = $entries | Select-Object -ExpandProperty http_method -Unique
    $paths = $entries | Select-Object -ExpandProperty path_or_route -Unique
    $surfaceIds = $entries | Select-Object -ExpandProperty surface_id -Unique
    $sources = $entries | Select-Object -ExpandProperty source_file -Unique
    $categories = $entries | Select-Object -ExpandProperty category -Unique

    # إنشاء صف للتقرير
    $reportEntry = [PSCustomObject]@{
        op_uid = $opUid
        entry_count = $entries.Count
        service_codes = ($serviceCodes -join "; ")
        http_methods = ($httpMethods -join "; ")
        paths = ($paths -join "; ")
        surface_ids = ($surfaceIds -join "; ")
        source_files = ($sources -join "; ")
        categories = ($categories -join "; ")
        has_service_conflict = ($serviceCodes.Count -gt 1)
        has_method_conflict = ($httpMethods.Count -gt 1)
        has_path_conflict = ($paths.Count -gt 1)
        has_surface_conflict = ($surfaceIds.Count -gt 1)
        conflict_resolved = "false"
    }

    $duplicateReport += $reportEntry

    # إضافة تفاصيل كل صف
    for ($i = 0; $i -lt $entries.Count; $i++) {
        $entry = $entries[$i]
        $detailEntry = [PSCustomObject]@{
            op_uid = "$opUid [ENTRY $($i+1)]"
            entry_count = ""
            service_codes = $entry.service_code
            http_methods = $entry.http_method
            paths = $entry.path_or_route
            surface_ids = $entry.surface_id
            source_files = $entry.source_file
            categories = $entry.category
            has_service_conflict = ""
            has_method_conflict = ""
            has_path_conflict = ""
            has_surface_conflict = ""
            conflict_resolved = ""
        }
        $duplicateReport += $detailEntry
    }

    # فاصل بين المجموعات
    $separatorEntry = [PSCustomObject]@{
        op_uid = "---"
        entry_count = ""
        service_codes = ""
        http_methods = ""
        paths = ""
        surface_ids = ""
        source_files = ""
        categories = ""
        has_service_conflict = ""
        has_method_conflict = ""
        has_path_conflict = ""
        has_surface_conflict = ""
        conflict_resolved = ""
    }
    $duplicateReport += $separatorEntry
}

# حفظ التقرير
Write-Host "Saving duplicate report to: $OutputFile"
$duplicateReport | Export-Csv -Path $OutputFile -NoTypeInformation -Encoding UTF8

# إنشاء ملخص
$conflictSummary = $duplicateReport | Where-Object { $_.op_uid -notmatch "\[ENTRY|\-\-\-" -and $_.op_uid -ne "---" }

$serviceConflicts = ($conflictSummary | Where-Object { $_.has_service_conflict -eq $true }).Count
$methodConflicts = ($conflictSummary | Where-Object { $_.has_method_conflict -eq $true }).Count
$pathConflicts = ($conflictSummary | Where-Object { $_.has_path_conflict -eq $true }).Count
$surfaceConflicts = ($conflictSummary | Where-Object { $_.has_surface_conflict -eq $true }).Count

Write-Host ""
Write-Host "📊 DUPLICATE ANALYSIS SUMMARY:"
Write-Host "=============================="
Write-Host "Total duplicated op_uid groups: $($duplicates.Count)"
Write-Host "Total duplicate entries: $($universeData.Count - ($groupedByOpUid | Where-Object { $_.Count -eq 1 }).Count)"
Write-Host ""
Write-Host "Conflict Analysis:"
Write-Host "- Service code conflicts: $serviceConflicts groups"
Write-Host "- HTTP method conflicts: $methodConflicts groups"
Write-Host "- Path conflicts: $pathConflicts groups"
Write-Host "- Surface ID conflicts: $surfaceConflicts groups"

Write-Host ""
Write-Host "✅ Report saved successfully: $OutputFile"
Write-Host "   Contains detailed analysis of all $($duplicates.Count) duplicated op_uid groups"

Write-Host ""
Write-Host "============================================================"
Write-Host " Wave 2-T1: op_uid duplicates analysis completed"
Write-Host "============================================================"
