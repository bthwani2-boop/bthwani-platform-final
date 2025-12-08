# ======================================================
# External OpenAPI Source Analysis
# ======================================================
# تحليل شامل لمصدر OpenAPI الخارجي
# استخراج جميع العمليات والمسارات والبيانات
# ======================================================

param(
    [Parameter(Mandatory = $true)]
    [string]$SourcePath,
    
    [Parameter(Mandatory = $false)]
    [string]$OutputPath
)

function Invoke-AnalyzeExternalOpenAPISource {
    param(
        [string]$SourcePath,
        [string]$OutputPath
    )
    
    Write-Host ""
    Write-Host "==================================================" -ForegroundColor Cyan
    Write-Host " External OpenAPI Source Analysis" -ForegroundColor Cyan
    Write-Host " تحليل شامل لمصدر OpenAPI الخارجي" -ForegroundColor Cyan
    Write-Host "==================================================" -ForegroundColor Cyan
    Write-Host ""
    
    if (-not (Test-Path $SourcePath)) {
        Write-Host "ERROR: Source path not found: $SourcePath" -ForegroundColor Red
        return $null
    }
    
    $analysis = @{
        timestamp = (Get-Date).ToString("o")
        sourcePath = $SourcePath
        masterOpenAPI = @{}
        services = @{}
        summary = @{}
        extractableData = @{}
    }
    
    # ======================================================
    # 1. تحليل Master_OpenAPI.yaml
    # ======================================================
    Write-Host "[1] Analyzing Master_OpenAPI.yaml..." -ForegroundColor Cyan
    
    $masterPath = Join-Path $SourcePath "Master_OpenAPI.yaml"
    if (Test-Path $masterPath) {
        try {
            # قراءة الملف وتحليله
            $masterContent = Get-Content $masterPath -Raw
            
            # استخراج معلومات أساسية
            $masterInfo = @{
                fileSize = (Get-Item $masterPath).Length
                lineCount = (Get-Content $masterPath).Count
            }
            
            # استخراج جميع المسارات
            $paths = @()
            $pathPattern = '(?m)^\s+(/[^:]+):'
            $pathMatches = [regex]::Matches($masterContent, $pathPattern)
            foreach ($match in $pathMatches) {
                $path = $match.Groups[1].Value.Trim()
                if ($path -notin $paths) {
                    $paths += $path
                }
            }
            
            # استخراج جميع العمليات (operationId)
            $operations = @()
            $operationPattern = '(?m)^\s+operationId:\s*(.+)'
            $operationMatches = [regex]::Matches($masterContent, $operationPattern)
            foreach ($match in $operationMatches) {
                $operationId = $match.Groups[1].Value.Trim()
                if ($operationId -notin $operations) {
                    $operations += $operationId
                }
            }
            
            # استخراج HTTP Methods لكل مسار
            $methods = @("get", "post", "put", "patch", "delete", "head", "options")
            $pathMethods = @{}
            foreach ($path in $paths) {
                $pathMethods[$path] = @()
                foreach ($method in $methods) {
                    $methodPattern = "(?m)^\s+$path`:\s*\r?\n\s+$method`:"
                    if ([regex]::IsMatch($masterContent, $methodPattern)) {
                        $pathMethods[$path] += $method.ToUpper()
                    }
                }
            }
            
            # استخراج Tags
            $tags = @()
            $tagPattern = '(?m)^\s+tags:\s*\r?\n\s+-\s+(.+)'
            $tagMatches = [regex]::Matches($masterContent, $tagPattern)
            foreach ($match in $tagMatches) {
                $tag = $match.Groups[1].Value.Trim()
                if ($tag -notin $tags) {
                    $tags += $tag
                }
            }
            
            # استخراج Schemas
            $schemas = @()
            $schemaPattern = '(?m)^\s+(\w+):\s*$'
            $componentsMatch = [regex]::Match($masterContent, '(?s)components:\s*schemas:\s*(.+?)(?=\s+\w+:|$)')
            if ($componentsMatch.Success) {
                $schemasContent = $componentsMatch.Groups[1].Value
                $schemaMatches = [regex]::Matches($schemasContent, '(?m)^\s+(\w+):')
                foreach ($match in $schemaMatches) {
                    $schema = $match.Groups[1].Value.Trim()
                    if ($schema -notin $schemas) {
                        $schemas += $schema
                    }
                }
            }
            
            # تحليل حسب الخدمة (من operationId prefix)
            $serviceOperations = @{}
            foreach ($operation in $operations) {
                $parts = $operation -split '_'
                if ($parts.Count -gt 0) {
                    $serviceCode = $parts[0]
                    if (-not $serviceOperations.ContainsKey($serviceCode)) {
                        $serviceOperations[$serviceCode] = @()
                    }
                    $serviceOperations[$serviceCode] += $operation
                }
            }
            
            $analysis.masterOpenAPI = @{
                fileInfo = $masterInfo
                totalPaths = $paths.Count
                totalOperations = $operations.Count
                totalSchemas = $schemas.Count
                totalTags = $tags.Count
                paths = $paths
                operations = $operations
                pathMethods = $pathMethods
                tags = $tags
                schemas = $schemas
                serviceOperations = $serviceOperations
            }
            
            Write-Host "  ✅ Master OpenAPI analyzed" -ForegroundColor Green
            Write-Host "     Paths: $($paths.Count), Operations: $($operations.Count)" -ForegroundColor Gray
            Write-Host "     Schemas: $($schemas.Count), Tags: $($tags.Count)" -ForegroundColor Gray
            Write-Host "     Services: $($serviceOperations.Keys.Count)" -ForegroundColor Gray
            
        } catch {
            Write-Host "  ❌ Error analyzing Master OpenAPI: $_" -ForegroundColor Red
            $analysis.masterOpenAPI.error = $_.ToString()
        }
    } else {
        Write-Host "  ⚠️  Master_OpenAPI.yaml not found" -ForegroundColor Yellow
    }
    
    Write-Host ""
    
    # ======================================================
    # 2. تحليل ملفات الخدمات
    # ======================================================
    Write-Host "[2] Analyzing Service OpenAPI Files..." -ForegroundColor Cyan
    
    $servicesPath = Join-Path $SourcePath "services"
    if (Test-Path $servicesPath) {
        $serviceDirs = Get-ChildItem $servicesPath -Directory
        
        foreach ($serviceDir in $serviceDirs) {
            $serviceCode = $serviceDir.Name
            Write-Host "  Analyzing service: $serviceCode..." -ForegroundColor Yellow
            
            $serviceAnalysis = @{
                serviceCode = $serviceCode
                files = @()
                operations = @()
                paths = @()
                schemas = @()
            }
            
            # البحث عن ملفات openapi.yaml
            $openapiFiles = Get-ChildItem $serviceDir.FullName -Filter "*.yaml" -Recurse
            
            foreach ($file in $openapiFiles) {
                try {
                    $fileContent = Get-Content $file.FullName -Raw
                    $fileInfo = @{
                        fileName = $file.Name
                        filePath = $file.FullName.Replace($SourcePath, "").TrimStart('\', '/')
                        fileSize = $file.Length
                        lineCount = (Get-Content $file.FullName).Count
                    }
                    
                    # استخراج operations
                    $ops = @()
                    $opMatches = [regex]::Matches($fileContent, '(?m)^\s+operationId:\s*(.+)')
                    foreach ($match in $opMatches) {
                        $op = $match.Groups[1].Value.Trim()
                        $ops += $op
                    }
                    
                    # استخراج paths
                    $ps = @()
                    $pMatches = [regex]::Matches($fileContent, '(?m)^\s+(/[^:]+):')
                    foreach ($match in $pMatches) {
                        $p = $match.Groups[1].Value.Trim()
                        if ($p -notin $ps) {
                            $ps += $p
                        }
                    }
                    
                    # استخراج schemas
                    $scs = @()
                    $componentsMatch = [regex]::Match($fileContent, '(?s)components:\s*schemas:\s*(.+?)(?=\s+\w+:|$)')
                    if ($componentsMatch.Success) {
                        $scsContent = $componentsMatch.Groups[1].Value
                        $scMatches = [regex]::Matches($scsContent, '(?m)^\s+(\w+):')
                        foreach ($match in $scMatches) {
                            $sc = $match.Groups[1].Value.Trim()
                            if ($sc -notin $scs) {
                                $scs += $sc
                            }
                        }
                    }
                    
                    $fileInfo.operations = $ops
                    $fileInfo.paths = $ps
                    $fileInfo.schemas = $scs
                    
                    $serviceAnalysis.files += $fileInfo
                    $serviceAnalysis.operations += $ops
                    $serviceAnalysis.paths += $ps
                    $serviceAnalysis.schemas += $scs
                    
                } catch {
                    Write-Host "    ⚠️  Error reading $($file.Name): $_" -ForegroundColor Yellow
                }
            }
            
            # إزالة التكرارات
            $serviceAnalysis.operations = $serviceAnalysis.operations | Select-Object -Unique
            $serviceAnalysis.paths = $serviceAnalysis.paths | Select-Object -Unique
            $serviceAnalysis.schemas = $serviceAnalysis.schemas | Select-Object -Unique
            
            $analysis.services[$serviceCode] = $serviceAnalysis
            
            Write-Host "    ✅ $serviceCode: $($serviceAnalysis.files.Count) files, $($serviceAnalysis.operations.Count) operations" -ForegroundColor Green
        }
    } else {
        Write-Host "  ⚠️  services directory not found" -ForegroundColor Yellow
    }
    
    Write-Host ""
    
    # ======================================================
    # 3. ملخص شامل
    # ======================================================
    Write-Host "[3] Generating Summary..." -ForegroundColor Cyan
    
    $totalServiceFiles = 0
    $totalServiceOperations = 0
    $totalServicePaths = 0
    $totalServiceSchemas = 0
    
    foreach ($serviceCode in $analysis.services.Keys) {
        $service = $analysis.services[$serviceCode]
        $totalServiceFiles += $service.files.Count
        $totalServiceOperations += $service.operations.Count
        $totalServicePaths += $service.paths.Count
        $totalServiceSchemas += $service.schemas.Count
    }
    
    $analysis.summary = @{
        masterOpenAPI = @{
            paths = $analysis.masterOpenAPI.totalPaths
            operations = $analysis.masterOpenAPI.totalOperations
            schemas = $analysis.masterOpenAPI.totalSchemas
            tags = $analysis.masterOpenAPI.totalTags
            services = $analysis.masterOpenAPI.serviceOperations.Keys.Count
        }
        serviceFiles = @{
            totalFiles = $totalServiceFiles
            totalOperations = $totalServiceOperations
            totalPaths = $totalServicePaths
            totalSchemas = $totalServiceSchemas
            servicesCount = $analysis.services.Keys.Count
        }
        services = $analysis.services.Keys | Sort-Object
    }
    
    Write-Host "  ✅ Summary generated" -ForegroundColor Green
    Write-Host ""
    
    # ======================================================
    # 4. تحديد البيانات القابلة للاستخراج
    # ======================================================
    Write-Host "[4] Identifying Extractable Data..." -ForegroundColor Cyan
    
    $extractable = @{
        operations = @{
            description = "جميع العمليات (operations) مع operationId"
            count = $analysis.masterOpenAPI.totalOperations
            format = "JSON/CSV"
            fields = @("operationId", "path", "method", "summary", "description", "tags", "parameters", "requestBody", "responses")
        }
        paths = @{
            description = "جميع المسارات (paths) مع HTTP methods"
            count = $analysis.masterOpenAPI.totalPaths
            format = "JSON/CSV"
            fields = @("path", "methods", "operations", "parameters")
        }
        schemas = @{
            description = "جميع Schemas (نماذج البيانات)"
            count = $analysis.masterOpenAPI.totalSchemas
            format = "JSON/TypeScript"
            fields = @("schemaName", "properties", "required", "type", "description")
        }
        serviceMapping = @{
            description = "ربط العمليات بالخدمات"
            count = $analysis.masterOpenAPI.serviceOperations.Keys.Count
            format = "JSON"
            fields = @("serviceCode", "operations", "paths", "schemas")
        }
        tags = @{
            description = "جميع Tags (تصنيفات)"
            count = $analysis.masterOpenAPI.totalTags
            format = "JSON/CSV"
            fields = @("tag", "operations", "paths")
        }
        apiContracts = @{
            description = "عقود API كاملة لكل خدمة"
            count = $analysis.services.Keys.Count
            format = "OpenAPI YAML"
            fields = @("serviceCode", "openapiSpec", "operations", "schemas")
        }
        typeDefinitions = @{
            description = "تعريفات الأنواع (TypeScript types)"
            count = $analysis.masterOpenAPI.totalSchemas
            format = "TypeScript"
            fields = @("typeName", "properties", "required", "description")
        }
        clientCode = @{
            description = "كود API clients (TypeScript/JavaScript)"
            count = $analysis.masterOpenAPI.serviceOperations.Keys.Count
            format = "TypeScript"
            fields = @("serviceCode", "clientClass", "methods", "types")
        }
        documentation = @{
            description = "توثيق API (Markdown/HTML)"
            count = $analysis.masterOpenAPI.totalOperations
            format = "Markdown"
            fields = @("operationId", "summary", "description", "examples", "parameters")
        }
        testScenarios = @{
            description = "سيناريوهات اختبار (من descriptions)"
            count = $analysis.masterOpenAPI.totalOperations
            format = "JSON/YAML"
            fields = @("operationId", "testCases", "edgeCases", "expectedResponses")
        }
    }
    
    $analysis.extractableData = $extractable
    
    Write-Host "  ✅ Extractable data identified" -ForegroundColor Green
    Write-Host ""
    Write-Host "  Extractable Items:" -ForegroundColor Yellow
    foreach ($key in $extractable.Keys) {
        $item = $extractable[$key]
        Write-Host "    - $key`: $($item.count) items ($($item.format))" -ForegroundColor Gray
    }
    Write-Host ""
    
    # ======================================================
    # 5. حفظ التقرير
    # ======================================================
    if ($OutputPath) {
        Write-Host "[5] Saving Analysis Report..." -ForegroundColor Cyan
        
        $reportPath = Join-Path $OutputPath "external-openapi-analysis.json"
        $analysis | ConvertTo-Json -Depth 20 | Out-File $reportPath -Encoding UTF8
        
        Write-Host "  ✅ Report saved to: $reportPath" -ForegroundColor Green
        Write-Host ""
    }
    
    # ======================================================
    # 6. عرض الملخص النهائي
    # ======================================================
    Write-Host "==================================================" -ForegroundColor Cyan
    Write-Host " Analysis Summary" -ForegroundColor Cyan
    Write-Host "==================================================" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "Master OpenAPI:" -ForegroundColor White
    Write-Host "  - Paths: $($analysis.summary.masterOpenAPI.paths)" -ForegroundColor Gray
    Write-Host "  - Operations: $($analysis.summary.masterOpenAPI.operations)" -ForegroundColor Gray
    Write-Host "  - Schemas: $($analysis.summary.masterOpenAPI.schemas)" -ForegroundColor Gray
    Write-Host "  - Tags: $($analysis.summary.masterOpenAPI.tags)" -ForegroundColor Gray
    Write-Host "  - Services: $($analysis.summary.masterOpenAPI.services)" -ForegroundColor Gray
    Write-Host ""
    Write-Host "Service Files:" -ForegroundColor White
    Write-Host "  - Total Files: $($analysis.summary.serviceFiles.totalFiles)" -ForegroundColor Gray
    Write-Host "  - Total Operations: $($analysis.summary.serviceFiles.totalOperations)" -ForegroundColor Gray
    Write-Host "  - Total Paths: $($analysis.summary.serviceFiles.totalPaths)" -ForegroundColor Gray
    Write-Host "  - Total Schemas: $($analysis.summary.serviceFiles.totalSchemas)" -ForegroundColor Gray
    Write-Host "  - Services: $($analysis.summary.serviceFiles.servicesCount)" -ForegroundColor Gray
    Write-Host ""
    Write-Host "Services Found:" -ForegroundColor White
    Write-Host "  $($analysis.summary.services -join ', ')" -ForegroundColor Gray
    Write-Host ""
    
    return $analysis
}

# تنفيذ التحليل
$result = Invoke-AnalyzeExternalOpenAPISource -SourcePath $SourcePath -OutputPath $OutputPath

if ($result) {
    Write-Host "✅ Analysis completed successfully" -ForegroundColor Green
} else {
    Write-Host "❌ Analysis failed" -ForegroundColor Red
    exit 1
}
