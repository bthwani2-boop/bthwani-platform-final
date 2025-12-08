# GIT_MANUAL_ONLY Policy

**Effective Date:** 2025-01-XX  
**Status:** Active  
**Scope:** All orchestrator and agent scripts

---

## 1. Policy Overview

**GIT_MANUAL_ONLY** is a strict policy that mandates all Git/GitHub operations (commit, push, branch creation, etc.) must be executed **manually by the user in the terminal**. The orchestrator and agent scripts are **forbidden** from executing any Git operations that modify the repository state.

---

## 2. Core Principle

> **The orchestrator/agent can ONLY:**
> - Read Git information (status, branches, diff)
> - Suggest Git commands as text
> - Display suggested steps for manual execution

> **The orchestrator/agent CANNOT:**
> - Execute `git commit`
> - Execute `git push`
> - Execute any `gh` (GitHub CLI) commands
> - Modify `.git/hooks`
> - Automatically stage or commit changes

---

## 3. Implementation Details

### 3.1 Script Restrictions

#### ✅ Allowed Operations (Read-Only)

- `git status`
- `git branch`
- `git diff`
- `git log`
- `git rev-parse`
- Reading Git configuration

#### ❌ Prohibited Operations

- `git commit`
- `git push`
- `git add` (if part of commit flow)
- `gh pr create`
- `gh issue create`
- Any modification to `.git/hooks/`

### 3.2 Script Modifications

#### `bthwani-agent-git-orchestrator.ps1`

- **Removed modes:** `commit`, `commit-and-push`
- **Allowed modes:** `status`, `branches`, `new-branch` (read-only operations only)
- **Validation:** `[ValidateSet]` prevents invalid modes from being accepted

#### `git-safe-guard.ps1`

- **`Invoke-SafeGitCommit`:** Now disabled and only outputs suggested manual steps
- **`Test-GitPushAllowed`:** Always returns `$false` with clear error message
- **Behavior:** Functions display suggested Git commands instead of executing them

#### Git Hooks

- **All active hooks disabled:** Renamed with `.disabled_YYYYMMDD-HHMMSS` suffix
- **No automatic execution:** Git will not run any hooks during commit/push
- **Hooks affected:**
  - `pre-commit`
  - `post-commit`
  - `post-checkout`
  - `post-merge`
  - Any other active hooks

---

## 4. Expected Behavior

### 4.1 When Agent/Orchestrator Completes Work

The orchestrator should output a clearly formatted section like:

```text
=== Git Manual Steps (GIT_MANUAL_ONLY) ===

1) Review changes:
   git status
   git diff

2) Stage files:
   git add <paths>

3) Commit:
   git commit -m "..."

4) Push (if needed):
   git push origin <branch>
```

### 4.2 User Workflow

1. User reviews the suggested Git commands
2. User opens terminal manually
3. User executes commands step-by-step
4. User maintains full control over repository state

---

## 5. Verification

### 5.1 Automated Check

Run the verification script:

```powershell
.\scripts\orchestrator\check-orchestrator-git-automation.ps1
```

This script:
- Scans all orchestrator PowerShell scripts
- Checks for forbidden patterns (`git commit`, `git push`, `gh`, etc.)
- Verifies Git hooks are disabled
- Reports violations with file/line information

### 5.2 Manual Verification

1. Check `.git/hooks/` - should only contain `.sample` files or `.disabled_*` files
2. Verify `bthwani-agent-git-orchestrator.ps1` - should only have read-only modes
3. Verify `git-safe-guard.ps1` - `Invoke-SafeGitCommit` should not execute commits

---

## 6. Rationale

### Why GIT_MANUAL_ONLY?

1. **Safety:** Prevents accidental commits or pushes
2. **Control:** User maintains full oversight of repository state
3. **Audit:** All Git operations are intentional and traceable to user actions
4. **Compliance:** Ensures no automated changes bypass human review
5. **Flexibility:** User can review, modify, or combine commits as needed

---

## 7. Enforcement

### Violations

If any script violates GIT_MANUAL_ONLY:

1. **Detection:** `check-orchestrator-git-automation.ps1` will flag violations
2. **Action:** Remove or disable the violating code
3. **Documentation:** Update this policy if exceptions are needed

### Exceptions

**No exceptions are currently allowed.** If a legitimate use case arises, it must be:
1. Documented in this file
2. Reviewed and approved
3. Implemented with clear safeguards

---

## 8. Related Files

- `scripts/orchestrator/bthwani-agent-git-orchestrator.ps1`
- `scripts/orchestrator/guards/git-safe-guard.ps1`
- `scripts/orchestrator/check-orchestrator-git-automation.ps1`
- `.git/hooks/` (all hooks should be disabled)

---

## 9. Updates

| Date | Change | Author |
|------|--------|--------|
| 2025-01-XX | Initial policy creation | System |

---

## 10. Summary

**GIT_MANUAL_ONLY** ensures that:
- ✅ All Git operations are human-controlled
- ✅ No automated commits or pushes occur
- ✅ User has full visibility and control
- ✅ Repository state remains predictable and auditable

The orchestrator/agent is a **suggestion engine**, not an **execution engine** for Git operations.
