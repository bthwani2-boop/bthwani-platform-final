# Wave-5: Frontend SDK Integration Plan

**Date:** 2025-01-27  
**Status:** 📋 **PLANNING**

---

## Executive Summary

Wave-5 focuses on migrating frontend applications from direct HTTP calls to the shared SDK (`@bthwani/api-clients`), with comprehensive traceability and testing.

---

## 🎯 Objectives

1. **Migrate HTTP calls to SDK**
   - Replace `axios`/`fetch` calls with `@bthwani/api-clients`
   - Maintain 100% traceability
   - Ensure type safety

2. **Service × Surface Mapping**
   - Track each service-surface combination
   - Document all API calls
   - Verify coverage

3. **Testing & Validation**
   - Update unit/integration tests
   - Manual verification
   - Happy path scenarios

---

## 📋 Execution Order

### Phase 1: DSH Service
1. ✅ DSH × APP-USER
2. ✅ DSH × APP-CAPTAIN
3. ✅ DSH × APP-PARTNER
4. ✅ DSH × Dashboards (Admin/Ops/Fin)

### Phase 2: Other Services
5. ✅ AMN × APP-USER / APP-CAPTAIN
6. ✅ KNZ / MRF / KWD / ESF / WLT × All surfaces

---

## 📁 File Structure

### Traceability Files
```
apps/<surface>/TRACEABILITY_APIS_<service>.csv
```

**CSV Columns:**
- `screen_id` - Screen identifier
- `component_or_hook` - Component/hook name
- `old_http_call` - Original HTTP call (if exists)
- `new_client_method` - New SDK method (e.g., `dshClient.dsh_orders_list`)
- `operation_id` - OpenAPI operationId
- `status` - Migration status (pending/migrated/verified)
- `test_coverage` - Test status (none/unit/integration/e2e)

### Status File
```
TRACEABILITY/FRONT_BRIDGE_STATUS.md
```

**Tracks:**
- Service × Surface completion status
- Migration progress
- Test coverage
- Issues/blockers

---

## 🔍 Migration Process (Per Service × Surface)

### Step 1: Discovery
1. Identify feature directory:
   - `apps/<surface>/src/features/<service>/*`
   - Or equivalent structure

2. Search for HTTP calls:
   ```bash
   # Find axios calls
   grep -r "axios\.(get|post|put|patch|delete)" apps/<surface>
   
   # Find fetch calls
   grep -r "fetch\(" apps/<surface>
   
   # Find service-specific paths
   grep -r "/api/dsh" apps/<surface>
   ```

3. Create traceability CSV:
   - Document each HTTP call found
   - Map to OpenAPI operationId
   - Identify component/hook location

### Step 2: Migration
1. Import SDK:
   ```typescript
   import { dshClient } from '@bthwani/api-clients';
   ```

2. Replace HTTP calls:
   ```typescript
   // OLD
   const response = await axios.get('/api/dsh/orders', { params });
   
   // NEW
   const response = await dshClient.dsh_orders_list({ params });
   ```

3. Update types:
   - Use SDK-generated types
   - Remove manual type definitions

4. Update error handling:
   - Handle `ServiceDisabledError`
   - Handle `EndpointDisabledError`
   - Maintain existing error handling

### Step 3: Testing
1. Unit tests:
   - Mock SDK clients
   - Test component/hook logic
   - Verify error handling

2. Integration tests:
   - Test API integration
   - Verify request/response flow
   - Test error scenarios

3. E2E tests:
   - Test complete user flows
   - Verify UI updates
   - Test error states

### Step 4: Verification
1. Manual testing:
   - Run application
   - Test key scenarios
   - Verify functionality

2. Update traceability:
   - Mark as migrated in CSV
   - Update status file
   - Document any issues

---

## 📊 Traceability CSV Format

```csv
screen_id,component_or_hook,old_http_call,new_client_method,operation_id,status,test_coverage,notes
DASH_ORDERS_LIST,OrdersList,axios.get('/api/dsh/orders'),dshClient.dsh_orders_list,dsh_orders_list,migrated,unit+integration,Happy path tested
DASH_ORDER_CREATE,CreateOrderForm,axios.post('/api/dsh/orders'),dshClient.dsh_orders_create,dsh_orders_create,migrated,unit,Needs integration test
```

---

## ✅ Exit Criteria (Per Service × Surface)

### DSH × APP-USER Example

1. **No Direct HTTP Calls:**
   - ✅ No `axios` calls to `/api/dsh/*` in `apps/app-user`
   - ✅ No `fetch` calls to `/api/dsh/*` in `apps/app-user`
   - ✅ All calls use `@bthwani/api-clients`

2. **Traceability:**
   - ✅ `TRACEABILITY_APIS_DSH.csv` covers 100% of DSH calls
   - ✅ All operations mapped to OpenAPI operationIds
   - ✅ All components/hooks documented

3. **Testing:**
   - ✅ Unit tests updated/passing
   - ✅ Integration tests updated/passing
   - ✅ Happy path scenarios tested
   - ✅ Error scenarios tested

4. **Verification:**
   - ✅ Manual testing completed
   - ✅ Key flows working
   - ✅ No regressions

5. **Documentation:**
   - ✅ Status updated in `FRONT_BRIDGE_STATUS.md`
   - ✅ Issues documented (if any)
   - ✅ Next steps identified

---

## 🛠️ Tools & Scripts

### Discovery Script
```bash
# Find all HTTP calls for a service
scripts/find-http-calls.sh <service> <surface>
```

### Migration Helper
```bash
# Generate migration suggestions
scripts/suggest-migration.sh <service> <surface>
```

### Verification Script
```bash
# Verify no direct HTTP calls remain
scripts/verify-migration.sh <service> <surface>
```

---

## 📝 Status Tracking

### FRONT_BRIDGE_STATUS.md Structure

```markdown
# Frontend SDK Integration Status

## DSH Service

| Surface | Status | Progress | Tests | Notes |
|---------|--------|----------|-------|-------|
| APP-USER | ✅ Complete | 100% | ✅ | All flows tested |
| APP-CAPTAIN | 🔄 In Progress | 60% | ⏳ | Integration tests pending |
| APP-PARTNER | ⏳ Pending | 0% | ❌ | Not started |
| Dashboards | ⏳ Pending | 0% | ❌ | Not started |

## AMN Service
...
```

---

## 🎯 Success Metrics

1. **Coverage:**
   - 100% of HTTP calls migrated
   - 100% traceability documented

2. **Quality:**
   - 0 direct HTTP calls remaining
   - All tests passing
   - No regressions

3. **Documentation:**
   - Complete traceability CSVs
   - Updated status file
   - Migration notes documented

---

**Last Updated:** 2025-01-27  
**Status:** 📋 Planning Complete - Ready for Execution

