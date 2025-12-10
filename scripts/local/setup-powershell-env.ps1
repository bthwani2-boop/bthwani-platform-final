param(
    [switch]$DryRun
)

$ErrorActionPreference = "Stop"

Write-Host "========================================"
Write-Host " PowerShell 7 Environment Stabilizer"
Write-Host " + Orchestrator Refresh Hook"
Write-Host "========================================`n"

# Flag to track whether any environment-level change happened
$script:envChanged = $false
$orchestratorRefreshAttempted = $false

# 1) التحقق من إصدار PowerShell
Write-Host "[1] Checking PowerShell version..."
$psVer = $PSVersionTable.PSVersion
Write-Host "    Current PowerShell: $psVer"

if ($psVer.Major -lt 7) {
    Write-Warning "You are not running PowerShell 7. Please run this script from pwsh 7."
    return
} else {
    Write-Host "    OK: PowerShell 7 is active.`n"
}

if ($DryRun) {
    Write-Host "[DRY RUN] No changes will be applied.`n" -ForegroundColor Yellow
}

# Helper: Try run command safely
function Invoke-SafeCommand {
    param(
        [string]$Command,
        [string]$Description,
        [switch]$MarkChange
    )
    Write-Host "  - $Description ..."
    if ($DryRun) {
        Write-Host "    [SKIP] DryRun: $Command"
        return
    }
    try {
        Invoke-Expression $Command
        Write-Host "    OK"
        if ($MarkChange) {
            $script:envChanged = $true
        }
    }
    catch {
        Write-Warning "    FAILED: $($_.Exception.Message)"
    }
}

# 2) محاولة إزالة إضافة PowerShell من VS Code / Cursor
Write-Host "[2] Uninstall PowerShell Extension from VS Code / Cursor (if present)..."

$codeCmd   = Get-Command code   -ErrorAction SilentlyContinue
$cursorCmd = Get-Command cursor -ErrorAction SilentlyContinue

if ($codeCmd) {
    Invoke-SafeCommand -Command 'code --uninstall-extension ms-vscode.PowerShell' -Description "VS Code: uninstall ms-vscode.PowerShell" -MarkChange
} else {
    Write-Host "  - VS Code CLI (code) not found. Skipping VS Code uninstall."
}

if ($cursorCmd) {
    Invoke-SafeCommand -Command 'cursor --uninstall-extension ms-vscode.PowerShell' -Description "Cursor: uninstall ms-vscode.PowerShell" -MarkChange
} else {
    Write-Host "  - Cursor CLI (cursor) not found. Skipping Cursor uninstall."
}

Write-Host ""

# 3) إعداد Default Terminal Profile ليستخدم PowerShell 7
Write-Host "[3] Configure Default Terminal Profile to use PowerShell 7..."

$pwshPathCmd = Get-Command pwsh -ErrorAction SilentlyContinue
if (-not $pwshPathCmd) {
    Write-Warning "Cannot find pwsh.exe path. Skipping terminal profile configuration."
} else {
    $pwshPath = $pwshPathCmd.Source
    Write-Host "  - pwsh path: $pwshPath"

    $psProfileName = "BThwani PowerShell 7"

    $targets = @(
        @{ Name = "VS Code";   Path = (Join-Path $env:APPDATA 'Code\User\settings.json') },
        @{ Name = "Cursor";    Path = (Join-Path $env:APPDATA 'Cursor\User\settings.json') }
    )

    foreach ($t in $targets) {
        $name = $t.Name
        $path = $t.Path

        if (-not (Test-Path $path)) {
            Write-Host "  - $name settings not found at: $path (skipping)."
            continue
        }

        Write-Host "  - Updating $name settings at: $path"

        try {
            $jsonRaw = Get-Content -Path $path -Raw -ErrorAction Stop
            if ([string]::IsNullOrWhiteSpace($jsonRaw)) {
                $settings = @{}
            } else {
                $settings = $jsonRaw | ConvertFrom-Json -ErrorAction Stop
            }
        }
        catch {
            Write-Warning "    Failed to read/parse JSON ($name): $($_.Exception.Message)"
            continue
        }

        if (-not ($settings -is [hashtable])) {
            $settings = @{}
        }

        # تأكد من وجود profiles.windows
        if (-not $settings."terminal.integrated.profiles.windows") {
            $settings."terminal.integrated.profiles.windows" = @{}
        }

        $profiles = $settings."terminal.integrated.profiles.windows"

        # إنشاء/تحديث بروفايل PowerShell 7
        $profiles[$psProfileName] = @{
            path = $pwshPath
            icon = "terminal-powershell"
        }

        # تعيينه كبروفايل افتراضي
        $settings."terminal.integrated.defaultProfile.windows" = $psProfileName

        if ($DryRun) {
            Write-Host "    [DRY RUN] Would update $name settings with pwsh 7 default profile."
            continue
        }

        try {
            $settings | ConvertTo-Json -Depth 10 | Out-File -FilePath $path -Encoding UTF8
            Write-Host "    OK: $name settings updated."
            $script:envChanged = $true
        }
        catch {
            Write-Warning "    Failed to write settings for $name: $($_.Exception.Message)"
        }
    }
}

Write-Host ""

# 4) Orchestrator Refresh Hook (if needed)
Write-Host "[4] Orchestrator refresh / health nudge (if needed)..."

if (-not $envChanged) {
    Write-Host "  - No environment-level changes detected. Skipping orchestrator refresh."
} else {
    Write-Host "  - Environment-level changes detected. Checking for ORCR/ORC commands..."
    $orchestratorRefreshAttempted = $true

    if ($DryRun) {
        Write-Host "    [DRY RUN] Would attempt to run ORCR (or ORC) to refresh orchestrator after environment changes."
    } else {
        $orcrCmd = Get-Command ORCR -ErrorAction SilentlyContinue
        if ($orcrCmd) {
            Invoke-SafeCommand -Command 'ORCR' -Description "Run Orchestrator Full Re-Activation (ORCR) after environment changes"
        } else {
            $orcCmd = Get-Command ORC -ErrorAction SilentlyContinue
            if ($orcCmd) {
                Invoke-SafeCommand -Command 'ORC' -Description "Run Orchestrator Pulse (ORC) after environment changes"
            } else {
                Write-Host "  - Orchestrator commands (ORCR/ORC) not found in current session."
                Write-Host "    You can manually run your preferred orchestrator command after this script."
            }
        }
    }
}

Write-Host ""

# 5) ملخص نهائي
Write-Host "========================================"
Write-Host " Summary"
Write-Host "========================================"
Write-Host " - PowerShell 7 active: $($psVer.ToString())"
Write-Host " - Environment changes detected: $envChanged"
Write-Host " - Tried to uninstall PowerShell Extension from VS Code / Cursor (if CLIs exist)."
Write-Host " - Configured (or attempted to configure) VS Code/Cursor terminal to use:"
Write-Host "     Profile: BThwani PowerShell 7"
Write-Host "     Path:    $pwshPath"
Write-Host " - Orchestrator refresh attempted: $orchestratorRefreshAttempted"

if ($DryRun) {
    Write-Host " - Mode: DRY RUN (no changes were actually written)." -ForegroundColor Yellow
}

Write-Host "`nDone."
