param(
    [Parameter(ValueFromRemainingArguments = $true)]
    [string[]]$Args
)

Set-StrictMode -Version Latest
$ErrorActionPreference = "Stop"

$rootDir = Join-Path $PSScriptRoot ".." ".." | Resolve-Path
Set-Location $rootDir

# For now, app-user build is represented by full backend build + Playwright project checks
npm run build
npm run test:playwright:app-user


