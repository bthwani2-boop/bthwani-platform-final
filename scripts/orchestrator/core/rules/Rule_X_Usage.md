# Rule X - Usage Guide

## Overview

Rule X (Ultra Fine-Grained Task Decomposition Guard) automatically decomposes any task into a hierarchical structure:

**Phase → Drive → Wave → Segment → Main Task → Sub-Task → Action Step → Verification Command**

## Automatic Activation

Rule X is **automatically activated** for all tasks in ANALYZE mode. No configuration needed.

## How It Works

1. **Task Classification**: Automatically detects task type (discovery, inspection, parity, etc.)

2. **Monolith Detection**: Checks if task is too large/complex
   - More than 2 layers → Split
   - More than 3 file types → Split
   - More than 10 operations → Split
   - More than 5 conditions → Split

3. **Hierarchical Decomposition**: Builds structure:
   ```
   Phase 2 - Deep Audit
   └─ Drive A - API Discovery
       └─ Wave 01 - Initial
           └─ Segment 1.1 - Primary
               └─ Task 1.1.1 - Enumerate *.yaml
                   └─ Action Step 1: list *.yaml
                   └─ Action Step 2: write JSON
                   └─ Verification: verify-task-1.1.1.ps1
   ```

4. **Verification Script Generation**: Automatically generates verification scripts in `scripts/verify/`

## Output

The hierarchical structure is included in the plan JSON:

```json
{
  "hierarchy": {
    "phase": "Phase 2 - Deep Audit",
    "drive": "Drive A - API Discovery",
    "wave": "Wave 01 - Initial",
    "segment": "Segment 1.1 - Primary",
    "totalMainTasks": 5,
    "totalActionSteps": 12
  },
  "operations": [
    {
      "operationId": "Task 1.1.1",
      "title": "Enumerate *.yaml",
      "phase": "Phase 2 - Deep Audit",
      "drive": "Drive A - API Discovery",
      "verificationCommand": "pwsh \"scripts\\verify\\verify-Task-1-1-1.ps1\"",
      "actionSteps": [...]
    }
  ]
}
```

## Verification Commands

After each task, a verification command is generated:

```powershell
pwsh "scripts\verify\verify-Task-1-1-1.ps1"
```

These scripts are auto-generated and can be customized.

## Manual Override

To disable Rule X (not recommended):

```powershell
# In universal-agent-orchestrator.ps1, comment out:
# $taskHierarchy = Invoke-HierarchicalTaskDecomposition ...
```

## Examples

### Example 1: Simple Task
**Input**: "Scan OpenAPI files"

**Output**:
- Phase: Phase 1 - Analysis
- Drive: Drive A - General
- Main Tasks: 1
- Action Steps: 2 (scan, report)

### Example 2: Complex Task
**Input**: "Analyze all backend services, frontend apps, and OpenAPI contracts"

**Output**:
- Detected as monolithic (3+ layers)
- Split into:
  - Task 1.1.1: Analyze backend services
  - Task 1.1.2: Analyze frontend apps
  - Task 1.1.3: Analyze OpenAPI contracts
- Each with verification commands

## Integration Points

Rule X is integrated at:

1. **Phase 0.5.1**: After HIIL, before Task Organizer
2. **Phase 5**: Plan creation uses hierarchical structure
3. **Phase 7**: Apply operations respect hierarchy

## Status

✅ **ACTIVE** - Automatically enforced for all tasks

