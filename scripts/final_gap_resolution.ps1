# Final gap resolution - classify remaining UNKNOWN and empty service codes

Write-Host "============================================================="
Write-Host "  BThwani - Final Gap Resolution"
Write-Host "  Classifying remaining UNKNOWN and empty service codes"
Write-Host "  Time: $(Get-Date)"
Write-Host "============================================================="

$repoRoot = "C:\Users\b\Documents\GitHub\bthwani-platform"
$universeFile = "$repoRoot\registry\master\Master_OPERATIONS_UNIVERSE_normalized.csv"

Write-Host "[1] Reading universe operations..."
$universe = Import-Csv $universeFile

Write-Host "[2] Analyzing remaining gaps..."
$unknownServiceCode = $universe | Where-Object { $_.service_code -eq "UNKNOWN" -or [string]::IsNullOrEmpty($_.service_code) }
Write-Host "Found $($unknownServiceCode.Count) operations with UNKNOWN or empty service_code"

# Classify based on path patterns
$changes = 0
foreach ($op in $unknownServiceCode) {
    $path = $op.path_or_route
    $currentService = $op.service_code

    if ($path -like "/api/dls*" -or $path -like "/api/dsh*") { $newService = "DSH" }
    elseif ($path -like "/api/amn*") { $newService = "AMN" }
    elseif ($path -like "/api/knz*") { $newService = "KNZ" }
    elseif ($path -like "/api/arb*") { $newService = "ARB" }
    elseif ($path -like "/api/snd*") { $newService = "SND" }
    elseif ($path -like "/api/mrf*") { $newService = "MRF" }
    elseif ($path -like "/api/esf*") { $newService = "ESF" }
    elseif ($path -like "/api/kawader*") { $newService = "KWD" }
    elseif ($path -like "/api/wlt*" -or $path -like "/wallet/*") { $newService = "WLT" }
    elseif ($path -like "/api/fin*" -or $path -like "/fin/*") { $newService = "FIN" }
    elseif ($path -like "/api/hr*") { $newService = "HR" }
    elseif ($path -like "/api/control-plane*" -or $path -like "/api/admin*") { $newService = "CONTROLPLANE" }
    elseif ($path -like "/api/bi*") { $newService = "CONTROLPLANE" }
    elseif ($path -like "/api/services*") { $newService = "CONTROLPLANE" }
    elseif ($path -like "/api/gov*") { $newService = "CONTROLPLANE" }
    elseif ($path -like "/api/products*") { $newService = "CONTROLPLANE" }
    elseif ($path -like "/api/fleet*") { $newService = "DSH" }
    elseif ($path -like "/api/tech*") { $newService = "CONTROLPLANE" }
    elseif ($path -like "/api/mkt*") { $newService = "CONTROLPLANE" }
    elseif ($path -like "/api/support*") { $newService = "CONTROLPLANE" }
    elseif ($path -like "/api/notifications*") { $newService = "CONTROLPLANE" }
    elseif ($path -like "/assets/*") { $newService = "ASSETS" }
    elseif ($path -like "/pay/*") { $newService = "WLT" }
    elseif ($op.op_type -eq "route") { $newService = "IGNORE" } # Frontend routes
    else { $newService = "GENERAL" }

    if ($newService -ne $currentService -and $newService -ne "IGNORE") {
        $op.service_code = $newService
        $changes++
        Write-Host "  Updated: $($op.op_uid) -> $newService"
    }
}

Write-Host "[3] Applied $changes service code updates"

if ($changes -gt 0) {
    # Save updated universe
    $universe | Export-Csv -Path "$universeFile.tmp" -NoTypeInformation -Encoding UTF8

    # Backup and replace
    Copy-Item $universeFile "$universeFile.backup.$(Get-Date -Format 'yyyyMMdd_HHmmss')"
    Move-Item "$universeFile.tmp" $universeFile -Force

    Write-Host "[4] Universe updated with new service codes"
}

# Final check
$remainingGaps = $universe | Where-Object { $_.service_code -eq "UNKNOWN" -or [string]::IsNullOrEmpty($_.service_code) }
Write-Host "[5] Final check: $($remainingGaps.Count) operations still have UNKNOWN/empty service_code"

Write-Host "============================================================="
Write-Host " Final gap resolution completed"
Write-Host " Updates applied: $changes"
Write-Host " Remaining gaps: $($remainingGaps.Count)"
Write-Host "============================================================="
