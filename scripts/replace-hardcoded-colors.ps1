param(
  [string]$RootPath = "apps"
)

$replacements = @{
  "'#eee'"    = "colors.neutral.surface"
  "'#FF4444'" = "colors.semantic.error"
  "'#FFF3CD'" = "colors.semantic.warningSurface"
  "'#999999'" = "colors.neutral.muted"
  "'#856404'" = "colors.semantic.warning"
  "'#FFD700'" = "colors.accent.gold"
  "'#9C27B0'" = "colors.accent.purple"
  "'#333'"    = "colors.neutral.text"
  "'#ccc'"    = "colors.neutral.border"
}

Get-ChildItem -Path $RootPath -Recurse -File -Include '*.tsx' |
  Where-Object { $_.FullName -notmatch 'node_modules' } |
  ForEach-Object {
    $content = Get-Content $_.FullName -Raw

    foreach ($from in $replacements.Keys) {
      $to      = $replacements[$from]
      $pattern = [regex]::Escape($from)
      $content = $content -replace $pattern, $to
    }

    Set-Content $_.FullName $content
  }

Write-Host "✅ Color migration completed for path: $RootPath"
