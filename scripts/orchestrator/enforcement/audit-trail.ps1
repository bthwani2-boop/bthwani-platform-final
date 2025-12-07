# ======================================================
# Audit Trail - Enhanced Security & Compliance Tracking
# ======================================================
# Enhancement: Comprehensive audit trail for all operations
# ======================================================

function Record-AuditEvent {
    param(
        [Parameter(Mandatory = $true)]
        [string]$EventType,
        [Parameter(Mandatory = $true)]
        [string]$SessionId,
        [Parameter(Mandatory = $true)]
        [string]$Action,
        [Parameter(Mandatory = $false)]
        [string]$Details,
        [Parameter(Mandatory = $false)]
        [string]$UserId = "system",
        [Parameter(Mandatory = $false)]
        [string]$RiskLevel = "low",
        [Parameter(Mandatory = $false)]
        [string]$AuditDir
    )
    
    if (-not $AuditDir) {
        return
    }
    
    $auditEvent = [PSCustomObject]@{
        eventId = [Guid]::NewGuid().ToString("N")
        timestamp = (Get-Date).ToString("o")
        eventType = $EventType
        sessionId = $SessionId
        userId = $UserId
        action = $Action
        details = $Details
        riskLevel = $RiskLevel
        ipAddress = $env:COMPUTERNAME
        environment = $env:USERNAME
    }
    
    $auditPath = Join-Path $AuditDir ("audit-$SessionId-" + (Get-Date -Format "yyyyMMdd-HHmmss") + ".json")
    
    if (Get-Command Save-Json -ErrorAction SilentlyContinue) {
        Save-Json -Data $auditEvent -Path $auditPath | Out-Null
    } else {
        $json = $auditEvent | ConvertTo-Json -Depth 20
        $json | Out-File -FilePath $auditPath -Encoding UTF8
    }
    
    return $auditEvent
}

function Get-AuditTrail {
    param(
        [Parameter(Mandatory = $true)]
        [string]$AuditDir,
        [Parameter(Mandatory = $false)]
        [int]$DaysBack = 30,
        [Parameter(Mandatory = $false)]
        [string]$EventType,
        [Parameter(Mandatory = $false)]
        [string]$RiskLevel
    )
    
    if (-not (Test-Path $AuditDir)) {
        return @()
    }
    
    $auditFiles = Get-ChildItem -Path $AuditDir -Filter "audit-*.json" -ErrorAction SilentlyContinue |
        Where-Object { $_.LastWriteTime -gt (Get-Date).AddDays(-$DaysBack) }
    
    $events = @()
    
    foreach ($file in $auditFiles) {
        try {
            $event = Get-Content $file.FullName -Raw | ConvertFrom-Json
            
            $include = $true
            if ($EventType -and $event.eventType -ne $EventType) {
                $include = $false
            }
            if ($RiskLevel -and $event.riskLevel -ne $RiskLevel) {
                $include = $false
            }
            
            if ($include) {
                $events += $event
            }
        } catch { }
    }
    
    return $events | Sort-Object timestamp -Descending
}

function Test-SecurityCompliance {
    param(
        [Parameter(Mandatory = $true)]
        [string]$AuditDir,
        [Parameter(Mandatory = $false)]
        [int]$DaysBack = 7
    )
    
    $compliance = [PSCustomObject]@{
        timestamp = (Get-Date).ToString("o")
        compliant = $true
        violations = @()
        warnings = @()
    }
    
    $events = Get-AuditTrail -AuditDir $AuditDir -DaysBack $DaysBack
    
    # Check for unauthorized operations
    $unauthorizedOps = $events | Where-Object {
        $_.eventType -eq "unauthorized_operation" -or
        $_.action -match "bypass|unauthorized"
    }
    
    if ($unauthorizedOps.Count -gt 0) {
        $compliance.compliant = $false
        $compliance.violations += [PSCustomObject]@{
            type = "unauthorized_operations"
            count = $unauthorizedOps.Count
            description = "Unauthorized operations detected"
        }
    }
    
    # Check for protected path violations
    $protectedViolations = $events | Where-Object {
        $_.action -match "protected.*path" -or
        $_.details -match "protected.*path"
    }
    
    if ($protectedViolations.Count -gt 0) {
        $compliance.compliant = $false
        $compliance.violations += [PSCustomObject]@{
            type = "protected_path_violations"
            count = $protectedViolations.Count
            description = "Attempts to modify protected paths"
        }
    }
    
    # Check for high-risk operations without approval
    $highRiskOps = $events | Where-Object {
        $_.riskLevel -eq "high" -and
        $_.eventType -ne "approval_granted"
    }
    
    if ($highRiskOps.Count -gt 0) {
        $compliance.warnings += [PSCustomObject]@{
            type = "high_risk_without_approval"
            count = $highRiskOps.Count
            description = "High-risk operations may need approval"
        }
    }
    
    return $compliance
}

