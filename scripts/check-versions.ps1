param(
  [string]$Root = "."
)

Write-Host "=== [CHECK] package.json versions ==="

Get-ChildItem -Path $Root -Recurse -Filter "package.json" -File -ErrorAction SilentlyContinue |
  Where-Object {
    $_.FullName -notlike "*\node_modules\*" -and
    $_.FullName -notlike "*\.next\*" -and
    $_.FullName -notlike "*\dist\*"
  } |
  ForEach-Object {
    try {
      $json = Get-Content $_.FullName -Raw | ConvertFrom-Json

      [PSCustomObject]@{
        Path    = $_.FullName
        Name    = $json.name
        Version = $json.version
      }
    } catch {
      Write-Warning "Failed to parse $($_.FullName): $($_.Exception.Message)"
    }
  } |
  Sort-Object Name, Path |
  Format-Table -AutoSize
