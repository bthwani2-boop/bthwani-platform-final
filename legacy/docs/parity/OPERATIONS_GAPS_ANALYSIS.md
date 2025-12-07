# Operations Gaps Analysis - Master OPS Intake

## Overview
This document analyzes gaps between OpenAPI specifications and traceability mappings discovered during the master-ops intake process.

**Analysis Date:** 2025-12-02 16:44:23
**Source:** master-ops intake reports
**Status:** REQUIRES_MANUAL_REVIEW

## Summary Statistics
- Operations only in OAS (need traceability): 479
- Operations only in Trace (need OAS specs): 1,117
- Total gaps: 1,596 operations

## Gap Categories

### 1. Operations in OpenAPI Only (479 operations)
These operations have OpenAPI specifications but no traceability mappings.
They represent documented APIs that are not linked to UI screens or user flows.

### 2. Operations in Traceability Only (1,117 operations)
These operations are referenced in traceability mappings but lack OpenAPI specifications.
They represent UI interactions that are not formally documented as APIs.

## Recommended Actions

### For OAS-Only Operations:
1. Review each operation to determine if it needs UI traceability
2. Add appropriate screenId mappings in Master_TRACEABILITY.csv
3. Consider if these are internal APIs vs user-facing operations

### For Trace-Only Operations:
1. Review if these operations need formal OpenAPI documentation
2. Add missing operation specs to Master_OpenAPI.yaml
3. Ensure proper service_code assignment

## Service Distribution Analysis

