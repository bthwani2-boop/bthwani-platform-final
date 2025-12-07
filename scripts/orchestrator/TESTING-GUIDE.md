# Orchestrator Testing Guide
# دليل اختبار الأوركسترا

**تاريخ الإنشاء:** 2025-12-07  
**Created:** 2025-12-07

---

## 🧪 Testing Strategy / استراتيجية الاختبار

### Unit Tests (Per Layer)

Each layer can be tested independently:

```powershell
# Test Layer 0: Governance
. scripts/orchestrator/core/governance.ps1
Test-OrchestratorIsSingleSource -OperationType "analyze"

# Test Layer 1: Config
. scripts/orchestrator/core/config-loader.ps1
$config = Load-OrchestratorConfig -RepoRoot $RepoRoot -ConfigRoot $ConfigRoot

# Test Layer 2: SSoT
. scripts/orchestrator/ssot/ssot-validator.ps1
$presence = Test-SSoTPresence -CanonicalFiles $config.canonicalSSoTFiles -RepoRoot $RepoRoot

# Test Layer 3: Naming
. scripts/orchestrator/naming/naming-enforcer.ps1
$violations = Test-NamingCompliance -FileName "active-report.json" -FileType "orchestrator-report"

# Test Layer 4: Dependencies
. scripts/orchestrator/dependencies/dependency-scanner.ps1
$deps = Scan-AllDependencies -RepoRoot $RepoRoot

# Test Layer 5: Analysis
. scripts/orchestrator/analysis/full-root-analysis.ps1
$analysis = Invoke-FullRootDeepAnalysis -RepoRoot $RepoRoot -KeyDirs $config.keyDirs -TreeDefinition $treeDef

# Test Layer 8: Reports
. scripts/orchestrator/reports/report-manager.ps1
$reportPath = Save-ActiveReport -ReportData @{} -ReportsDir $ReportsDir -Task "test" -SessionId "TEST-001"

# Test Layer 10: Decisions
. scripts/orchestrator/decisions/decision-panel.ps1
# (Interactive - requires user input)

# Test Layer 12: Enforcement
. scripts/orchestrator/enforcement/activation-manager.ps1
$state = Get-OrchestratorState -StatePath $OrchestratorStatePath
Test-OrchestratorActive -State $state
```

### Integration Tests

```powershell
# Test full workflow
pwsh scripts/orchestrator/universal-agent-orchestrator.ps1 -Task "full-analysis" -Mode "analyze"

# Verify outputs
Test-Path "registry/orchestrator-reports/active-report.json"
Test-Path "registry/orchestrator/orchestrator-progress.json"
Test-Path "registry/orchestrator/orchestrator-state.json"
```

### End-to-End Tests

```powershell
# Test activation → analysis → decision panel
pwsh scripts/orchestrator/universal-agent-orchestrator.ps1 -Task "full-analysis" -Mode "analyze"

# Test branch protection
# (Switch to main branch, try apply - should be blocked)

# Test report purging
# (Create old reports, run orchestrator - should move to ToBeRemoved/)
```

---

## ✅ Test Checklist / قائمة الاختبار

- [ ] Layer 0: Governance rules enforced
- [ ] Layer 1: Config loads correctly
- [ ] Layer 2: SSoT validation works
- [ ] Layer 3: Naming enforcement works
- [ ] Layer 4: Dependency scanning works
- [ ] Layer 5: Full-root analysis works
- [ ] Layer 6: Business Logic Graph generation works
- [ ] Layer 7: UI/UX consistency check works
- [ ] Layer 8: Unified report system works (no explosion)
- [ ] Layer 9: Progress tracking works
- [ ] Layer 10: Decision panel appears
- [ ] Layer 11: Git guards work
- [ ] Layer 12: Activation system works
- [ ] Main entry point integrates all layers
- [ ] Legacy file still works

---

**Last Updated:** 2025-12-07

