# سكريبت تحديث ملفات OpenAPI بالعمليات الجديدة

$universePath = "registry/master/Master_OPERATIONS_UNIVERSE.csv"
$missingOasPath = "missing_oas_operations.csv"

# قراءة العمليات المصنفة من missing_oas_operations
$classifiedOps = Import-Csv $missingOasPath | Where-Object { $_.ServiceTag -ne "UNKNOWN" }

# تجميع العمليات حسب الخدمة
$opsByService = @{}
foreach ($op in $classifiedOps) {
    $service = $op.ServiceTag
    if (-not $opsByService.ContainsKey($service)) {
        $opsByService[$service] = @()
    }
    $opsByService[$service] += $op
}

# تحديث ملفات OpenAPI لكل خدمة
foreach ($service in $opsByService.Keys) {
    $ops = $opsByService[$service]
    $openapiPath = "oas/services/$($service.ToLower())/openapi.yaml"

    if (Test-Path $openapiPath) {
        Write-Host "Updating OpenAPI for service $service ($($ops.Count) operations)"

        # إنشاء محتوى OpenAPI للعمليات الجديدة
        $newPaths = @()
        foreach ($op in $ops) {
            $method = $op.Method.ToLower()
            $path = $op.Path
            $operationId = $op.OperationId
            $summary = $op.Summary

            $pathContent = @"
  $($method):
    summary: "$summary"
    operationId: "$operationId"
    tags:
      - "$service"
    responses:
      '200':
        description: "Success"
      '400':
        description: "Bad Request"
      '500':
        description: "Internal Server Error"
"@

            $newPaths += "  '$path':"
            $newPaths += $pathContent
        }

        # قراءة الملف الحالي
        $content = Get-Content $openapiPath -Raw

        # إضافة المسارات الجديدة (تبسيط - إضافة في نهاية paths)
        $updatedContent = $content
        if ($newPaths.Count -gt 0) {
            $pathsSection = $newPaths -join "`n"
            # إضافة قبل components أو نهاية الملف
            if ($updatedContent -match "components:") {
                $updatedContent = $updatedContent -replace "components:", "paths:`n$pathsSection`ncomponents:"
            } else {
                $updatedContent += "`npaths:`n$pathsSection"
            }
        }

        # حفظ الملف المحدث
        $updatedContent | Set-Content $openapiPath -Encoding UTF8

        Write-Host "Updated $openapiPath with $($ops.Count) new operations"
    } else {
        Write-Host "OpenAPI file not found for service $service at $openapiPath"
    }
}

Write-Host "OpenAPI update process completed"
