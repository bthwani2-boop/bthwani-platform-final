#!/usr/bin/env pwsh
# Quick runner for file inventory

param(
    [switch]$FullScan,
    [switch]$AutoUpdate,
    [int]$Interval = 60
)

$scriptPath = Join-Path $PSScriptRoot "analysis" "comprehensive-file-inventory.ps1"

if (-not (Test-Path $scriptPath)) {
    Write-Host "Error: Inventory script not found: $scriptPath" -ForegroundColor Red
    exit 1
}

& $scriptPath -FullScan:$FullScan -AutoUpdate:$AutoUpdate -UpdateIntervalMinutes $Interval
