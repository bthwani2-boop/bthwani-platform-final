# SSoT Gaps Mapping Script
# Applies service_code mapping rules to close gaps

param(
    [string]$Mode = "preview",  # preview or apply
    [string]$TemplateFile = "reports/gaps/service_code_gaps_mapping_template.csv",
    [string]$GapsFile = "reports/gaps/service_code_gaps.csv",
    [string]$UniverseFile = "registry/master/Master_OPERATIONS_UNIVERSE_normalized.csv"
)

Write-Host "🔧 SSoT Gaps Mapping - Mode: $Mode" -ForegroundColor Green

# Load files
$template = Import-Csv $TemplateFile
$gaps = Import-Csv $GapsFile
$universe = Import-Csv $UniverseFile

Write-Host "📊 Loaded $($template.Count) mapping rules" -ForegroundColor Cyan
Write-Host "📊 Loaded $($gaps.Count) gaps to fix" -ForegroundColor Cyan
Write-Host "📊 Loaded $($universe.Count) universe operations" -ForegroundColor Cyan

# Create mapping dictionary
$mapping = @{}
foreach ($rule in $template) {
    if ($rule.service_code_target -and $rule.service_code_target -ne "") {
        $key = "$($rule.surface_id)|$($rule.uid_prefix)"
        $mapping[$key] = @{
            service_code = $rule.service_code_target
            notes = $rule.notes
            }
        }
}

Write-Host "📋 Created $($mapping.Count) mapping rules" -ForegroundColor Yellow

# Apply mappings
$applied = 0
$previewChanges = @()

foreach ($gap in $gaps) {
    $uid_prefix = if ($gap.op_uid -match "^([^:]+):") { $matches[1] } else { "UNKNOWN" }
    $key = "$($gap.surface_id)|$uid_prefix"

    if ($mapping.ContainsKey($key)) {
        $newServiceCode = $mapping[$key].service_code

        # Find corresponding universe record
        $universeRecord = $universe | Where-Object {
            $_.op_uid -eq $gap.op_uid -and
            $_.http_method -eq $gap.http_method -and
            $_.path_or_route -eq $gap.path_or_route
        }

        if ($universeRecord) {
            if ($Mode -eq "preview") {
                $previewChanges += @{
                    op_uid = $gap.op_uid
                    old_service_code = $universeRecord.service_code
                    new_service_code = $newServiceCode
                    notes = $mapping[$key].notes
                }
    } else {
                # Apply the change
                $universeRecord.service_code = $newServiceCode
                $applied++

                Write-Host "✅ Updated: $($gap.op_uid) -> $newServiceCode" -ForegroundColor Green
            }
        }
    }
}

if ($Mode -eq "preview") {
    Write-Host "👀 Preview Mode - Would apply $($previewChanges.Count) changes:" -ForegroundColor Yellow
    $previewChanges | Select-Object -First 10 | ForEach-Object {
        Write-Host "  $($_.op_uid): $($_.old_service_code) -> $($_.new_service_code) ($($_.notes))"
    }
    if ($previewChanges.Count -gt 10) {
        Write-Host "  ... and $($previewChanges.Count - 10) more changes"
    }
} else {
    # Save updated universe
    $universe | Export-Csv $UniverseFile -NoTypeInformation -Encoding UTF8
    Write-Host "💾 Applied $applied changes and saved to $UniverseFile" -ForegroundColor Green
}

Write-Host "🎉 Gaps mapping completed!" -ForegroundColor Green