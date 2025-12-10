# Script Pack: Analyze repository structure and dependencies and generate an ANALYZE plan first (no direct APPLY yet)

**Session ID:** ORCH-SESSION-20251209-220221-9ed8761d  
**Generated At:** 2025-12-09T22:03:17.8010667+03:00

## Scripts by Category

### map

Cross-layer mapping (OpenAPI ↔ Backend ↔ Frontend ↔ Dashboards ↔ SSOT)

#### map-backend-frontend.ps1

**Path:** $(@{category=map; name=map-backend-frontend.ps1; path=C:\Users\b\Documents\GitHub\bthwani-platform\scripts\orchestrator\analysis\map-backend-frontend.ps1; relativePath=./scripts/orchestrator/analysis/map-backend-frontend.ps1; command=pwsh -NoProfile -ExecutionPolicy Bypass -File "./scripts/orchestrator/analysis/map-backend-frontend.ps1"; description=Cross-layer mapping (OpenAPI ↔ Backend ↔ Frontend ↔ Dashboards ↔ SSOT)}.relativePath)\n
**Command:**\n`powershell\npwsh -NoProfile -ExecutionPolicy Bypass -File "./scripts/orchestrator/analysis/map-backend-frontend.ps1"\n`\n\n#### map-frontend-ssot.ps1

**Path:** $(@{category=map; name=map-frontend-ssot.ps1; path=C:\Users\b\Documents\GitHub\bthwani-platform\scripts\orchestrator\analysis\map-frontend-ssot.ps1; relativePath=./scripts/orchestrator/analysis/map-frontend-ssot.ps1; command=pwsh -NoProfile -ExecutionPolicy Bypass -File "./scripts/orchestrator/analysis/map-frontend-ssot.ps1"; description=Cross-layer mapping (OpenAPI ↔ Backend ↔ Frontend ↔ Dashboards ↔ SSOT)}.relativePath)\n
**Command:**\n`powershell\npwsh -NoProfile -ExecutionPolicy Bypass -File "./scripts/orchestrator/analysis/map-frontend-ssot.ps1"\n`\n\n#### map-openapi-backend.ps1

**Path:** $(@{category=map; name=map-openapi-backend.ps1; path=C:\Users\b\Documents\GitHub\bthwani-platform\scripts\orchestrator\analysis\map-openapi-backend.ps1; relativePath=./scripts/orchestrator/analysis/map-openapi-backend.ps1; command=pwsh -NoProfile -ExecutionPolicy Bypass -File "./scripts/orchestrator/analysis/map-openapi-backend.ps1"; description=Cross-layer mapping (OpenAPI ↔ Backend ↔ Frontend ↔ Dashboards ↔ SSOT)}.relativePath)\n
**Command:**\n`powershell\npwsh -NoProfile -ExecutionPolicy Bypass -File "./scripts/orchestrator/analysis/map-openapi-backend.ps1"\n`\n\n
### scan

Structure, files, inventory scanning

#### scan-external-folder.ps1

**Path:** $(@{category=scan; name=scan-external-folder.ps1; path=C:\Users\b\Documents\GitHub\bthwani-platform\scripts\intake\scan-external-folder.ps1; relativePath=./scripts/intake/scan-external-folder.ps1; command=pwsh -NoProfile -ExecutionPolicy Bypass -File "./scripts/intake/scan-external-folder.ps1"; description=Structure, files, inventory scanning}.relativePath)\n
**Command:**\n`powershell\npwsh -NoProfile -ExecutionPolicy Bypass -File "./scripts/intake/scan-external-folder.ps1"\n`\n\n
### validate

OpenAPI, SSoT, schema validation

#### validate-operationid-consistency.ps1

**Path:** $(@{category=validate; name=validate-operationid-consistency.ps1; path=C:\Users\b\Documents\GitHub\bthwani-platform\scripts\orchestrator\analysis\validate-operationid-consistency.ps1; relativePath=./scripts/orchestrator/analysis/validate-operationid-consistency.ps1; command=pwsh -NoProfile -ExecutionPolicy Bypass -File "./scripts/orchestrator/analysis/validate-operationid-consistency.ps1"; description=OpenAPI, SSoT, schema validation}.relativePath)\n
**Command:**\n`powershell\npwsh -NoProfile -ExecutionPolicy Bypass -File "./scripts/orchestrator/analysis/validate-operationid-consistency.ps1"\n`\n\n
## All Commands (Copy-Paste Ready)
`powershell
pwsh -NoProfile -ExecutionPolicy Bypass -File "./scripts/intake/scan-external-folder.ps1"
`\n\n`powershell
pwsh -NoProfile -ExecutionPolicy Bypass -File "./scripts/orchestrator/analysis/validate-operationid-consistency.ps1"
`\n\n`powershell
pwsh -NoProfile -ExecutionPolicy Bypass -File "./scripts/orchestrator/analysis/map-backend-frontend.ps1"
`\n\n`powershell
pwsh -NoProfile -ExecutionPolicy Bypass -File "./scripts/orchestrator/analysis/map-frontend-ssot.ps1"
`\n\n`powershell
pwsh -NoProfile -ExecutionPolicy Bypass -File "./scripts/orchestrator/analysis/map-openapi-backend.ps1"
`\n\n
## Verification Commands
`powershell
pwsh -NoProfile -ExecutionPolicy Bypass -File "./scripts/orchestrator/verify-script-results.ps1" -SessionId "ORCH-SESSION-20251209-220221-9ed8761d"
`\n\n`powershell
pwsh -NoProfile -ExecutionPolicy Bypass -File "./scripts/orchestrator/verify-diff-master.ps1" -SessionId "ORCH-SESSION-20251209-220221-9ed8761d"
`\n\n`powershell
pwsh -NoProfile -ExecutionPolicy Bypass -File "./scripts/orchestrator/verify-classification.ps1" -SessionId "ORCH-SESSION-20251209-220221-9ed8761d"
`\n\n`powershell
pwsh -NoProfile -ExecutionPolicy Bypass -File "./scripts/orchestrator/verify-rules-compliance.ps1" -SessionId "ORCH-SESSION-20251209-220221-9ed8761d"
`\n\n`powershell
pwsh -NoProfile -ExecutionPolicy Bypass -File "./scripts/orchestrator/verify-no-placeholders.ps1" -SessionId "ORCH-SESSION-20251209-220221-9ed8761d"
`\n\n
