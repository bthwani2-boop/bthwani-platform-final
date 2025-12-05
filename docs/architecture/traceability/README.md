# Traceability Coverage Reports

This directory contains coverage analysis reports extracted from the master-ops registry baseline MN-01 (2025-11-27).

## Reports

### ops_only_in_oas_20251127_221427.csv
Operations that exist in OpenAPI specifications but are not yet traced to any screen/surface in the Traceability table.
- **Count**: ~472 operations
- **Action Required**: Add trace mappings for these operations to appropriate screens/surfaces
- **Risk**: Medium - these are documented APIs but lack UI traceability

### ops_only_in_trace_20251127_221427.csv
Operations referenced in Traceability table but not found in any OpenAPI specification.
- **Count**: ~1,110 operations
- **Action Required**: Either add missing OpenAPI definitions or remove invalid trace references
- **Risk**: High - these may be phantom operations or missing API documentation

### ops_in_both_20251127_221427.csv
Operations that exist in both OpenAPI and Traceability (successfully traced).
- **Count**: ~914 operations
- **Status**: ✅ OK - these operations have proper documentation and traceability

## Usage

These reports are reference materials for improving API-to-UI traceability coverage. Use them when:

1. Adding new operations to ensure proper tracing
2. Auditing existing operations for completeness
3. Planning parity improvement cycles
4. Identifying gaps in API documentation

## Baseline Information

- **Generated**: 2025-11-27 22:14:27
- **Baseline Label**: MN-01
- **Source**: master-ops registry consolidation
- **Related Files**: 
  - `contracts/trace/Master_TRACEABILITY.csv`
  - `contracts/Master_OpenAPI.yaml`
  - `contracts/services/*.openapi.yaml`

## Next Steps

Refer to `parity/PARITY_MASTER_PLAN.md` for the systematic approach to resolving these gaps.





