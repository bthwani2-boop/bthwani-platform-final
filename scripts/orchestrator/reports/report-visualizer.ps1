# ======================================================
# Report Visualizer - Executive Summaries & Visualization
# ======================================================
# Enhancement: Better report presentation and summaries
# ======================================================

function Generate-ExecutiveSummary {
    param(
        [Parameter(Mandatory = $true)]
        [psobject]$ActiveReport,
        [Parameter(Mandatory = $true)]
        [string]$SessionId
    )
    
    Write-Info "Generating executive summary..."
    
    $summary = [PSCustomObject]@{
        sessionId = $SessionId
        timestamp = (Get-Date).ToString("o")
        overview = @{
            task = $ActiveReport.task
            status = "completed"
            findingsCount = 0
            criticalIssues = 0
            warnings = 0
            recommendations = 0
        }
        keyFindings = @()
        recommendations = @()
        nextSteps = @()
    }
    
    # Extract key findings from report
    if ($ActiveReport.data.layerResults) {
        foreach ($layerName in $ActiveReport.data.layerResults.PSObject.Properties.Name) {
            $layerData = $ActiveReport.data.layerResults.$layerName
            
            # Count issues
            if ($layerData.findings) {
                $summary.overview.findingsCount += $layerData.findings.Count
            }
            
            # Extract critical issues
            if ($layerData.findings -and $layerData.findings.critical) {
                $summary.overview.criticalIssues += $layerData.findings.critical.Count
                $summary.keyFindings += $layerData.findings.critical | Select-Object -First 5
            }
            
            # Extract warnings
            if ($layerData.findings -and $layerData.findings.warnings) {
                $summary.overview.warnings += $layerData.findings.warnings.Count
            }
        }
    }
    
    # Generate recommendations
    if ($summary.overview.criticalIssues -gt 0) {
        $summary.recommendations += "Address $($summary.overview.criticalIssues) critical issues before proceeding with Apply"
    }
    
    if ($summary.overview.warnings -gt 10) {
        $summary.recommendations += "Review $($summary.overview.warnings) warnings to improve code quality"
    }
    
    # Generate next steps
    if ($ActiveReport.task -match "analyze") {
        $summary.nextSteps += "Review the full report: registry/orchestrator/reports/active-report.json"
        $summary.nextSteps += "If safe, generate a plan and proceed with Apply"
    }
    
    return $summary
}

function Format-ReportForDisplay {
    param(
        [Parameter(Mandatory = $true)]
        [psobject]$Report
    )
    
    $output = @()
    $output += "`n" + "=" * 80
    $output += "ORCHESTRATOR REPORT SUMMARY"
    $output += "=" * 80
    $output += "Task: $($Report.task)"
    $output += "Session: $($Report.sessionId)"
    $output += "Generated: $($Report.generatedAt)"
    $output += ""
    
    if ($Report.data.layerResults) {
        foreach ($layerName in $Report.data.layerResults.PSObject.Properties.Name) {
            $layerData = $Report.data.layerResults.$layerName
            $output += "--- Layer: $layerName ---"
            
            if ($layerData.findings) {
                foreach ($findingType in $layerData.findings.PSObject.Properties.Name) {
                    $findings = $layerData.findings.$findingType
                    if ($findings -is [Array] -and $findings.Count -gt 0) {
                        $output += "  $findingType : $($findings.Count) items"
                    }
                }
            }
            $output += ""
        }
    }
    
    $output += "=" * 80
    return $output -join "`n"
}

function Export-ReportToMarkdown {
    param(
        [Parameter(Mandatory = $true)]
        [psobject]$Report,
        [Parameter(Mandatory = $true)]
        [string]$OutputPath
    )
    
    $md = @()
    $md += "# Orchestrator Report"
    $md += ""
    $md += "**Task**: $($Report.task)"
    $md += "**Session**: $($Report.sessionId)"
    $md += "**Generated**: $($Report.generatedAt)"
    $md += ""
    $md += "## Overview"
    $md += ""
    
    if ($Report.data.layerResults) {
        foreach ($layerName in $Report.data.layerResults.PSObject.Properties.Name) {
            $md += "### $layerName"
            $md += ""
            $layerData = $Report.data.layerResults.$layerName
            
            if ($layerData.findings) {
                $md += "| Finding Type | Count |"
                $md += "|--------------|-------|"
                
                foreach ($findingType in $layerData.findings.PSObject.Properties.Name) {
                    $findings = $layerData.findings.$findingType
                    $count = if ($findings -is [Array]) { $findings.Count } else { 1 }
                    $md += "| $findingType | $count |"
                }
                $md += ""
            }
        }
    }
    
    $mdContent = $md -join "`n"
    $mdContent | Out-File -FilePath $OutputPath -Encoding UTF8
    
    Write-Info "Markdown report exported: $OutputPath"
}

