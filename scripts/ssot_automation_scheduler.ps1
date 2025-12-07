# SSoT Automation Scheduler
# Automated maintenance and monitoring system for BThwani Platform SSoT

param(
    [switch]$Install,
    [switch]$Uninstall,
    [switch]$RunNow,
    [switch]$Status
)

$taskName = "BThwani-SSoT-Monthly-Monitoring"
$scriptPath = Join-Path $PSScriptRoot "run_ssot_monitoring.bat"
$logPath = Join-Path $PSScriptRoot "..\traces\ssot_monitoring.log"

# Ensure log directory exists
$logDir = Split-Path $logPath -Parent
if (!(Test-Path $logDir)) {
    New-Item -ItemType Directory -Path $logDir -Force | Out-Null
}

function Write-Log {
    param([string]$Message)
    $timestamp = Get-Date -Format "yyyy-MM-dd HH:mm:ss"
    $logMessage = "[$timestamp] $Message"
    Write-Host $logMessage
    Add-Content -Path $logPath -Value $logMessage
}

function Install-ScheduledTask {
    Write-Log "Installing SSoT monitoring scheduled task..."

    # Check if task already exists
    $existingTask = Get-ScheduledTask -TaskName $taskName -ErrorAction SilentlyContinue
    if ($existingTask) {
        Write-Log "Task already exists. Removing old task first..."
        Uninstall-ScheduledTask
    }

    # Create new scheduled task (runs monthly on the 1st)
    $action = New-ScheduledTaskAction -Execute "cmd.exe" -Argument "/c `"$scriptPath`""
    $trigger = New-ScheduledTaskTrigger -Monthly -DaysOfMonth 1 -At "09:00"
    $settings = New-ScheduledTaskSettingsSet -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries -StartWhenAvailable
    $principal = New-ScheduledTaskPrincipal -UserId $env:USERNAME -LogonType InteractiveToken

    Register-ScheduledTask -TaskName $taskName -Action $action -Trigger $trigger -Settings $settings -Principal $principal -Description "Monthly SSoT health monitoring for BThwani Platform"

    Write-Log "✅ SSoT monitoring task installed successfully"
    Write-Log "📅 Will run monthly on the 1st at 09:00"
}

function Uninstall-ScheduledTask {
    Write-Log "Uninstalling SSoT monitoring scheduled task..."

    $existingTask = Get-ScheduledTask -TaskName $taskName -ErrorAction SilentlyContinue
    if ($existingTask) {
        Unregister-ScheduledTask -TaskName $taskName -Confirm:$false
        Write-Log "✅ SSoT monitoring task uninstalled successfully"
    } else {
        Write-Log "⚠️  Task not found - nothing to uninstall"
    }
}

function Get-TaskStatus {
    Write-Log "Checking SSoT monitoring task status..."

    $task = Get-ScheduledTask -TaskName $taskName -ErrorAction SilentlyContinue
    if ($task) {
        Write-Log "✅ Task exists: $taskName"
        Write-Log "📊 State: $($task.State)"
        Write-Log "📅 Next Run: $($task.NextRunTime)"
        Write-Log "📋 Triggers: $($task.Triggers.Count)"

        # Show last run results
        $lastRun = $task.LastRunTime
        $lastResult = $task.LastTaskResult
        if ($lastRun) {
            Write-Log "🕐 Last Run: $lastRun"
            Write-Log "🎯 Last Result: $lastResult $(if ($lastResult -eq 0) { '(Success)' } else { '(Failed)' })"
        }
    } else {
        Write-Log "❌ Task not found: $taskName"
    }
}

function Run-MonitoringNow {
    Write-Log "Running SSoT monitoring immediately..."

    if (Test-Path $scriptPath) {
        Write-Log "🚀 Starting monitoring script: $scriptPath"
        & $scriptPath
        $exitCode = $LASTEXITCODE
        Write-Log "✅ Monitoring completed with exit code: $exitCode"
    } else {
        Write-Log "❌ Monitoring script not found: $scriptPath"
    }
}

# Main execution logic
Write-Log "=== SSoT Automation Scheduler Started ==="

if ($Install) {
    Install-ScheduledTask
} elseif ($Uninstall) {
    Uninstall-ScheduledTask
} elseif ($Status) {
    Get-TaskStatus
} elseif ($RunNow) {
    Run-MonitoringNow
} else {
    # Default: show usage
    Write-Host "SSoT Automation Scheduler for BThwani Platform"
    Write-Host ""
    Write-Host "Usage:"
    Write-Host "  .\ssot_automation_scheduler.ps1 -Install     # Install monthly monitoring task"
    Write-Host "  .\ssot_automation_scheduler.ps1 -Uninstall   # Remove monitoring task"
    Write-Host "  .\ssot_automation_scheduler.ps1 -Status      # Check task status"
    Write-Host "  .\ssot_automation_scheduler.ps1 -RunNow      # Run monitoring immediately"
    Write-Host ""
    Write-Host "Examples:"
    Write-Host "  .\ssot_automation_scheduler.ps1 -Install"
    Write-Host "  .\ssot_automation_scheduler.ps1 -Status"
    Write-Host "  .\ssot_automation_scheduler.ps1 -RunNow"
}

Write-Log "=== SSoT Automation Scheduler Completed ==="
