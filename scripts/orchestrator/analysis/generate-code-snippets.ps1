# ======================================================
# Generate Code Snippets for Fixes
# ======================================================
# توليد snippets للتصحيحات المطلوبة
# ======================================================

function Invoke-GenerateCodeSnippets {
    param(
        [Parameter(Mandatory = $true)]
        [string]$RepoRoot,
        
        [Parameter(Mandatory = $false)]
        [string]$ReportsDir
    )
    
    if (-not $ReportsDir) {
        $ReportsDir = Join-Path $RepoRoot "registry" "orchestrator" "reports"
    }
    
    Write-Host "=== Generate Code Snippets ===" -ForegroundColor Cyan
    
    # Load action plan
    $actionPlanPath = Join-Path $ReportsDir "reverse-operational-action-plan.json"
    if (-not (Test-Path $actionPlanPath)) {
        Write-Error "Action plan not found. Run reverse-operational-analysis.ps1 first."
        return
    }
    
    $actionPlan = Get-Content $actionPlanPath -Raw | ConvertFrom-Json
    $actionItems = $actionPlan.actionItems
    
    Write-Host "  Generating code snippets for $($actionItems.Count) action items..." -ForegroundColor Gray
    
    $snippets = @()
    
    foreach ($item in $actionItems) {
        $snippet = [PSCustomObject]@{
            operationId = $item.operationId
            issue = $item.issue
            action = $item.action
            priority = $item.priority
            codeSnippets = @()
        }
        
        # Generate snippets based on missing links
        if ($item.missingLinks -contains "backend") {
            $snippet.codeSnippets += [PSCustomObject]@{
                type = "backend_controller"
                file = "TBD: services/{service}/src/interfaces/controllers/{controller}.controller.ts"
                snippet = @"
@Controller('api/{service}')
export class {Controller}Controller {
  @$($item.method.ToUpper())('$($item.path)')
  @ApiOperation({ operationId: '$($item.operationId)' })
  async {method}(): Promise<any> {
    // TODO: Implement endpoint
    throw new NotImplementedException();
  }
}
"@
            }
        }
        
        if ($item.missingLinks -contains "openapi") {
            $snippet.codeSnippets += [PSCustomObject]@{
                type = "openapi_spec"
                file = "TBD: contracts/services/{service}.openapi.yaml"
                snippet = @"
paths:
  $($item.path):
    $($item.method):
      operationId: $($item.operationId)
      summary: TBD
      description: TBD
      responses:
        '200':
          description: Success
"@
            }
        }
        
        if ($item.missingLinks -contains "frontend") {
            $snippet.codeSnippets += [PSCustomObject]@{
                type = "frontend_client"
                file = "TBD: apps/{app}/src/services/api/{service}.ts"
                snippet = @"
export const $($item.operationId) = async (params: any) => {
  return apiClient.$($item.method.ToLower())('$($item.path)', params);
};
"@
            }
        }
        
        if ($item.missingLinks -contains "traceability") {
            $snippet.codeSnippets += [PSCustomObject]@{
                type = "traceability_entry"
                file = "TBD: TRACEABILITY/{surface}/TRACEABILITY.json"
                snippet = @"
{
  "screen_id": "TBD",
  "endpoints": [
    "$($item.path)"
  ],
  "operation_id": "$($item.operationId)"
}
"@
            }
        }
        
        $snippets += $snippet
    }
    
    # Generate snippets report
    $snippetsReport = [PSCustomObject]@{
        timestamp = (Get-Date).ToString("o")
        totalSnippets = $snippets.Count
        snippets = $snippets
    }
    
    $snippetsPath = Join-Path $ReportsDir "code-snippets-for-fixes.json"
    $snippetsReport | ConvertTo-Json -Depth 10 | Out-File $snippetsPath -Encoding UTF8
    
    # Generate text file with snippets
    $snippetsText = @()
    foreach ($snippet in $snippets) {
        $snippetsText += "=== $($snippet.operationId) ==="
        $snippetsText += "Issue: $($snippet.issue)"
        $snippetsText += "Action: $($snippet.action)"
        $snippetsText += "Priority: $($snippet.priority)"
        $snippetsText += ""
        
        foreach ($codeSnippet in $snippet.codeSnippets) {
            $snippetsText += "--- $($codeSnippet.type) ---"
            $snippetsText += "File: $($codeSnippet.file)"
            $snippetsText += ""
            $snippetsText += $codeSnippet.snippet
            $snippetsText += ""
        }
        
        $snippetsText += "---"
        $snippetsText += ""
    }
    
    $snippetsTextPath = Join-Path $ReportsDir "code-snippets-for-fixes.txt"
    $snippetsText -join "`n" | Out-File $snippetsTextPath -Encoding UTF8
    
    Write-Host "`n✅ Code snippets saved to:" -ForegroundColor Green
    Write-Host "   - code-snippets-for-fixes.json" -ForegroundColor White
    Write-Host "   - code-snippets-for-fixes.txt" -ForegroundColor White
    
    return $snippetsReport
}
