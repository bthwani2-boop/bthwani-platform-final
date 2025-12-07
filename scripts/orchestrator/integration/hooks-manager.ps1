# ======================================================
# Hooks Manager - Integration Hooks & Notifications
# ======================================================
# Enhancement: Pre/post hooks and notification system
# ======================================================

function Invoke-PreHook {
    param(
        [Parameter(Mandatory = $true)]
        [string]$HookType,
        [Parameter(Mandatory = $true)]
        [string]$SessionId,
        [Parameter(Mandatory = $false)]
        [hashtable]$Context = @{}
    )
    
    $hooksDir = Join-Path $PSScriptRoot ".." ".." "hooks" "orchestrator"
    if (-not (Test-Path $hooksDir)) {
        return
    }
    
    $hookFile = Join-Path $hooksDir "pre-$HookType.ps1"
    if (Test-Path $hookFile) {
        Write-Info "Executing pre-hook: $HookType"
        try {
            & $hookFile -SessionId $SessionId -Context $Context
        } catch {
            Write-Warn "Pre-hook failed: $_"
        }
    }
}

function Invoke-PostHook {
    param(
        [Parameter(Mandatory = $true)]
        [string]$HookType,
        [Parameter(Mandatory = $true)]
        [string]$SessionId,
        [Parameter(Mandatory = $false)]
        [hashtable]$Context = @{}
    )
    
    $hooksDir = Join-Path $PSScriptRoot ".." ".." "hooks" "orchestrator"
    if (-not (Test-Path $hooksDir)) {
        return
    }
    
    $hookFile = Join-Path $hooksDir "post-$HookType.ps1"
    if (Test-Path $hookFile) {
        Write-Info "Executing post-hook: $HookType"
        try {
            & $hookFile -SessionId $SessionId -Context $Context
        } catch {
            Write-Warn "Post-hook failed: $_"
        }
    }
}

function Send-Notification {
    param(
        [Parameter(Mandatory = $true)]
        [string]$Type,
        [Parameter(Mandatory = $true)]
        [string]$Message,
        [Parameter(Mandatory = $false)]
        [string]$Severity = "info",
        [Parameter(Mandatory = $false)]
        [hashtable]$Metadata = @{}
    )
    
    $notification = [PSCustomObject]@{
        timestamp = (Get-Date).ToString("o")
        type = $Type
        message = $Message
        severity = $Severity
        metadata = $Metadata
    }
    
    # Save notification
    $notificationsDir = Join-Path $PSScriptRoot ".." ".." "registry" "orchestrator" "notifications"
    if (-not (Test-Path $notificationsDir)) {
        New-Item -ItemType Directory -Path $notificationsDir -Force | Out-Null
    }
    
    $notificationPath = Join-Path $notificationsDir ("notification-" + (Get-Date -Format "yyyyMMdd-HHmmss") + ".json")
    
    if (Get-Command Save-Json -ErrorAction SilentlyContinue) {
        Save-Json -Data $notification -Path $notificationPath | Out-Null
    } else {
        $json = $notification | ConvertTo-Json -Depth 20
        $json | Out-File -FilePath $notificationPath -Encoding UTF8
    }
    
    # Display notification
    $color = switch ($Severity) {
        "error" { "Red" }
        "warning" { "Yellow" }
        "success" { "Green" }
        default { "Cyan" }
    }
    
    Write-Host "[$($Severity.ToUpper())] $Message" -ForegroundColor $color
    
    return $notification
}

