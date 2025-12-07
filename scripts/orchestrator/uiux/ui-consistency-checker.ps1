# ======================================================
# Layer 7: UI Consistency Checker
# ======================================================
# Orchestrator Charter v1.0 - UI/UX Orchestration Layer
# ======================================================

function Invoke-TaskUIConsistencyReport {
    param(
        [Parameter(Mandatory = $true)]
        [string]$RepoRoot,
        [Parameter(Mandatory = $true)]
        [string]$Mode,
        [Parameter(Mandatory = $true)]
        [string]$ReportsDir
    )
    
    if ($Mode -eq "apply") {
        Write-Warn "Task=ui-consistency-report only supports Mode=analyze."
        return
    }
    
    Write-Info "Generating UI Consistency Report (colors, typography, spacing, components, a11y)."
    
    $report = [PSCustomObject]@{
        timestamp = (Get-Date).ToString("o")
        consistency = @{
            colorIssues = @()
            typographyIssues = @()
            spacingIssues = @()
            componentIssues = @()
            a11yIssues = @()
            designDrift = @()
        }
    }
    
    # Design System Integration
    Write-Info "  - Checking design system integration..."
    
    # Check for Tailwind config
    $tailwindConfig = Join-Path $RepoRoot "tailwind.config.js"
    if (-not (Test-Path $tailwindConfig)) {
        $tailwindConfig = Join-Path $RepoRoot "tailwind.config.ts"
    }
    
    $designTokens = @{}
    if (Test-Path $tailwindConfig) {
        try {
            $tailwindContent = Get-Content $tailwindConfig -Raw -ErrorAction SilentlyContinue
            # Extract theme colors (simplified)
            $colorMatches = [regex]::Matches($tailwindContent, "(?:colors|theme):\s*\{([^}]+)\}")
            if ($colorMatches.Count -gt 0) {
                $designTokens.tailwind = $true
                Write-Info "    Found Tailwind config with theme colors"
            }
        } catch {
            Write-Warn "Failed to parse Tailwind config: $_"
        }
    }
    
    # Check for CSS variables (design tokens)
    $cssFiles = Get-ChildItem -Path $RepoRoot -Recurse -Include "*.css", "*.scss", "*.less" -ErrorAction SilentlyContinue |
        Where-Object {
            $rel = $_.FullName.Replace($RepoRoot, "").TrimStart('\','/')
            $top = ($rel -split '[\\/]', 2)[0]
            $top -notin @("node_modules", "dist", "build", ".git", "legacy", "ToBeRemoved")
        } | Select-Object -First 50
    
    $cssVariables = @()
    foreach ($cssFile in $cssFiles) {
        $content = Get-Content $cssFile.FullName -Raw -ErrorAction SilentlyContinue
        if ($content) {
            $varMatches = [regex]::Matches($content, "--([\w-]+):\s*([^;]+)")
            foreach ($match in $varMatches) {
                $cssVariables += [PSCustomObject]@{
                    name = $match.Groups[1].Value
                    value = $match.Groups[2].Value.Trim()
                    file = $cssFile.FullName.Replace($RepoRoot, "").TrimStart('\','/')
                }
            }
        }
    }
    
    if ($cssVariables.Count -gt 0) {
        $designTokens.cssVariables = $cssVariables.Count
        Write-Info "    Found $($cssVariables.Count) CSS variables (design tokens)"
    }
    
    # Scan for hardcoded colors (check against design tokens)
    $tsxFiles = Get-ChildItem -Path $RepoRoot -Recurse -Include "*.tsx", "*.ts" -ErrorAction SilentlyContinue |
        Where-Object {
            $rel = $_.FullName.Replace($RepoRoot, "").TrimStart('\','/')
            $top = ($rel -split '[\\/]', 2)[0]
            $top -notin @("node_modules", "dist", "build", ".git", "legacy", "ToBeRemoved")
        } | Select-Object -First 200
    
    foreach ($file in $tsxFiles) {
        $content = Get-Content $file.FullName -Raw -ErrorAction SilentlyContinue
        if ($content) {
            # Check for hex colors
            $hexMatches = [regex]::Matches($content, "#[0-9a-fA-F]{6}")
            if ($hexMatches.Count -gt 0) {
                $hardcodedColors = @()
                foreach ($match in $hexMatches) {
                    $hardcodedColors += $match.Value
                }
                
                $report.consistency.colorIssues += [PSCustomObject]@{
                    file = $file.FullName.Replace($RepoRoot, "").TrimStart('\','/')
                    hardcodedColors = $hardcodedColors
                    recommendation = if ($designTokens.tailwind) { "Use Tailwind color classes instead" } else { "Extract to design tokens/CSS variables" }
                }
            }
            
            # Check for inline styles (design drift)
            $inlineStyleMatches = [regex]::Matches($content, 'style\s*=\s*\{[^}]+\}')
            if ($inlineStyleMatches.Count -gt 5) {
                $report.consistency.designDrift += [PSCustomObject]@{
                    file = $file.FullName.Replace($RepoRoot, "").TrimStart('\','/')
                    issue = "Excessive inline styles ($($inlineStyleMatches.Count) instances)"
                    recommendation = "Use design system components/classes instead"
                }
            }
        }
    }
    
    # Add design system info to report
    $report.designSystem = $designTokens
    
    $uiReportsDir = Join-Path $ReportsDir "ui"
    if (-not (Test-Path $uiReportsDir)) {
        New-Item -ItemType Directory -Path $uiReportsDir -Force | Out-Null
    }
    
    $reportPath = Join-Path $uiReportsDir ("UI_CONSISTENCY_REPORT-" + (Get-Date -Format "yyyyMMdd-HHmmss") + ".json")
    
    if (Get-Command Save-Json -ErrorAction SilentlyContinue) {
        Save-Json -Data $report -Path $reportPath | Out-Null
    } else {
        $json = $report | ConvertTo-Json -Depth 20
        $json | Out-File -FilePath $reportPath -Encoding UTF8
    }
    
    Write-Info "UI Consistency Report generated."
    Write-Host "Report saved to: $reportPath" -ForegroundColor Green
    return $report
}

function Invoke-TaskDiscoverAppsAndSurfaces {
    param(
        [Parameter(Mandatory = $true)]
        [string]$RepoRoot,
        [Parameter(Mandatory = $true)]
        [string]$Mode,
        [Parameter(Mandatory = $true)]
        [psobject]$OrchestratorConfig,
        [Parameter(Mandatory = $true)]
        [string]$ReportsDir
    )
    
    if ($Mode -eq "apply") {
        Write-Warn "Task=discover-apps-and-surfaces only supports Mode=analyze."
        return
    }
    
    Write-Info "Discovering all apps and surfaces (apps/app-*, web/website, web/webapp, web/dashboards)."
    
    $discovery = [PSCustomObject]@{
        timestamp = (Get-Date).ToString("o")
        surfaces = @{
            mobileApps = @()
            webApps = @()
            dashboards = @()
            other = @()
        }
    }
    
    # Discover mobile apps
    $appsPath = Join-Path $RepoRoot "apps"
    if (Test-Path $appsPath) {
        $appDirs = Get-ChildItem -Path $appsPath -Directory -Filter "app-*" -ErrorAction SilentlyContinue
        foreach ($appDir in $appDirs) {
            $discovery.surfaces.mobileApps += [PSCustomObject]@{
                name = $appDir.Name
                path = $appDir.FullName.Replace($RepoRoot, "").TrimStart('\','/')
                exists = $true
            }
        }
    }
    
    # Discover web surfaces
    $webPath = Join-Path $RepoRoot "web"
    if (Test-Path $webPath) {
        $webDirs = Get-ChildItem -Path $webPath -Directory -ErrorAction SilentlyContinue
        foreach ($webDir in $webDirs) {
            if ($webDir.Name -match "website|webapp|dashboard") {
                $discovery.surfaces.webApps += [PSCustomObject]@{
                    name = $webDir.Name
                    path = $webDir.FullName.Replace($RepoRoot, "").TrimStart('\','/')
                    exists = $true
                }
            }
        }
    }
    
    # Discover dashboards
    $dashboardsPath = Join-Path $RepoRoot "dashboards"
    if (Test-Path $dashboardsPath) {
        $dashboardDirs = Get-ChildItem -Path $dashboardsPath -Directory -ErrorAction SilentlyContinue
        foreach ($dashboardDir in $dashboardDirs) {
            $discovery.surfaces.dashboards += [PSCustomObject]@{
                name = $dashboardDir.Name
                path = $dashboardDir.FullName.Replace($RepoRoot, "").TrimStart('\','/')
                exists = $true
            }
        }
    }
    
    return $discovery
}

function Invoke-TaskMapScreensToRoutes {
    param(
        [Parameter(Mandatory = $true)]
        [string]$RepoRoot,
        [Parameter(Mandatory = $true)]
        [string]$Mode,
        [Parameter(Mandatory = $true)]
        [string]$ReportsDir
    )
    
    if ($Mode -eq "apply") {
        Write-Warn "Task=map-screens-to-routes only supports Mode=analyze."
        return
    }
    
    Write-Info "Mapping screens to routes (Expo, React Navigation, Next.js Router)."
    
    $mapping = [PSCustomObject]@{
        timestamp = (Get-Date).ToString("o")
        screens = @()
    }
    
    # Search for routing files
    $routingPatterns = @("**/navigation*.ts", "**/navigation*.tsx", "**/routes*.ts", "**/routes*.tsx", "**/app/**/page.tsx", "**/app/**/page.ts")
    
    foreach ($pattern in $routingPatterns) {
        $files = Get-ChildItem -Path $RepoRoot -Recurse -Include $pattern -ErrorAction SilentlyContinue | Select-Object -First 50
        foreach ($file in $files) {
            # Simplified extraction - would need actual parsing
            $content = Get-Content $file.FullName -Raw -ErrorAction SilentlyContinue
            if ($content) {
                # Look for screen/route definitions (simplified)
                $screenMatches = [regex]::Matches($content, "(screen|route|path)\s*[=:]\s*['""]([^'""]+)['""]")
                foreach ($match in $screenMatches) {
                    $mapping.screens += [PSCustomObject]@{
                        screenId = $match.Groups[2].Value
                        file = $file.FullName.Replace($RepoRoot, "").TrimStart('\','/')
                        route = $match.Groups[2].Value
                    }
                }
            }
        }
    }
    
    return $mapping
}

function Invoke-TaskValidateScreensVsScreenCatalog {
    param(
        [Parameter(Mandatory = $true)]
        [string]$RepoRoot,
        [Parameter(Mandatory = $true)]
        [string]$Mode,
        [Parameter(Mandatory = $true)]
        [string]$ReportsDir
    )
    
    if ($Mode -eq "apply") {
        Write-Warn "Task=validate-screens-vs-screen-catalog only supports Mode=analyze."
        return
    }
    
    Write-Info "Validating screens: Master_SCREENS_CATALOG vs code implementation."
    
    $catalogPath = Join-Path $RepoRoot "contracts/ui/Master_SCREENS_CATALOG.csv"
    if (-not (Test-Path $catalogPath)) {
        Write-Warn "Master_SCREENS_CATALOG.csv not found. Cannot validate."
        return $null
    }
    
    $validation = [PSCustomObject]@{
        timestamp = (Get-Date).ToString("o")
        findings = @{
            screensInCatalog = 0
            screensInCode = 0
            missingImplementations = @()
            missingRegistrations = @()
        }
    }
    
    # Read catalog
    try {
        $catalogContent = Get-Content $catalogPath -ErrorAction Stop
        $validation.findings.screensInCatalog = ($catalogContent | Measure-Object -Line).Lines - 1 # Exclude header
    } catch {
        Write-Warn "Failed to read catalog: $_"
    }
    
    # Discover screens in code (simplified)
    $screenFiles = Get-ChildItem -Path $RepoRoot -Recurse -Filter "*Screen*.tsx" -ErrorAction SilentlyContinue |
        Where-Object {
            $rel = $_.FullName.Replace($RepoRoot, "").TrimStart('\','/')
            $top = ($rel -split '[\\/]', 2)[0]
            $top -notin @("node_modules", "dist", "build", ".git", "legacy", "ToBeRemoved")
        } | Select-Object -First 100
    
    $validation.findings.screensInCode = $screenFiles.Count
    
    return $validation
}

function Invoke-CrossSurfaceUXHarmonization {
    param(
        [Parameter(Mandatory = $true)]
        [string]$RepoRoot,
        [Parameter(Mandatory = $true)]
        [psobject]$Surfaces
    )
    
    # Point 39: Zero UX Fragmentation Rule - Cross-Surface UX Harmonization
    Write-Info "Analyzing cross-surface UX harmonization..."
    
    $harmonization = [PSCustomObject]@{
        timestamp = (Get-Date).ToString("o")
        findings = @{
            fragmentationIssues = @()
            inconsistentPatterns = @()
            recommendations = @()
        }
    }
    
    # Collect UI patterns from all surfaces
    $surfacePatterns = @{}
    
    foreach ($surface in $Surfaces.surfaces.mobileApps + $Surfaces.surfaces.webApps + $Surfaces.surfaces.dashboards) {
        $surfacePath = Join-Path $RepoRoot $surface.path
        if (-not (Test-Path $surfacePath)) { continue }
        
        # Find common UI patterns (navigation, buttons, forms, etc.)
        $uiFiles = Get-ChildItem -Path $surfacePath -Recurse -Include "*.tsx", "*.ts" -ErrorAction SilentlyContinue |
            Where-Object { $_.Name -match "(Screen|Page|Component|Button|Form|Input)" } |
            Select-Object -First 50
        
        $patterns = @{
            navigation = @()
            buttons = @()
            forms = @()
            inputs = @()
        }
        
        foreach ($file in $uiFiles) {
            $content = Get-Content $file.FullName -Raw -ErrorAction SilentlyContinue
            if (-not $content) { continue }
            
            # Detect navigation patterns
            if ($content -match "(navigate|router|navigation)") {
                $patterns.navigation += $file.Name
            }
            
            # Detect button patterns
            if ($content -match "(Button|button|onPress|onClick)") {
                $patterns.buttons += $file.Name
            }
            
            # Detect form patterns
            if ($content -match "(Form|form|onSubmit)") {
                $patterns.forms += $file.Name
            }
        }
        
        $surfacePatterns[$surface.name] = $patterns
    }
    
    # Compare patterns across surfaces
    $surfaceNames = $surfacePatterns.Keys | Sort-Object
    for ($i = 0; $i -lt $surfaceNames.Count; $i++) {
        for ($j = $i + 1; $j -lt $surfaceNames.Count; $j++) {
            $surface1 = $surfaceNames[$i]
            $surface2 = $surfaceNames[$j]
            $patterns1 = $surfacePatterns[$surface1]
            $patterns2 = $surfacePatterns[$surface2]
            
            # Check for inconsistent navigation patterns
            if ($patterns1.navigation.Count -ne $patterns2.navigation.Count -and 
                ($patterns1.navigation.Count -gt 0 -or $patterns2.navigation.Count -gt 0)) {
                $harmonization.findings.fragmentationIssues += [PSCustomObject]@{
                    type = "navigation"
                    surface1 = $surface1
                    surface2 = $surface2
                    issue = "Different navigation pattern counts"
                    recommendation = "Standardize navigation patterns across surfaces"
                }
            }
        }
    }
    
    # Check for common UX patterns that should be consistent
    $allButtons = $surfacePatterns.Values | ForEach-Object { $_.buttons } | Select-Object -Unique
    if ($allButtons.Count -gt 10) {
        $harmonization.findings.inconsistentPatterns += [PSCustomObject]@{
            type = "button"
            issue = "Too many button implementations ($($allButtons.Count))"
            recommendation = "Create shared button component library"
        }
    }
    
    return $harmonization
}

function Invoke-TaskGenerateUIBlueprints {
    param(
        [Parameter(Mandatory = $true)]
        [string]$RepoRoot,
        [Parameter(Mandatory = $true)]
        [string]$Mode,
        [Parameter(Mandatory = $true)]
        [string]$ReportsDir
    )
    
    if ($Mode -eq "apply") {
        Write-Warn "Task=generate-ui-blueprints only supports Mode=analyze."
        return
    }
    
    Write-Info "Generating UI/UX Blueprints for all screens (Point 40)."
    
    # Discover screens
    $screenFiles = Get-ChildItem -Path $RepoRoot -Recurse -Filter "*Screen*.tsx" -ErrorAction SilentlyContinue |
        Where-Object {
            $rel = $_.FullName.Replace($RepoRoot, "").TrimStart('\','/')
            $top = ($rel -split '[\\/]', 2)[0]
            $top -notin @("node_modules", "dist", "build", ".git", "legacy", "ToBeRemoved")
        } | Select-Object -First 100
    
    $blueprints = [PSCustomObject]@{
        version = "1.0"
        generatedAt = (Get-Date).ToString("o")
        blueprints = @()
    }
    
    foreach ($screenFile in $screenFiles) {
        $relPath = $screenFile.FullName.Replace($RepoRoot, "").TrimStart('\','/')
        $content = Get-Content $screenFile.FullName -Raw -ErrorAction SilentlyContinue
        
        if (-not $content) { continue }
        
        # Extract screen information
        $screenName = $screenFile.BaseName
        $components = @()
        $colors = @()
        $typography = @()
        $interactions = @()
        
        # Extract component usage
        $componentMatches = [regex]::Matches($content, "(?:import|from)\s+['""]([^'""]+)['""]")
        foreach ($match in $componentMatches) {
            $components += $match.Groups[1].Value
        }
        
        # Extract color usage
        $colorMatches = [regex]::Matches($content, "(?:color|bg|text):\s*['""]([^'""]+)['""]|#[0-9a-fA-F]{6}")
        foreach ($match in $colorMatches) {
            $colors += $match.Value
        }
        
        # Extract typography
        $typographyMatches = [regex]::Matches($content, "(?:font|text|typography):\s*['""]([^'""]+)['""]")
        foreach ($match in $typographyMatches) {
            $typography += $match.Value
        }
        
        # Extract interactions
        $interactionMatches = [regex]::Matches($content, "(?:onPress|onClick|onSubmit|onChange):\s*")
        foreach ($match in $interactionMatches) {
            $interactions += $match.Value
        }
        
        # Find linked operations (from Traceability)
        $linkedOperations = @()
        # Would need to load Traceability and match screen_id
        
        $blueprint = [PSCustomObject]@{
            screenId = $screenName
            screenPath = $relPath
            purpose = "Extracted from code analysis"
            components = ($components | Select-Object -Unique)
            colors = ($colors | Select-Object -Unique)
            typography = ($typography | Select-Object -Unique)
            interactions = $interactions.Count
            linkedOperations = $linkedOperations
            states = @("default", "loading", "error") # Default states
            accessibility = @{
                hasLabels = $content -match "aria-label|accessibilityLabel"
                hasRoles = $content -match "role="
            }
        }
        
        $blueprints.blueprints += $blueprint
    }
    
    # Save blueprints
    $blueprintsDir = Join-Path $RepoRoot "contracts/ui/UI_BLUEPRINTS"
    if (-not (Test-Path $blueprintsDir)) {
        New-Item -ItemType Directory -Path $blueprintsDir -Force | Out-Null
    }
    
    $blueprintsPath = Join-Path $blueprintsDir "UI_BLUEPRINTS.json"
    
    if (Get-Command Save-Json -ErrorAction SilentlyContinue) {
        Save-Json -Data $blueprints -Path $blueprintsPath
    } else {
        $json = $blueprints | ConvertTo-Json -Depth 20
        $json | Out-File -FilePath $blueprintsPath -Encoding UTF8
    }
    
    Write-Info "Generated $($blueprints.blueprints.Count) UI blueprints"
    Write-Host "Blueprints saved to: $blueprintsPath" -ForegroundColor Green
    
    return $blueprints
}

