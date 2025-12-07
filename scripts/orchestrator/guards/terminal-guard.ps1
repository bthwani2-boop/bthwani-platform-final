# ======================================================
# Layer 11: Terminal Command Guard
# ======================================================
# Orchestrator Charter v1.0 - Terminal Safety
# ======================================================

function Test-TerminalCommandAllowed {
    param(
        [Parameter(Mandatory = $true)]
        [string]$Command
    )
    
    $blockedPatterns = @(
        "git push",
        "git push --force",
        "git reset --hard",
        "rm -rf",
        "Remove-Item -Recurse -Force",
        "del /s /q",
        "format",
        "fdisk"
    )
    
    foreach ($pattern in $blockedPatterns) {
        if ($Command -like "*$pattern*") {
            Write-Fatal "Command blocked: '$Command' contains dangerous pattern: '$pattern'"
            return $false
        }
    }
    
    return $true
}

function Invoke-SafeTerminalCommand {
    param(
        [Parameter(Mandatory = $true)]
        [string]$Command,
        [Parameter(Mandatory = $true)]
        [string]$Description,
        [Parameter(Mandatory = $false)]
        [bool]$RequiresApproval = $false
    )
    
    # Point 64: Error Loop Detection
    $errorHistoryPath = Join-Path $env:TEMP "orchestrator-error-history.json"
    $errorHistory = @{}
    
    if (Test-Path $errorHistoryPath) {
        try {
            $errorHistory = Get-Content $errorHistoryPath -Raw | ConvertFrom-Json
        } catch {
            $errorHistory = @{}
        }
    }
    
    # Check for repeated failures
    $commandHash = $Command.GetHashCode().ToString()
    if ($errorHistory.ContainsKey($commandHash)) {
        $failureCount = $errorHistory[$commandHash].failureCount
        $lastFailure = [DateTime]::Parse($errorHistory[$commandHash].lastFailure)
        $timeSinceFailure = (Get-Date) - $lastFailure
        
        if ($failureCount -ge 2 -and $timeSinceFailure.TotalMinutes -lt 10) {
            Write-Fatal "Error loop detected: Command '$Command' failed $failureCount times. Change strategy before retrying."
            return $null
        }
    }
    
    # Check if command is allowed
    if (-not (Test-TerminalCommandAllowed -Command $Command)) {
        return $null
    }
    
    # Request approval if needed
    if ($RequiresApproval) {
        Write-Host "`n=== Command Approval Required ===" -ForegroundColor Yellow
        Write-Host "Description: $Description" -ForegroundColor Cyan
        Write-Host "Command: $Command" -ForegroundColor Gray
        Write-Host ""
        
        $confirm = Read-Host "Type 'EXECUTE' to proceed, or press Enter to cancel"
        
        if ($confirm -ne "EXECUTE") {
            Write-Warn "Command execution cancelled."
            return $null
        }
    }
    
    # Execute command
    try {
        $output = Invoke-Expression $Command 2>&1
        
        # Clear error history on success
        if ($errorHistory.ContainsKey($commandHash)) {
            $errorHistory.Remove($commandHash)
            $errorHistory | ConvertTo-Json | Out-File -FilePath $errorHistoryPath -Encoding UTF8
        }
        
        return $output
    } catch {
        # Record failure
        if (-not $errorHistory.ContainsKey($commandHash)) {
            $errorHistory[$commandHash] = @{
                command = $Command
                failureCount = 0
                lastFailure = $null
            }
        }
        
        $errorHistory[$commandHash].failureCount++
        $errorHistory[$commandHash].lastFailure = (Get-Date).ToString("o")
        $errorHistory | ConvertTo-Json | Out-File -FilePath $errorHistoryPath -Encoding UTF8
        
        Write-Warn "Command execution failed: $_"
        return $null
    }
}

