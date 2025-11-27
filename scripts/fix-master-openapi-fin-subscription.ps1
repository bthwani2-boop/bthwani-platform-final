param(
  [string]$OpenApiPath = "oas\Master_OpenAPI.yaml",
  [switch]$RunCheck
)

Write-Host "=== BThwani - Fix fin_subscription_status, /api/bi/alerts & tags in OpenAPI ===" -ForegroundColor Cyan

# 1) تأكيد المسار وأخذ نسخة احتياطية
try {
  $fullPath = (Resolve-Path $OpenApiPath -ErrorAction Stop).Path
} catch {
  Write-Error "OpenAPI file not found at path: $OpenApiPath"
  exit 1
}

$timestamp  = Get-Date -Format "yyyyMMdd-HHmmss"
$backupPath = "$fullPath.bak_$timestamp"

Copy-Item $fullPath $backupPath -Force
Write-Host "Backup created: $backupPath" -ForegroundColor Yellow

# 2) تحميل الملف كسطور
$text  = Get-Content $fullPath -Raw -Encoding UTF8
$lines = $text -split "`r?`n"

# 3) إصلاح سطر الوصف المكسور لـ fin_subscription_status
for ($i = 0; $i -lt $lines.Length; $i++) {
  if ($lines[$i] -match 'operationId:\s*fin_subscription_status') {
    # ابحث عن سطر description المكسور في نفس البلوك
    for ($j = $i; $j -lt $lines.Length; $j++) {
      if ($lines[$j] -match 'description:\s*"Get status of a specific subscription\.') {
        Write-Host "Fixing broken description line at line $($j+1)" -ForegroundColor Yellow
        $lines[$j] = '      description: Get status of a specific subscription.'
        break
      }
      if ($lines[$j] -match '^\s*(get|post|put|delete|patch|options|head):\s*$' -and $j -ne $i) {
        break
      }
    }
    break
  }
}

# 4) إزالة أي تكرار لمفتاح paths: في الجذر (الإبقاء على أول واحد فقط)
$seenPaths  = $false
$cleanLines = New-Object System.Collections.Generic.List[string]

for ($i = 0; $i -lt $lines.Length; $i++) {
  $line = $lines[$i]
  if ($line -match '^[ \t]*paths:\s*$') {
    if (-not $seenPaths) {
      $seenPaths = $true
      $cleanLines.Add($line)
    } else {
      Write-Host "Removing duplicate 'paths:' at line $($i+1)" -ForegroundColor Yellow
      continue
    }
  } else {
    $cleanLines.Add($line)
  }
}
$lines = $cleanLines.ToArray()

# 5) التأكد من وجود operationId fin_subscription_status (إضافة البلوك لو مفقود)
$hasFinOp = $false
foreach ($line in $lines) {
  if ($line -match 'operationId:\s*fin_subscription_status') {
    $hasFinOp = $true
    break
  }
}

if (-not $hasFinOp) {
  Write-Host "operationId 'fin_subscription_status' not found. Injecting new block under paths." -ForegroundColor Cyan

  $insertIndex   = $lines.Length
  $lastPathIndex = -1

  for ($i = 0; $i -lt $lines.Length; $i++) {
    if ($lines[$i] -match '^[ \t]*/api/') {
      $lastPathIndex = $i
    }

    if ($lines[$i] -match '^[ \t]*components:\s*$') {
      if ($lastPathIndex -ge 0) {
        $insertIndex = $lastPathIndex + 1
      } else {
        $insertIndex = $i
      }
      break
    }
  }

  if ($insertIndex -eq $null -or $insertIndex -gt $lines.Length) {
    if ($lastPathIndex -ge 0) {
      $insertIndex = $lastPathIndex + 1
    } else {
      $insertIndex = $lines.Length
    }
  }

  $block = @(
'  /api/fin/subscriptions/{id}/status:',
'    get:',
'      operationId: fin_subscription_status',
'      summary: Get subscription status',
'      description: Get status of a specific subscription.',
'      parameters:',
'        - name: id',
'          in: path',
'          required: true',
'          schema:',
'            type: string',
'      responses:',
'        ''200'':',
'          description: Subscription status retrieved'
  )

  $before = @()
  $after  = @()

  if ($insertIndex -le 0) {
    $before = @()
  } else {
    $before = $lines[0..($insertIndex - 1)]
  }

  if ($insertIndex -ge $lines.Length) {
    $after = @()
  } else {
    $after = $lines[$insertIndex..($lines.Length - 1)]
  }

  $lines = @()
  $lines += $before
  $lines += $block
  $lines += $after
} else {
  Write-Host "operationId 'fin_subscription_status' already exists. Skipping block injection." -ForegroundColor DarkYellow
}

# 6) إزالة أي تكرارات لـ /api/bi/alerts: (الإبقاء على أول واحد فقط)
$alertsIndices = @()
for ($i = 0; $i -lt $lines.Length; $i++) {
  if ($lines[$i] -match '^[ \t]*/api/bi/alerts:\s*$') {
    $alertsIndices += $i
  }
}

if ($alertsIndices.Count -gt 1) {
  Write-Host "/api/bi/alerts: appears $($alertsIndices.Count) time(s). Removing duplicates (keeping first)." -ForegroundColor Yellow

  $keepIndex = $alertsIndices[0]
  $toRemoveRanges = @()

  for ($k = 1; $k -lt $alertsIndices.Count; $k++) {
    $start = $alertsIndices[$k]
    $indentMatch = [regex]::Match($lines[$start], '^[ \t]*')
    $indent = $indentMatch.Value.Length
    $end   = $start + 1

    while ($end -lt $lines.Length) {
      $line = $lines[$end]
      if ($line -match '^\s*$') {
        $end++
        continue
      }

      $nextIndentMatch = [regex]::Match($line, '^[ \t]*')
      $nextIndent = $nextIndentMatch.Value.Length

      if ($nextIndent -le $indent -and $line -match '^[ \t]*/') {
        break
      }

      $end++
    }

    Write-Host "Will remove duplicate /api/bi/alerts: block from lines $($start+1) to $end" -ForegroundColor Yellow
    $toRemoveRanges += ,@($start, $end)
  }

  $newLines = New-Object System.Collections.Generic.List[string]
  $removeMask = New-Object System.Collections.BitArray($lines.Length, $false)

  foreach ($range in $toRemoveRanges) {
    $s = $range[0]
    $e = $range[1]
    for ($i = $s; $i -lt $e; $i++) {
      $removeMask.Set($i, $true)
    }
  }

  for ($i = 0; $i -lt $lines.Length; $i++) {
    if (-not $removeMask.Get($i)) {
      $newLines.Add($lines[$i])
    }
  }

  $lines = $newLines.ToArray()
} elseif ($alertsIndices.Count -eq 1) {
  Write-Host "/api/bi/alerts: appears 1 time(s). No duplicate blocks to remove." -ForegroundColor DarkYellow
}

# 7) إزالة أي تكرار لمفتاح tags داخل نفس الـ operation (get/post/put/delete/patch/...)
$finalLines = New-Object System.Collections.Generic.List[string]

$inOp = $false
$opIndent = 0
$tagsSeenInOp = $false

for ($i = 0; $i -lt $lines.Length; $i++) {
  $line   = $lines[$i]
  $indent = ([regex]::Match($line, '^[ \t]*')).Value.Length

  # الدخول في بلوك operation جديد
  if ($line -match '^[ \t]*(get|post|put|delete|patch|options|head):\s*$') {
    $inOp = $true
    $opIndent = $indent
    $tagsSeenInOp = $false
    $finalLines.Add($line)
    continue
  }

  # الخروج من بلوك operation عندما نقلل الإندنت أو نواجه مفتاح مستوى أعلى
  if ($inOp -and $indent -le $opIndent -and $line -match '^[ \t]*\S') {
    $inOp = $false
    $tagsSeenInOp = $false
  }

  if ($inOp -and $line -match '^([ \t]+)(?:"tags"|''tags''|tags):\s*$') {
    $tagsIndent = $matches[1].Length
    if ($tagsSeenInOp) {
      Write-Host "Removing duplicate 'tags' block at line $($i+1) (indent=$tagsIndent)" -ForegroundColor Yellow

      # تخطي بلوك الـ tags (كل السطور ذات الإندنت الأكبر)
      $j = $i + 1
      while ($j -lt $lines.Length) {
        $nextLine = $lines[$j]
        if ($nextLine -match '^\s*$') {
          $j++
          continue
        }

        $nextIndent = ([regex]::Match($nextLine, '^[ \t]*')).Value.Length
        if ($nextIndent -le $tagsIndent) {
          break
        }
        $j++
      }

      $i = $j - 1
      continue
    } else {
      $tagsSeenInOp = $true
      $finalLines.Add($line)
      continue
    }
  }

  $finalLines.Add($line)
}

$lines = $finalLines.ToArray()

# 8) حفظ الملف
Set-Content -Path $fullPath -Value ($lines -join "`r`n") -Encoding UTF8
Write-Host "Done. Updated $fullPath" -ForegroundColor Green

# 9) خيار تشغيل check:openapi
if ($RunCheck) {
  Write-Host "Running: pnpm check:openapi" -ForegroundColor Cyan
  pnpm check:openapi
}
