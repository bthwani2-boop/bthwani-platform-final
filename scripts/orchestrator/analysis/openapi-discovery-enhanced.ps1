# ======================================================
# Enhanced OpenAPI Discovery - Task 1.1.1 & 1.1.2
# ======================================================
# Task 1.1.1: Scan & Index All OpenAPI Files
# Task 1.1.2: Normalize OpenAPI Operations
# ======================================================

function Invoke-EnhancedOpenAPIDiscovery {
    param(
        [Parameter(Mandatory = $true)]
        [string]$RepoRoot,
        
        [Parameter(Mandatory = $false)]
        [string]$ReportsDir
    )
    
    if (-not $ReportsDir) {
        $ReportsDir = Join-Path $RepoRoot "registry" "orchestrator" "reports"
    }
    
    Write-Host "=== Enhanced OpenAPI Discovery ===" -ForegroundColor Cyan
    Write-Host "Task 1.1.1: Scan & Index All OpenAPI Files" -ForegroundColor Yellow
    Write-Host "Task 1.1.2: Normalize OpenAPI Operations" -ForegroundColor Yellow
    
    # ======================================================
    # Task 1.1.1: Scan & Index All OpenAPI Files
    # ======================================================
    
    Write-Host "`n[Task 1.1.1] Starting OpenAPI file discovery..." -ForegroundColor Cyan
    
    # Step 1: Load from FILE_INVENTORY_COMPLETE.json
    $inventoryPath = Join-Path $RepoRoot "registry" "FILE_INVENTORY_COMPLETE.json"
    $inventoryFiles = @()
    
    if (Test-Path $inventoryPath) {
        Write-Host "  Loading from FILE_INVENTORY_COMPLETE.json..." -ForegroundColor Gray
        try {
            $inventoryData = Get-Content $inventoryPath -Raw | ConvertFrom-Json
            # Extract YAML/YML files - FILE_INVENTORY_COMPLETE.json has a "files" array
            $allFiles = @()
            if ($inventoryData.files) {
                $allFiles = $inventoryData.files
            } elseif ($inventoryData -is [Array]) {
                $allFiles = $inventoryData
            } else {
                # Try to find files property
                $inventoryData.PSObject.Properties | ForEach-Object {
                    if ($_.Name -eq 'files' -and $_.Value -is [Array]) {
                        $allFiles = $_.Value
                    }
                }
            }
            
            $inventoryFiles = $allFiles | Where-Object {
                $_.path -match '\.(yaml|yml)$' -and
                $_.path -notmatch '(node_modules|\.git|dist|coverage|legacy|ToBeRemoved)' -and
                $_.path -notmatch 'LEGACY_CANDIDATE|TO_BE_REMOVED_CANDIDATE'
            } | Select-Object -ExpandProperty path
            
            Write-Host "  Found $($inventoryFiles.Count) YAML/YML files in inventory" -ForegroundColor Green
        } catch {
            Write-Warning "  Failed to load inventory: $_"
        }
    } else {
        Write-Warning "  FILE_INVENTORY_COMPLETE.json not found, using filesystem scan only"
    }
    
    # Step 2: Cross-check with filesystem scan
    Write-Host "  Performing filesystem cross-check..." -ForegroundColor Gray
    $filesystemFiles = @()
    
    $searchPaths = @(
        (Join-Path $RepoRoot "contracts"),
        (Join-Path $RepoRoot "services"),
        (Join-Path $RepoRoot "artifacts")
    )
    
    foreach ($searchPath in $searchPaths) {
        if (Test-Path $searchPath) {
            $found = Get-ChildItem -Path $searchPath -Recurse -Include "*.yaml", "*.yml" -ErrorAction SilentlyContinue |
                Where-Object { 
                    $_.FullName -notmatch '(node_modules|\.git|dist|coverage|legacy|ToBeRemoved)' 
                } | Select-Object -ExpandProperty FullName
            
            $filesystemFiles += $found
        }
    }
    
    # Merge and deduplicate
    $allYamlFiles = ($inventoryFiles + $filesystemFiles) | 
        ForEach-Object { 
            if ($_ -notmatch '^[A-Z]:') {
                # Relative path from inventory
                Join-Path $RepoRoot $_
            } else {
                # Absolute path from filesystem
                $_
            }
        } | 
        Select-Object -Unique |
        Where-Object { Test-Path $_ }
    
    Write-Host "  Total unique YAML/YML files: $($allYamlFiles.Count)" -ForegroundColor Green
    
    # Step 3: Detect openapi: signature
    Write-Host "  Detecting openapi: signature..." -ForegroundColor Gray
    $openApiCandidates = @()
    $fileMetadata = @()
    
    foreach ($filePath in $allYamlFiles) {
        try {
            $file = Get-Item $filePath -ErrorAction Stop
            # Read first 50 lines to check for openapi: signature
            $firstLines = Get-Content $filePath -TotalCount 50 -ErrorAction SilentlyContinue
            $contentPreview = $firstLines -join "`n"
            
            $hasOpenApiSignature = $false
            $openApiSpecVersion = $null
            $isOpenAPI3 = $false
            $isOpenAPI2 = $false
            
            if ($contentPreview) {
                if ($contentPreview -match 'openapi:\s*[''"]?(\d+\.\d+\.\d+)[''"]?') {
                    $hasOpenApiSignature = $true
                    $openApiSpecVersion = $Matches[1]
                    $isOpenAPI3 = $openApiSpecVersion -match '^3\.'
                    $isOpenAPI2 = $openApiSpecVersion -match '^2\.'
                } elseif ($contentPreview -match 'swagger:\s*[''"]?(\d+\.\d+)[''"]?') {
                    # OpenAPI 2.0 uses swagger: instead of openapi:
                    $hasOpenApiSignature = $true
                    $openApiSpecVersion = "2.0.$($Matches[1])"
                    $isOpenAPI2 = $true
                }
            }
            
            # Extract version (info.version) from full content if available
            $apiVersion = $null
            if ($hasOpenApiSignature) {
                try {
                    $fullContent = Get-Content $filePath -Raw -ErrorAction SilentlyContinue
                    if ($fullContent) {
                        # Try to extract info.version
                        if ($fullContent -match 'info:\s*\n(?:\s+[^\n]+\n)*\s+version:\s*[''"]([^''"]+)[''"]') {
                            $apiVersion = $Matches[1]
                        } elseif ($fullContent -match 'info:\s*\{[^}]*version:\s*[''"]([^''"]+)[''"]') {
                            $apiVersion = $Matches[1]
                        } elseif ($fullContent -match 'version:\s*[''"]([^''"]+)[''"]') {
                            # Fallback: any version field
                            $apiVersion = $Matches[1]
                        }
                    }
                } catch {
                    # Version extraction failed, continue
                }
            }
            
            # Calculate hash
            $hash = $null
            try {
                $fileBytes = [System.IO.File]::ReadAllBytes($filePath)
                $sha256 = [System.Security.Cryptography.SHA256]::Create()
                $hashBytes = $sha256.ComputeHash($fileBytes)
                $hash = [System.BitConverter]::ToString($hashBytes) -replace '-', ''
            } catch {
                # Hash calculation failed, continue
            }
            
            # Detect service code from path
            $detectedServiceCode = $null
            if ($filePath -match 'srv-(\w+)') {
                $detectedServiceCode = "srv-$($Matches[1])"
            } elseif ($filePath -match 'contracts[/\\]services[/\\](\w+)') {
                $serviceName = $Matches[1] -replace '\.openapi$', ''
                $detectedServiceCode = "srv-$serviceName"
            } elseif ($filePath -match 'contracts[/\\]master') {
                $detectedServiceCode = "master"
            }
            
            # Check if master contract
            $isMasterContract = $file.Name -match 'Master.*OpenAPI' -or $filePath -match 'master.*openapi'
            
            # Determine relative role
            $relativeRole = "partial"
            if ($isMasterContract) {
                $relativeRole = "master"
            } elseif ($filePath -match 'mock|test|example') {
                $relativeRole = "mock"
            } elseif ($filePath -match 'legacy|deprecated') {
                $relativeRole = "legacy_candidate"
            }
            
            # Step 4: Tolerant parsing
            $isValidOpenAPI = $false
            $parseError = $null
            
            if ($hasOpenApiSignature) {
                try {
                    # Try to parse as YAML (basic validation)
                    $fullContent = Get-Content $filePath -Raw -ErrorAction Stop
                    if ($fullContent -match 'paths:\s*\n' -or $fullContent -match 'paths:\s*$') {
                        $isValidOpenAPI = $true
                    } else {
                        $parseError = "Missing 'paths:' section"
                    }
                } catch {
                    $parseError = $_.Exception.Message
                }
            }
            
            $metadata = [PSCustomObject]@{
                filePath = $filePath.Replace($RepoRoot, '').TrimStart('\', '/')
                fullPath = $filePath
                fileName = $file.Name
                sizeBytes = $file.Length
                hashSha256 = $hash
                lastModifiedTime = $file.LastWriteTime.ToString("o")
                detectedServiceCode = $detectedServiceCode
                isMasterContract = $isMasterContract
                relativeRole = $relativeRole
                hasOpenApiSignature = $hasOpenApiSignature
                openApiSpecVersion = $openApiSpecVersion
                isOpenAPI3 = $isOpenAPI3
                isOpenAPI2 = $isOpenAPI2
                version = $apiVersion
                isValidOpenAPI = $isValidOpenAPI
                parseError = $parseError
            }
            
            $fileMetadata += $metadata
            
            if ($hasOpenApiSignature) {
                $openApiCandidates += $metadata
            }
            
        } catch {
            Write-Warning "  Failed to process: $filePath - $_"
        }
    }
    
    Write-Host "  Found $($openApiCandidates.Count) files with openapi: signature" -ForegroundColor Green
    
    # Save discovery report
    $discoveryReport = [PSCustomObject]@{
        timestamp = (Get-Date).ToString("o")
        inventoryFilesCount = $inventoryFiles.Count
        filesystemFilesCount = $filesystemFiles.Count
        totalYamlFiles = $allYamlFiles.Count
        openApiCandidatesCount = $openApiCandidates.Count
        files = $fileMetadata
        openApiCandidates = $openApiCandidates
    }
    
    $discoveryPath = Join-Path $ReportsDir "openapi-discovery.json"
    $discoveryReport | ConvertTo-Json -Depth 10 | Out-File $discoveryPath -Encoding UTF8
    Write-Host "  Discovery report saved to: $discoveryPath" -ForegroundColor Green
    
    # ======================================================
    # Task 1.1.2: Normalize OpenAPI Operations
    # ======================================================
    
    Write-Host "`n[Task 1.1.2] Normalizing OpenAPI operations..." -ForegroundColor Cyan
    
    $globalOperationsRaw = @()
    $conflicts = @()
    
    # Step 1: Load files with openapi signature
    $validOpenApiFiles = $openApiCandidates | Where-Object { $_.isValidOpenAPI -eq $true }
    
    Write-Host "  Processing $($validOpenApiFiles.Count) valid OpenAPI files..." -ForegroundColor Gray
    
    foreach ($fileMeta in $validOpenApiFiles) {
        try {
            $filePath = Join-Path $RepoRoot $fileMeta.filePath
            $content = Get-Content $filePath -Raw -ErrorAction Stop
            
            # Extract paths and methods - improved approach
            # First, find all paths
            $pathsPattern = '(?m)^\s+(/[^\s:]+):'
            $allPathMatches = [regex]::Matches($content, $pathsPattern)
            
            foreach ($pathHeader in $allPathMatches) {
                $pathOriginal = $pathHeader.Groups[1].Value
                $pathStartPos = $pathHeader.Index
                
                # Find the end of this path section (next path or end of paths section)
                $nextPathMatch = $allPathMatches | Where-Object { $_.Index -gt $pathStartPos } | Select-Object -First 1
                $pathEndPos = if ($nextPathMatch) { $nextPathMatch.Index } else { $content.Length }
                
                # Extract the content of this path
                $pathSection = $content.Substring($pathStartPos, $pathEndPos - $pathStartPos)
                
                # Extract methods from this path section
                $methodsPattern = '(?m)^\s+(get|post|put|delete|patch|options|head):'
                $methodHeaders = [regex]::Matches($pathSection, $methodsPattern)
                
                foreach ($methodHeader in $methodHeaders) {
                    $method = $methodHeader.Groups[1].Value.ToLower()
                    $methodStartPos = $methodHeader.Index
                    
                    # Find the end of this method block (next method or end of path)
                    $nextMethodMatch = $methodHeaders | Where-Object { $_.Index -gt $methodStartPos } | Select-Object -First 1
                    $methodEndPos = if ($nextMethodMatch) { $nextMethodMatch.Index } else { $pathSection.Length }
                    
                    # Extract the content of this method
                    $methodContent = $pathSection.Substring($methodStartPos, $methodEndPos - $methodStartPos)
                    
                    # Extract operationId from method content - simple and direct
                    $operationId = $null
                    $opIdMatch = [regex]::Match($methodContent, 'operationId:\s*([^\s\n"''#]+)')
                    if ($opIdMatch.Success) {
                        $operationId = $opIdMatch.Groups[1].Value.Trim()
                    } else {
                        # Try quoted version
                        $opIdMatchQuoted = [regex]::Match($methodContent, 'operationId:\s*["'']([^"'']+)["'']')
                        if ($opIdMatchQuoted.Success) {
                            $operationId = $opIdMatchQuoted.Groups[1].Value.Trim()
                        }
                    }
                    
                    # Extract tags
                    $tagsMatch = [regex]::Match($methodContent, '(?m)^\s+tags:\s*\n((?:\s+-\s+.*?\n)*)')
                    $tags = @()
                    if ($tagsMatch.Success) {
                        $tagMatches = [regex]::Matches($tagsMatch.Groups[1].Value, '(?m)^\s+-\s+(.+?)(?:\n|$)')
                        foreach ($tagMatch in $tagMatches) {
                            $tags += $tagMatch.Groups[1].Value.Trim() -replace '^["'']|["'']$', ''
                        }
                    }
                    
                    # Extract x-* fields (IMPROVEMENT 3: Enhanced x-surfaceId/x-screenId extraction)
                    $xFields = @{}
                    $xMatches = [regex]::Matches($methodContent, '(?m)^\s+x-(\w+):\s*(.+?)(?:\n|$)')
                    foreach ($xMatch in $xMatches) {
                        $xKey = $xMatch.Groups[1].Value
                        $xValue = $xMatch.Groups[2].Value.Trim() -replace '^["'']|["'']$', ''
                        $xFields[$xKey] = $xValue
                    }
                    
                    # Extract domain and boundedContext from x-* fields
                    $xDomain = $xFields['domain']
                    $xBoundedContext = $xFields['boundedContext']
                    
                    # Also check in x-metadata or top-level if not found
                    if (-not $xDomain -or -not $xBoundedContext) {
                        $xMetadataMatch = [regex]::Match($methodContent, '(?m)^\s+x-metadata:\s*\n((?:\s+.*?\n)*)')
                        if ($xMetadataMatch.Success) {
                            $metadataContent = $xMetadataMatch.Groups[1].Value
                            if (-not $xDomain) {
                                $domainMatch = [regex]::Match($metadataContent, '(?m)^\s+domain:\s*(.+?)(?:\n|$)')
                                if ($domainMatch.Success) {
                                    $xDomain = $domainMatch.Groups[1].Value.Trim() -replace '^["'']|["'']$', ''
                                }
                            }
                            if (-not $xBoundedContext) {
                                $boundedContextMatch = [regex]::Match($metadataContent, '(?m)^\s+boundedContext:\s*(.+?)(?:\n|$)')
                                if ($boundedContextMatch.Success) {
                                    $xBoundedContext = $boundedContextMatch.Groups[1].Value.Trim() -replace '^["'']|["'']$', ''
                                }
                            }
                        }
                    }
                    
                    # Enhanced extraction for x-surfaceId and x-screenId (also check nested structures)
                    # Try direct x-surfaceId and x-screenId
                    $xSurfaceId = $xFields['surfaceId']
                    $xScreenId = $xFields['screenId']
                    
                    # Also check in x-fields or x-metadata if present
                    if (-not $xSurfaceId) {
                        $xFieldsMatch = [regex]::Match($methodContent, '(?m)^\s+x-fields:\s*\n((?:\s+.*?\n)*)')
                        if ($xFieldsMatch.Success) {
                            $surfaceIdMatch = [regex]::Match($xFieldsMatch.Groups[1].Value, '(?m)^\s+surfaceId:\s*(.+?)(?:\n|$)')
                            if ($surfaceIdMatch.Success) {
                                $xSurfaceId = $surfaceIdMatch.Groups[1].Value.Trim() -replace '^["'']|["'']$', ''
                            }
                        }
                    }
                    
                    if (-not $xScreenId) {
                        $xFieldsMatch = [regex]::Match($methodContent, '(?m)^\s+x-fields:\s*\n((?:\s+.*?\n)*)')
                        if ($xFieldsMatch.Success) {
                            $screenIdMatch = [regex]::Match($xFieldsMatch.Groups[1].Value, '(?m)^\s+screenId:\s*(.+?)(?:\n|$)')
                            if ($screenIdMatch.Success) {
                                $xScreenId = $screenIdMatch.Groups[1].Value.Trim() -replace '^["'']|["'']$', ''
                            }
                        }
                    }
                    
                    # Extract summary and description
                    $summaryMatch = [regex]::Match($methodContent, '(?m)^\s+summary:\s*(.+?)(?:\n|$)')
                    $summary = if ($summaryMatch.Success) {
                        $summaryMatch.Groups[1].Value.Trim() -replace '^["'']|["'']$', ''
                    } else { $null }
                    
                    $descMatch = [regex]::Match($methodContent, '(?m)^\s+description:\s*(.+?)(?:\n|$)')
                    $description = if ($descMatch.Success) {
                        $descMatch.Groups[1].Value.Trim() -replace '^["'']|["'']$', ''
                    } else { $null }
                    
                    # Step 2: Path normalization (IMPROVEMENT 2: Base prefixes normalization)
                    $pathNormalized = $pathOriginal
                    # Remove trailing slash
                    $pathNormalized = $pathNormalized -replace '/$', ''
                    # Normalize parameters: :id -> {id}
                    $pathNormalized = $pathNormalized -replace ':(\w+)', '{$1}'
                    
                    # Normalize base prefixes according to service patterns
                    # /api/dls/... or /dls/... -> /api/dsh/... (DSH service)
                    if ($pathNormalized -match '^/(api/)?dls/') {
                        $pathNormalized = $pathNormalized -replace '^/(api/)?dls/', '/api/dsh/'
                    }
                    # /api/dsh/... -> keep as /api/dsh/...
                    # /knz/... -> /api/knz/... (unless already /api/knz)
                    if ($pathNormalized -match '^/knz/' -and $pathNormalized -notmatch '^/api/knz/') {
                        $pathNormalized = $pathNormalized -replace '^/knz/', '/api/knz/'
                    }
                    # /fin/... -> /api/fin/... (unless already /api/fin)
                    if ($pathNormalized -match '^/fin/' -and $pathNormalized -notmatch '^/api/fin/') {
                        $pathNormalized = $pathNormalized -replace '^/fin/', '/api/fin/'
                    }
                    # /esf/... -> /api/esf/... (unless already /api/esf)
                    if ($pathNormalized -match '^/esf/' -and $pathNormalized -notmatch '^/api/esf/') {
                        $pathNormalized = $pathNormalized -replace '^/esf/', '/api/esf/'
                    }
                    # Ensure /api/ prefix for service paths that don't have it
                    if ($pathNormalized -match '^/(amn|arb|wlt|mrf|kwd|snd|hr|assets|control-plane)/' -and $pathNormalized -notmatch '^/api/') {
                        $pathNormalized = "/api$pathNormalized"
                    }
                    
                    # Step 3: Service code resolution
                    $serviceCode = $fileMeta.detectedServiceCode
                    if (-not $serviceCode) {
                        # Try to infer from path
                        if ($pathNormalized -match '/api/(\w+)') {
                            $serviceCode = "srv-$($Matches[1])"
                        } elseif ($pathNormalized -match '/(\w+)/') {
                            $serviceCode = "srv-$($Matches[1])"
                        }
                    }
                    
                    # Step 4: Build canonical key
                    if ($serviceCode) {
                        $canonicalKey = "$serviceCode`:$method`:$pathNormalized"
                    } else {
                        $canonicalKey = "unknown`:$method`:$pathNormalized"
                    }
                    
                    $operation = [PSCustomObject]@{
                        operationId = $operationId
                        serviceCode = $serviceCode
                        pathOriginal = $pathOriginal
                        pathNormalized = $pathNormalized
                        method = $method
                        canonicalKey = $canonicalKey
                        unifiedKey = $canonicalKey  # Alias for canonicalKey (as mentioned in plan)
                        sourceFilePath = $fileMeta.filePath
                        summary = $summary
                        description = $description
                        tags = $tags
                        xSurfaceId = $xSurfaceId
                        xScreenId = $xScreenId
                        xDomain = $xDomain
                        xBoundedContext = $xBoundedContext
                        xTags = $xFields['tags']
                        xFields = $xFields
                        isConflict = $false
                        conflictGroupId = $null
                        duplicateClassification = $null  # Will be set in conflict detection
                        source = "openapi"  # Mark as from OpenAPI
                    }
                    
                    $globalOperationsRaw += $operation
                }
            }
            
        } catch {
            Write-Warning "  Failed to process operations from: $($fileMeta.filePath) - $_"
        }
    }
    
    Write-Host "  Extracted $($globalOperationsRaw.Count) operations from OpenAPI files" -ForegroundColor Green
    
    # Step 4.5: Merge external intake operations (from EXTERNAL_INTAKE_OPERATIONS.csv)
    Write-Host "  Merging external intake operations..." -ForegroundColor Gray
    $externalIntakePath = Join-Path $RepoRoot "registry" "intake" "EXTERNAL_INTAKE_OPERATIONS.csv"
    $externalOperationsCount = 0
    
    if (Test-Path $externalIntakePath) {
        try {
            $externalIntake = Import-Csv $externalIntakePath -Encoding UTF8
            Write-Host "  Found $($externalIntake.Count) operations in external intake CSV" -ForegroundColor Gray
            
            foreach ($externalOp in $externalIntake) {
                # Skip if already exists in OpenAPI (based on canonical key)
                $externalPath = $externalOp.Path
                $externalMethod = $externalOp.HttpMethod.ToLower()
                
                # Normalize path (same logic as OpenAPI normalization)
                $externalPathNormalized = $externalPath
                $externalPathNormalized = $externalPathNormalized -replace '/$', ''
                $externalPathNormalized = $externalPathNormalized -replace ':(\w+)', '{$1}'
                
                # Apply base prefix normalization (same as OpenAPI)
                if ($externalPathNormalized -match '^/(api/)?dls/') {
                    $externalPathNormalized = $externalPathNormalized -replace '^/(api/)?dls/', '/api/dsh/'
                }
                if ($externalPathNormalized -match '^/knz/' -and $externalPathNormalized -notmatch '^/api/knz/') {
                    $externalPathNormalized = $externalPathNormalized -replace '^/knz/', '/api/knz/'
                }
                if ($externalPathNormalized -match '^/fin/' -and $externalPathNormalized -notmatch '^/api/fin/') {
                    $externalPathNormalized = $externalPathNormalized -replace '^/fin/', '/api/fin/'
                }
                if ($externalPathNormalized -match '^/esf/' -and $externalPathNormalized -notmatch '^/api/esf/') {
                    $externalPathNormalized = $externalPathNormalized -replace '^/esf/', '/api/esf/'
                }
                if ($externalPathNormalized -match '^/(amn|arb|wlt|mrf|kwd|snd|hr|assets|control-plane)/' -and $externalPathNormalized -notmatch '^/api/') {
                    $externalPathNormalized = "/api$externalPathNormalized"
                }
                
                # Infer service code from path
                $externalServiceCode = $null
                if ($externalPathNormalized -match '/api/(\w+)') {
                    $serviceName = $Matches[1]
                    # Map service names
                    if ($serviceName -eq "dsh" -or $serviceName -eq "dls") {
                        $externalServiceCode = "srv-dsh"
                    } elseif ($serviceName -eq "control-plane") {
                        $externalServiceCode = "srv-controlplane"
                    } else {
                        $externalServiceCode = "srv-$serviceName"
                    }
                } elseif ($externalPathNormalized -match '^/(field|captain|partner|knz)/') {
                    # Special cases
                    if ($externalPathNormalized -match '^/field/') {
                        $externalServiceCode = "srv-field"
                    } elseif ($externalPathNormalized -match '^/captain/') {
                        $externalServiceCode = "srv-captain"
                    } elseif ($externalPathNormalized -match '^/partner/') {
                        $externalServiceCode = "srv-partner"
                    } elseif ($externalPathNormalized -match '^/knz/') {
                        $externalServiceCode = "srv-knz"
                    }
                }
                
                # Build canonical key
                if ($externalServiceCode) {
                    $externalCanonicalKey = "${externalServiceCode}:${externalMethod}:${externalPathNormalized}"
                } else {
                    $externalCanonicalKey = "unknown:${externalMethod}:${externalPathNormalized}"
                }
                
                # Check if this operation already exists in OpenAPI operations
                $existsInOpenAPI = $globalOperationsRaw | Where-Object { 
                    $_.canonicalKey -eq $externalCanonicalKey 
                }
                
                if (-not $existsInOpenAPI) {
                    # Add as new operation from external source
                    $externalOperation = [PSCustomObject]@{
                        operationId = if ($externalOp.OperationName) { $externalOp.OperationName } else { $null }
                        serviceCode = $externalServiceCode
                        pathOriginal = $externalOp.Path
                        pathNormalized = $externalPathNormalized
                        method = $externalMethod
                        canonicalKey = $externalCanonicalKey
                        unifiedKey = $externalCanonicalKey  # Alias for canonicalKey
                        sourceFilePath = $externalOp.File
                        summary = $null
                        description = $null
                        tags = @()
                        xSurfaceId = $null
                        xScreenId = $null
                        xDomain = $null
                        xBoundedContext = $null
                        xTags = $null
                        xFields = @{}
                        isConflict = $false
                        conflictGroupId = $null
                        duplicateClassification = $null
                        source = "external_intake"  # Mark as from external source
                    }
                    
                    $globalOperationsRaw += $externalOperation
                    $externalOperationsCount++
                }
            }
            
            Write-Host "  Added $externalOperationsCount new operations from external intake" -ForegroundColor Green
        } catch {
            Write-Warning "  Failed to load external intake operations: $_"
        }
    } else {
        Write-Host "  External intake CSV not found, skipping merge" -ForegroundColor Gray
    }
    
    Write-Host "  Total operations after merge: $($globalOperationsRaw.Count)" -ForegroundColor Green
    
    # Step 5: Detect operationId conflicts
    Write-Host "  Detecting operationId conflicts..." -ForegroundColor Gray
    $operationIdMap = @{}
    
    foreach ($op in $globalOperationsRaw) {
        if ($op.operationId) {
            if (-not $operationIdMap.ContainsKey($op.operationId)) {
                $operationIdMap[$op.operationId] = @()
            }
            $operationIdMap[$op.operationId] += $op
        }
    }
    
    $conflictGroupId = 0
    foreach ($opId in $operationIdMap.Keys) {
        $entries = $operationIdMap[$opId]
        if ($entries.Count -gt 1) {
            # Check if same canonicalKey (normal) or different (conflict)
            $canonicalKeys = $entries | Select-Object -ExpandProperty canonicalKey -Unique
            if ($canonicalKeys.Count -gt 1) {
                # Conflict: same operationId but different canonicalKey
                $conflictGroupId++
                
                # IMPROVEMENT 1: Classify duplicates (legitimate vs error)
                $duplicateClassification = "error"  # Default: error
                $classificationReason = ""
                
                # Check if it's a legitimate duplicate (same path, different service - likely master/partial)
                $uniquePaths = $entries | Select-Object -ExpandProperty pathNormalized -Unique
                $uniqueServices = $entries | Select-Object -ExpandProperty serviceCode -Unique
                
                if ($uniquePaths.Count -eq 1 -and $uniqueServices.Count -gt 1) {
                    # Same path, different services - check if one is master and others are partial
                    $hasMaster = ($entries | Where-Object { $_.serviceCode -eq "master" }).Count -gt 0
                    $hasPartial = ($entries | Where-Object { $_.serviceCode -ne "master" }).Count -gt 0
                    
                    if ($hasMaster -and $hasPartial) {
                        $duplicateClassification = "legitimate"
                        $classificationReason = "Master contract with partial service contracts (expected pattern)"
                    } elseif ($uniqueServices.Count -eq 2) {
                        # Check if it's version-related (v1, v2, etc.)
                        $versionPattern = $entries | Where-Object { $_.sourceFilePath -match 'v\d+|version' }
                        if ($versionPattern.Count -gt 0) {
                            $duplicateClassification = "legitimate"
                            $classificationReason = "Version variants (v1, v2, etc.)"
                        }
                    }
                } elseif ($uniquePaths.Count -gt 1) {
                    # Different paths - likely an error
                    $duplicateClassification = "error"
                    $classificationReason = "Same operationId used for different paths (likely naming error)"
                }
                
                # Set classification on all entries
                foreach ($entry in $entries) {
                    $entry.isConflict = $true
                    $entry.conflictGroupId = "conflict_$conflictGroupId"
                    $entry.duplicateClassification = $duplicateClassification
                }
                
                # Build resolution suggestion based on classification
                if ($duplicateClassification -eq "legitimate") {
                    $resolutionSuggestion = "Legitimate duplicate: $classificationReason. No action needed."
                } else {
                    $resolutionSuggestion = "Error duplicate: $classificationReason. Add service prefix (e.g., ${serviceCode}_$opId) or version suffix (e.g., ${opId}_v2)"
                }
                
                $conflicts += [PSCustomObject]@{
                    operationId = $opId
                    entries = $entries | Select-Object operationId, serviceCode, pathNormalized, method, canonicalKey, sourceFilePath
                    duplicateClassification = $duplicateClassification
                    classificationReason = $classificationReason
                    resolutionSuggestion = $resolutionSuggestion
                }
            }
        }
    }
    
    Write-Host "  Found $($conflicts.Count) operationId conflicts" -ForegroundColor $(if ($conflicts.Count -eq 0) { "Green" } else { "Yellow" })
    
    # Build normalized operations report
    $normalizedReport = [PSCustomObject]@{
        timestamp = (Get-Date).ToString("o")
        totalOperations = $globalOperationsRaw.Count
        operations = $globalOperationsRaw
        conflicts = $conflicts
        summary = [PSCustomObject]@{
            totalOperations = $globalOperationsRaw.Count
            operationsFromOpenAPI = ($globalOperationsRaw | Where-Object { $_.source -ne "external_intake" }).Count
            operationsFromExternalIntake = ($globalOperationsRaw | Where-Object { $_.source -eq "external_intake" }).Count
            uniqueOperationIds = ($globalOperationsRaw | Where-Object { $_.operationId } | Select-Object -ExpandProperty operationId -Unique).Count
            conflictsCount = $conflicts.Count
            legitimateDuplicatesCount = ($conflicts | Where-Object { $_.duplicateClassification -eq "legitimate" }).Count
            errorDuplicatesCount = ($conflicts | Where-Object { $_.duplicateClassification -eq "error" }).Count
            operationsWithoutOperationId = ($globalOperationsRaw | Where-Object { -not $_.operationId }).Count
            operationsWithoutServiceCode = ($globalOperationsRaw | Where-Object { -not $_.serviceCode }).Count
        }
    }
    
    $normalizedPath = Join-Path $ReportsDir "openapi-normalized.json"
    $normalizedReport | ConvertTo-Json -Depth 10 | Out-File $normalizedPath -Encoding UTF8
    Write-Host "  Normalized operations report saved to: $normalizedPath" -ForegroundColor Green
    
    # Validation
    Write-Host "`n=== Validation ===" -ForegroundColor Cyan
    $validationPassed = $true
    
    if ($openApiCandidates.Count -eq 0) {
        Write-Warning "  ❌ No OpenAPI files found with openapi: signature"
        $validationPassed = $false
    } else {
        Write-Host "  ✅ Found $($openApiCandidates.Count) OpenAPI files" -ForegroundColor Green
    }
    
    if ($globalOperationsRaw.Count -eq 0) {
        Write-Warning "  ❌ No operations extracted"
        $validationPassed = $false
    } else {
        Write-Host "  ✅ Extracted $($globalOperationsRaw.Count) operations" -ForegroundColor Green
    }
    
    $operationsWithoutOpId = ($globalOperationsRaw | Where-Object { -not $_.operationId }).Count
    if ($operationsWithoutOpId -gt 0) {
        Write-Warning "  ⚠️  $operationsWithoutOpId operations without operationId"
    } else {
        Write-Host "  ✅ All operations have operationId" -ForegroundColor Green
    }
    
    $operationsWithoutService = ($globalOperationsRaw | Where-Object { -not $_.serviceCode }).Count
    if ($operationsWithoutService -gt 0) {
        Write-Warning "  ⚠️  $operationsWithoutService operations without serviceCode"
    } else {
        Write-Host "  ✅ All operations have serviceCode" -ForegroundColor Green
    }
    
    if ($conflicts.Count -gt 0) {
        $legitimateCount = ($conflicts | Where-Object { $_.duplicateClassification -eq "legitimate" }).Count
        $errorCount = ($conflicts | Where-Object { $_.duplicateClassification -eq "error" }).Count
        Write-Warning "  ⚠️  $($conflicts.Count) operationId conflicts detected"
        Write-Host "     - Legitimate duplicates: $legitimateCount" -ForegroundColor $(if ($legitimateCount -gt 0) { "Yellow" } else { "Gray" })
        Write-Host "     - Error duplicates: $errorCount" -ForegroundColor $(if ($errorCount -gt 0) { "Red" } else { "Gray" })
    } else {
        Write-Host "  ✅ No operationId conflicts" -ForegroundColor Green
    }
    
    Write-Host "`n=== Enhanced OpenAPI Discovery Completed ===" -ForegroundColor Cyan
    Write-Host "Discovery report: $discoveryPath" -ForegroundColor Gray
    Write-Host "Normalized report: $normalizedPath" -ForegroundColor Gray
    
    return [PSCustomObject]@{
        discovery = $discoveryReport
        normalized = $normalizedReport
        validationPassed = $validationPassed
    }
}

# Function is available for dot-sourcing
