param(
  [string]$RootPath = "apps"
)

# خريطة استبدال الأحجام المباشرة بـ textVariants
$fontSizeReplacements = @{
  'fontSize: 32' = '...typography.textVariants.displayLg'
  'fontSize: 28' = '...typography.textVariants.headingLg'
  'fontSize: 13' = '...typography.textVariants.bodySm'
  'fontSize: 11' = '...typography.textVariants.captionXs'
  'fontSize: 10' = '...typography.textVariants.micro'
}

# استبدال في StyleSheet objects
$styleSheetReplacements = @{
  'fontSize: 32,' = '...typography.textVariants.displayLg,'
  'fontSize: 28,' = '...typography.textVariants.headingLg,'
  'fontSize: 13,' = '...typography.textVariants.bodySm,'
  'fontSize: 11,' = '...typography.textVariants.captionXs,'
  'fontSize: 10,' = '...typography.textVariants.micro,'
}

Get-ChildItem -Path $RootPath -Recurse -File -Include '*.tsx' |
  Where-Object { $_.FullName -notmatch 'node_modules' } |
  ForEach-Object {
    $content = Get-Content $_.FullName -Raw

    # استبدال في inline styles
    foreach ($from in $fontSizeReplacements.Keys) {
      $to = $fontSizeReplacements[$from]
      $pattern = [regex]::Escape($from)
      $content = $content -replace $pattern, $to
    }

    # استبدال في StyleSheet objects
    foreach ($from in $styleSheetReplacements.Keys) {
      $to = $styleSheetReplacements[$from]
      $pattern = [regex]::Escape($from)
      $content = $content -replace $pattern, $to
    }

    Set-Content $_.FullName $content
  }

Write-Host "✅ Typography fontSize migration completed for path: $RootPath"
