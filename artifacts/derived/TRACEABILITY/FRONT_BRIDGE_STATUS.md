# Frontend SDK Integration Status (Wave-5)

**Date:** 2025-01-27  
**Status:** 🚀 **IN PROGRESS**

---

## Overview

This document tracks the migration of frontend applications from direct HTTP calls to the shared SDK (`@bthwani/api-clients`).

---

## Migration Progress

### DSH Service

| Surface | Status | Progress | Tests | Traceability | Notes |
|---------|--------|----------|-------|--------------|-------|
| APP-USER | ⏳ Pending | 0% | ❌ | ⏳ | Not started |
| APP-CAPTAIN | ⏳ Pending | 0% | ❌ | ⏳ | Not started |
| APP-PARTNER | ⏳ Pending | 0% | ❌ | ⏳ | Not started |
| Dashboards | ⏳ Pending | 0% | ❌ | ⏳ | Not started |

### AMN Service

| Surface | Status | Progress | Tests | Traceability | Notes |
|---------|--------|----------|-------|--------------|-------|
| APP-USER | ⏳ Pending | 0% | ❌ | ⏳ | Not started |
| APP-CAPTAIN | ⏳ Pending | 0% | ❌ | ⏳ | Not started |

### WLT Service

| Surface | Status | Progress | Tests | Traceability | Notes |
|---------|--------|----------|-------|--------------|-------|
| APP-USER | ⏳ Pending | 0% | ❌ | ⏳ | Not started |
| APP-CAPTAIN | ⏳ Pending | 0% | ❌ | ⏳ | Not started |
| APP-PARTNER | ⏳ Pending | 0% | ❌ | ⏳ | Not started |

### ARB Service

| Surface | Status | Progress | Tests | Traceability | Notes |
|---------|--------|----------|-------|--------------|-------|
| APP-USER | ⏳ Pending | 0% | ❌ | ⏳ | Not started |
| APP-PARTNER | ⏳ Pending | 0% | ❌ | ⏳ | Not started |

### Other Services

| Service | Surfaces | Status | Progress |
|---------|----------|--------|----------|
| KNZ | APP-USER | ⏳ Pending | 0% |
| MRF | APP-USER | ⏳ Pending | 0% |
| KWD | APP-USER | ⏳ Pending | 0% |
| ESF | APP-USER | ⏳ Pending | 0% |
| SND | APP-USER | ⏳ Pending | 0% |
| FIN | Dashboards | ⏳ Pending | 0% |
| HR | Dashboards | ⏳ Pending | 0% |
| ASSETS | Dashboards | ⏳ Pending | 0% |

---

## Status Legend

- ⏳ **Pending** - Not started
- 🔄 **In Progress** - Migration in progress
- ✅ **Complete** - Migration complete, tests passing
- ⚠️ **Blocked** - Blocked by dependencies or issues
- ❌ **Failed** - Migration failed, needs attention

---

## Exit Criteria Checklist

### Per Service × Surface

- [ ] No direct HTTP calls (`axios`/`fetch`) to service endpoints
- [ ] All calls use `@bthwani/api-clients`
- [ ] Traceability CSV covers 100% of calls
- [ ] All operations mapped to OpenAPI `operationId`
- [ ] Unit tests updated/passing
- [ ] Integration tests updated/passing
- [ ] Happy path scenarios tested
- [ ] Error scenarios tested
- [ ] Manual verification completed
- [ ] No regressions

---

## Next Steps

1. **Discovery Phase**
   - Run discovery script for DSH × APP-USER
   - Review traceability CSV
   - Identify all HTTP calls

2. **Migration Phase**
   - Replace HTTP calls with SDK
   - Update types
   - Update error handling

3. **Testing Phase**
   - Update unit tests
   - Update integration tests
   - Manual verification

4. **Verification Phase**
   - Verify no direct HTTP calls remain
   - Update status file
   - Mark as complete

---

**Last Updated:** 2025-01-27  
**Next Update:** After DSH × APP-USER discovery

