# Phase Evaluation & Terminal Guard Usage Guide
# دليل استخدام تقييم المراحل وحارس التيرمنال

**Version:** 1.0.0  
**Last Updated:** 2025-12-10

---

## 📋 Overview / نظرة عامة

This guide explains how to use the Phase Evaluation system and Phase-Aware Terminal Guard based on the 12-Phase Blueprint.

---

## 🎯 Quick Start / البدء السريع

### 1. Evaluate Current Phase / تقييم المرحلة الحالية

```powershell
pwsh scripts/orchestrator/tasks/evaluate-phase.ps1
```

**What it does:**
- Reads the 12-Phase Blueprint
- Evaluates all phases from PHASE_0 to PHASE_11 (bottom-up)
- Determines the highest phase that meets all conditions
- Updates `orchestrator-state.json` with:
  - `currentPhase`: The current phase
  - `phaseStatus`: complete or incomplete
  - `nextPhase`: The next phase to work towards
  - `nextPhaseMissing`: What's missing to reach next phase
  - `requiredGuards`: Guards required for current phase

**Output:**
- Console output showing evaluation results
- Updated `orchestrator-state.json`
- Evaluation report in `registry/orchestrator/reports/phase-evaluation-*.json`

---

### 2. Activate Terminal Guard / تفعيل حارس التيرمنال

```powershell
pwsh scripts/orchestrator/tasks/activate-terminal-guard.ps1
```

**What it does:**
- Reads current phase from `orchestrator-state.json`
- Loads phase configuration from 12-Phase Blueprint
- Displays phase-specific terminal guard configuration
- Shows blocked, warned, and allowed commands

**Output:**
- Phase information
- Terminal guard configuration
- Banner with phase message
- List of blocked/warned/allowed commands

---

### 3. Test Command with Terminal Guard / اختبار أمر مع حارس التيرمنال

```powershell
# Load terminal guard
. scripts/orchestrator/guards/terminal-guard.ps1

# Test a command
Test-TerminalCommandAllowed -Command "git push" -RepoRoot $PWD
```

**What it does:**
- Checks if command matches blocked patterns
- Applies phase-specific rules from blueprint
- Returns `$true` if allowed, `$false` if blocked
- Shows warnings for warned commands

---

## 📊 Current Status / الحالة الحالية

Based on the last evaluation:

- **Current Phase:** PHASE_0 (Bootstrap Orchestrator Files)
- **Phase Status:** incomplete
- **Next Phase:** PHASE_1 (Reality Scan)
- **Missing for Next Phase:**
  - `noOrchestratorCoreErrors` - Need to verify orchestrator core components have no errors

---

## 🔄 Integration with ORC Command / التكامل مع أمر ORC

The phase evaluation can be integrated into the ORC command workflow:

```powershell
# ORC will automatically evaluate phase if needed
ORC

# Or explicitly evaluate phase
ORC -Task evaluate-phase
```

---

## 📝 Phase Evaluation Details / تفاصيل تقييم المراحل

### Evaluation Strategy / استراتيجية التقييم

**Bottom-Up Verification:**
- Starts from PHASE_0
- Evaluates each phase sequentially
- Stops at the first phase that doesn't meet conditions
- Returns the highest phase that meets all conditions

### Evidence Sources / مصادر الأدلة

The evaluator reads from:
- `registry/orchestrator/reports/active-report.json`
- `registry/diagnostics/PDDR_SNAPSHOT.json`
- `registry/orchestrator/reports/component-audit.json`
- `registry/FILE_INVENTORY_COMPLETE.json`
- `reports/parity/*.csv`
- `contracts/test/SCENARIO_MANIFEST.json`
- `registry/orchestrator/plans/PLAN-*.json`
- Live code analysis (file existence, directory structure)

### Condition Types / أنواع الشروط

1. **Logical Conditions:** Boolean checks (file exists, function works, etc.)
2. **Numeric Conditions:** Threshold checks (parity ≥90%, coverage ≥30%, etc.)
3. **Threshold Conditions:** Status checks (PDDR status, etc.)

---

## 🛡️ Terminal Guard Behavior / سلوك حارس التيرمنال

### Phase-Specific Rules / قواعد خاصة بالمرحلة

Each phase defines:
- **Blocked Commands:** Commands that are blocked (strict)
- **Warned Commands:** Commands that trigger warnings
- **Allowed Commands:** Commands that are explicitly allowed
- **Banner:** Message to display when guard is active
- **Strictness:** Level of enforcement (low, medium, high, strict)

### Example: PHASE_0 / مثال: المرحلة 0

- **Strictness:** Low
- **Mode:** Warn
- **Blocked:** None (only dangerous patterns)
- **Warned:** `git push`, `Remove-Item -Recurse`, `Move-Item`
- **Allowed:** `pwsh scripts/orchestrator/universal-agent-orchestrator.ps1 -Task * -Mode analyze`

### Example: PHASE_10 / مثال: المرحلة 10

- **Strictness:** Strict
- **Mode:** Block
- **Blocked:** All direct executions, all apply outside ORC
- **Allowed:** Only `pwsh scripts/orchestrator/universal-agent-orchestrator.ps1 -Task * -Mode *`

---

## 🔧 Advanced Usage / استخدام متقدم

### Manual Phase Evaluation / تقييم المرحلة يدوياً

```powershell
# Load phase evaluator
. scripts/orchestrator/core/phase-evaluator.ps1

# Run evaluation
$result = Evaluate-OrchestratorPhase `
    -RepoRoot $PWD `
    -StatePath "registry/orchestrator/orchestrator-state.json" `
    -ReportsPath "registry/orchestrator/reports"

# Check result
Write-Host "Current Phase: $($result.phase)"
Write-Host "Next Phase: $($result.nextPhase)"
Write-Host "Missing: $($result.nextPhaseMissing -join ', ')"
```

### Check Phase Configuration / فحص إعدادات المرحلة

```powershell
# Load blueprint
$blueprint = Get-Content registry/orchestrator/blueprints/phases-12-blueprint.json -Raw | ConvertFrom-Json

# Get current phase config
$state = Get-Content registry/orchestrator/orchestrator-state.json -Raw | ConvertFrom-Json
$phaseConfig = $blueprint.phases.$($state.currentPhase)

# Display phase info
Write-Host "Phase: $($phaseConfig.phaseName)"
Write-Host "Objective: $($phaseConfig.phaseObjective)"
Write-Host "Guards Required: $($phaseConfig.guardsProfile.minimumCount)"
```

---

## 📈 Progress Tracking / تتبع التقدم

### View Phase Progress / عرض تقدم المرحلة

```powershell
# Read state
$state = Get-Content registry/orchestrator/orchestrator-state.json -Raw | ConvertFrom-Json

Write-Host "Current Phase: $($state.currentPhase)"
Write-Host "Phase Status: $($state.phaseStatus)"
Write-Host "Next Phase: $($state.nextPhase)"
Write-Host "Missing: $($state.nextPhaseMissing -join ', ')"
```

### View Evaluation Report / عرض تقرير التقييم

```powershell
# Get latest evaluation report
$latestReport = Get-ChildItem registry/orchestrator/reports/phase-evaluation-*.json | 
    Sort-Object LastWriteTime -Descending | 
    Select-Object -First 1

$evaluation = Get-Content $latestReport.FullName -Raw | ConvertFrom-Json

Write-Host "Evaluated At: $($evaluation.evaluatedAt)"
Write-Host "Current Phase: $($evaluation.phase)"
Write-Host "Phase Evidence:" 
$evaluation.phaseEvidence | ConvertTo-Json -Depth 5
```

---

## 🚨 Troubleshooting / حل المشاكل

### Phase Evaluation Fails / فشل تقييم المرحلة

**Problem:** Evaluation returns null or errors

**Solutions:**
1. Check blueprint file exists: `registry/orchestrator/blueprints/phases-12-blueprint.json`
2. Check state file exists: `registry/orchestrator/orchestrator-state.json`
3. Verify reports directory exists: `registry/orchestrator/reports`
4. Check PowerShell execution policy

### Terminal Guard Not Working / حارس التيرمنال لا يعمل

**Problem:** Terminal guard doesn't block/warn commands

**Solutions:**
1. Ensure terminal guard script is loaded: `. scripts/orchestrator/guards/terminal-guard.ps1`
2. Check current phase is set in `orchestrator-state.json`
3. Verify blueprint file is accessible
4. Test with: `Test-TerminalCommandAllowed -Command "git push" -RepoRoot $PWD`

### Phase Not Updating / المرحلة لا تتحدث

**Problem:** Phase stays at PHASE_0 even after conditions are met

**Solutions:**
1. Run phase evaluation: `pwsh scripts/orchestrator/tasks/evaluate-phase.ps1`
2. Check evaluation report for missing conditions
3. Verify required evidence files exist
4. Check evaluation logic in `phase-evaluator.ps1`

---

## 📚 Related Documentation / الوثائق ذات الصلة

- **14-Phase Blueprint:** `docs/orchestrator/PHASES_14_BLUEPRINT.md`
- **Blueprint JSON:** `registry/orchestrator/blueprints/phases-12-blueprint.json`
- **Phase Evaluator:** `scripts/orchestrator/core/phase-evaluator.ps1`
- **Terminal Guard:** `scripts/orchestrator/guards/terminal-guard.ps1`

---

**Last Updated:** 2025-12-10  
**Status:** Active - Ready for Use

