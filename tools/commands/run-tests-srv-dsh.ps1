param(
    [Parameter(ValueFromRemainingArguments = $true)]
    [string[]]$Args
)

Set-StrictMode -Version Latest
$ErrorActionPreference = "Stop"

$rootDir = Join-Path $PSScriptRoot ".." ".." | Resolve-Path
Set-Location $rootDir

npm run test:e2e:dsh


