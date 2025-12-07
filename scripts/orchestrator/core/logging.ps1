# ======================================================
# Logging Utilities
# ======================================================
# Shared logging functions for all layers
# ======================================================

function Write-Info {
    param(
        [Parameter(Mandatory = $true)]
        [string]$Message
    )
    Write-Host "[INFO ] $Message" -ForegroundColor Cyan
}

function Write-Notice {
    param(
        [Parameter(Mandatory = $true)]
        [string]$Message
    )
    Write-Host "[NOTE ] $Message" -ForegroundColor Yellow
}

function Write-Ok {
    param(
        [Parameter(Mandatory = $true)]
        [string]$Message
    )
    Write-Host "[ OK  ] $Message" -ForegroundColor Green
}

function Write-Warn {
    param(
        [Parameter(Mandatory = $true)]
        [string]$Message
    )
    Write-Host "[WARN ] $Message" -ForegroundColor DarkYellow
}

function Write-Fatal {
    param(
        [Parameter(Mandatory = $true)]
        [string]$Message,
        [int]$ExitCode = 1
    )
    Write-Error "[FATAL] $Message"
    try { Stop-Transcript | Out-Null } catch { }
    exit $ExitCode
}

function Save-Json {
    param(
        [Parameter(Mandatory = $true)]
        [object]$Data,
        [Parameter(Mandatory = $true)]
        [string]$Path
    )
    
    $json = $Data | ConvertTo-Json -Depth 20
    $dir = Split-Path -Parent $Path
    if (-not (Test-Path $dir)) {
        New-Item -ItemType Directory -Path $dir -Force | Out-Null
    }
    $json | Out-File -FilePath $Path -Encoding UTF8
    return $Path
}

