# Task-R20: Fix Master_OpenAPI.yaml YAML Syntax Errors

**Created:** December 3, 2025  
**Priority:** HIGH  
**Risk:** MEDIUM  
**Estimated Time:** 1-2 hours  
**Status:** 🔴 **IDENTIFIED - NOT YET EXECUTED**

---

## 🎯 Problem Statement

`oas/Master_OpenAPI.yaml` contains **49+ YAML syntax errors** that prevent successful parsing and building:

1. **Unclosed description quotes:** 49+ instances
2. **Multi-line descriptions with wrong indentation**
3. **Orphaned continuation lines**
4. **Extra metadata lines breaking structure**

### Example Errors:

```yaml
# Error 1: Unclosed quote
description: "Authenticate user with email/password or phone/OTP and receive JWT token.
# Missing closing "

# Error 2: Multi-line with continuation
description: "? PLANNED: Customer-facing chat messages feature scheduled for"
  future implementation."
# Continuation line should be on same line

# Error 3: Extra metadata breaking structure
description: "Some description"

  Service Scope: DASH    # These lines break YAML
  
  Finance Impact: none
```

---

## 🔍 Impact

### Current Impact:
- ❌ `pnpm run build:openapi` fails
- ⚠️ CI pipeline may fail
- ⚠️ Type generation blocked
- ✅ Parity check works (reads CSVs directly)

### Not Impacted:
- ✅ Phase 1 execution (successful)
- ✅ Master CSV files (all valid)
- ✅ Services runtime (not affected)

---

## 🔧 Solution Approaches

### Approach A: Automated Fix (Recommended)
```python
# Create comprehensive fix script
python scripts/fix_master_openapi_yaml.py

Steps:
1. Identify all unclosed quotes
2. Fix multi-line descriptions
3. Remove orphaned lines
4. Validate with YAML parser
5. Run build:openapi to verify
```

### Approach B: Manual Fix (Tedious)
```bash
# Find all issues
grep -n 'description: ".*[^"]$' oas/Master_OpenAPI.yaml

# Fix each one manually (49+ edits)
```

### Approach C: Regenerate from Services (Clean Slate)
```bash
# Merge service OpenAPI files
scripts/merge-service-openapi.ts

# This creates a fresh, valid Master_OpenAPI.yaml
```

---

## 📋 Execution Plan

### Step 1: Backup
```bash
cp oas/Master_OpenAPI.yaml oas/Master_OpenAPI.yaml.backup_before_yaml_fix
```

### Step 2: Fix All Errors
```python
# Run comprehensive fix
python scripts/fix_master_openapi_yaml_complete.py
```

### Step 3: Validate
```bash
# Test YAML validity
pnpm run build:openapi

# Check parity
pnpm exec tsx scripts/check-routes-parity.ts
```

### Step 4: Commit
```bash
git add oas/Master_OpenAPI.yaml scripts/fix_master_openapi_yaml_complete.py
git commit -m "fix(oas): Task-R20 - Fix 49+ YAML syntax errors in Master_OpenAPI"
```

---

## ✅ Success Criteria

- [ ] All YAML syntax errors fixed
- [ ] `pnpm run build:openapi` succeeds
- [ ] No data loss (all operations preserved)
- [ ] Parity check passes
- [ ] Git commit clean

---

## ⚠️ Risk Assessment

**Risk:** MEDIUM

**Mitigations:**
- ✅ Backup created before execution
- ✅ Validation after each fix
- ✅ Git allows easy rollback
- ✅ Errors are syntax-only (not semantic)

---

## 📊 Estimated Effort

| Activity | Time |
|----------|------|
| Write comprehensive fix script | 30-45 min |
| Test and validate | 15-30 min |
| Re-run if issues | 15-30 min |
| Documentation | 10-15 min |
| **Total** | **1-2 hours** |

---

## 🚀 When to Execute

**Options:**
1. **Now:** Fix immediately to enable build:openapi
2. **Next session:** As separate focused task
3. **Later:** When CI/CD requires it

**Recommendation:** Execute in next session as focused task (Task-R20)

---

**Created By:** API Parity & Traceability Guardian  
**Status:** 📋 **DOCUMENTED - READY FOR EXECUTION**

