#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
DSH Ultimate Comprehensive Validation - 100% Accuracy
======================================================

Multi-dimensional analysis:
1. Operations count & validation
2. Gaps identification
3. Cross-validation (ops vs traces vs screens)
4. Logical consistency checks
5. Technical validation
6. Reverse validation (traces → ops → screens)
"""

import pandas as pd
import json
import sys
from datetime import datetime
from collections import defaultdict

if sys.stdout.encoding != 'utf-8':
    sys.stdout.reconfigure(encoding='utf-8')

print("=" * 80)
print("🔍 DSH ULTIMATE COMPREHENSIVE VALIDATION - 100% ACCURACY")
print("=" * 80)
print(f"⏰ Started at: {datetime.now().isoformat()}")
print()

# Load all data
ops_df = pd.read_csv('registry/master-ops/Master_OPERATIONS_UNIVERSE_normalized.csv', encoding='utf-8-sig')
screens_df = pd.read_csv('registry/master-ops/Master_SCREENS_CATALOG.csv', encoding='utf-8-sig')
trace_df = pd.read_csv('registry/master-ops/Master_TRACEABILITY.csv', encoding='utf-8-sig')
oas_df = pd.read_csv('registry/master-ops/Master_OAS_OPERATIONS.csv', encoding='utf-8-sig')

results = {
    'timestamp': datetime.now().isoformat(),
    'validation_type': 'ultimate_comprehensive',
}

# ============================================================================
# DIMENSION 1: DSH Operations Count & Breakdown
# ============================================================================

print("🔍 [DIMENSION 1/7] DSH Operations Count & Breakdown...")
print("-" * 80)

dsh_ops = ops_df[ops_df['service_code'] == 'DSH']

print(f"📊 DSH Operations:")
print(f"  • Total DSH operations: {len(dsh_ops)}")
print()

# Breakdown by surface
surface_breakdown = dsh_ops['surface_id'].value_counts()
print(f"  Breakdown by Surface:")
for surface, count in surface_breakdown.items():
    print(f"    • {surface}: {count} ops")
print()

# Breakdown by method
method_breakdown = dsh_ops['http_method'].value_counts()
print(f"  Breakdown by HTTP Method:")
for method, count in method_breakdown.items():
    print(f"    • {method}: {count} ops")
print()

# Check for missing critical fields
missing_surface = len(dsh_ops[dsh_ops['surface_id'].isna()])
missing_method = len(dsh_ops[dsh_ops['http_method'].isna()])
missing_path = len(dsh_ops[dsh_ops['path_or_route'].isna()])

print(f"  Data Quality:")
print(f"    • Missing surface_id: {missing_surface} ({missing_surface/len(dsh_ops)*100:.1f}%)")
print(f"    • Missing http_method: {missing_method} ({missing_method/len(dsh_ops)*100:.1f}%)")
print(f"    • Missing path: {missing_path} ({missing_path/len(dsh_ops)*100:.1f}%)")
print()

results['dimension1_operations'] = {
    'total': int(len(dsh_ops)),
    'by_surface': {str(k): int(v) for k, v in surface_breakdown.items()},
    'by_method': {str(k): int(v) for k, v in method_breakdown.items()},
    'missing_surface': int(missing_surface),
    'missing_method': int(missing_method),
    'missing_path': int(missing_path),
}

# ============================================================================
# DIMENSION 2: DSH Screens Count & Validation
# ============================================================================

print("🔍 [DIMENSION 2/7] DSH Screens Count & Validation...")
print("-" * 80)

dsh_screens = screens_df[screens_df['RelatedService'] == 'DSH']

print(f"📊 DSH Screens:")
print(f"  • Total DSH screens: {len(dsh_screens)}")
print()

# Breakdown by surface
screen_surface_breakdown = dsh_screens['SurfaceId'].value_counts()
print(f"  Breakdown by Surface:")
for surface, count in list(screen_surface_breakdown.items())[:10]:
    print(f"    • {surface}: {count} screens")
print()

results['dimension2_screens'] = {
    'total': int(len(dsh_screens)),
    'by_surface': {str(k): int(v) for k, v in screen_surface_breakdown.items()},
}

# ============================================================================
# DIMENSION 3: DSH Traces - Cross Validation
# ============================================================================

print("🔍 [DIMENSION 3/7] DSH Traces - Cross Validation...")
print("-" * 80)

# Get DSH operations from traces
dsh_op_uids = set(dsh_ops['op_uid'])
traces_with_dsh_ops = trace_df[trace_df['OperationId'].isin(dsh_op_uids)]

print(f"📊 DSH Traces:")
print(f"  • Total traces with DSH ops: {len(traces_with_dsh_ops)}")
print(f"  • Unique DSH ops in traces: {traces_with_dsh_ops['OperationId'].nunique()}")
print(f"  • Unique screens in DSH traces: {traces_with_dsh_ops['ScreenId'].nunique()}")
print()

# Calculate coverage
ops_in_traces = len(set(traces_with_dsh_ops['OperationId']) & dsh_op_uids)
ops_not_in_traces = len(dsh_op_uids - set(traces_with_dsh_ops['OperationId']))

print(f"  Coverage:")
print(f"    • DSH ops in traces: {ops_in_traces}/{len(dsh_ops)} ({ops_in_traces/len(dsh_ops)*100:.1f}%)")
print(f"    • DSH ops NOT in traces: {ops_not_in_traces} ({ops_not_in_traces/len(dsh_ops)*100:.1f}%)")
print()

results['dimension3_traces'] = {
    'total_traces': int(len(traces_with_dsh_ops)),
    'ops_in_traces': int(ops_in_traces),
    'ops_not_in_traces': int(ops_not_in_traces),
    'coverage_percentage': float(ops_in_traces/len(dsh_ops)*100),
}

# ============================================================================
# DIMENSION 4: DSH in OpenAPI - Parity Check
# ============================================================================

print("🔍 [DIMENSION 4/7] DSH in OpenAPI - Parity Check...")
print("-" * 80)

# Check OAS operations
dsh_in_oas = oas_df[oas_df['service_code'].str.contains('dsh|DLS', case=False, na=False)]

print(f"📊 DSH in OpenAPI:")
print(f"  • DSH operations in OAS: {len(dsh_in_oas)}")
print()

# Calculate parity
if len(dsh_in_oas) > 0:
    parity_ratio = len(dsh_in_oas) / len(dsh_ops)
    print(f"  Parity Ratio: {parity_ratio:.2%}")
    print(f"    • OAS: {len(dsh_in_oas)}")
    print(f"    • Master Ops: {len(dsh_ops)}")
    print(f"    • Gap: {abs(len(dsh_ops) - len(dsh_in_oas))} operations")
else:
    parity_ratio = 0
    print(f"  ⚠️  No DSH operations found in OAS!")
    print(f"    • This is a CRITICAL GAP")

print()

results['dimension4_openapi'] = {
    'dsh_in_oas': int(len(dsh_in_oas)),
    'parity_ratio': float(parity_ratio),
    'gap': int(abs(len(dsh_ops) - len(dsh_in_oas))),
}

# ============================================================================
# DIMENSION 5: Logical Consistency Checks
# ============================================================================

print("🔍 [DIMENSION 5/7] Logical Consistency Checks...")
print("-" * 80)

# Check 1: Operations with traces but no screens
ops_with_traces = set(traces_with_dsh_ops['OperationId'])
screens_in_dsh_traces = set(traces_with_dsh_ops['ScreenId'])
catalog_screen_ids = set(dsh_screens['ScreenId'])

orphan_screens_in_traces = screens_in_dsh_traces - catalog_screen_ids

print(f"  Check 1: Trace → Screen consistency")
print(f"    • Screens referenced in DSH traces: {len(screens_in_dsh_traces)}")
print(f"    • Screens in catalog: {len(catalog_screen_ids)}")
print(f"    • Orphan screens (in traces, not in catalog): {len(orphan_screens_in_traces)}")
if len(orphan_screens_in_traces) > 0:
    print(f"      Sample: {list(orphan_screens_in_traces)[:5]}")
print()

# Check 2: Screens without any traces
screens_with_traces = set(traces_with_dsh_ops['ScreenId']) & catalog_screen_ids
screens_without_traces = catalog_screen_ids - screens_with_traces

print(f"  Check 2: Screen → Trace coverage")
print(f"    • DSH screens with traces: {len(screens_with_traces)}/{len(dsh_screens)} ({len(screens_with_traces)/len(dsh_screens)*100:.1f}%)")
print(f"    • DSH screens without traces: {len(screens_without_traces)} ({len(screens_without_traces)/len(dsh_screens)*100:.1f}%)")
print()

# Check 3: Operations without traces
ops_without_traces = dsh_op_uids - ops_with_traces

print(f"  Check 3: Operation → Trace coverage")
print(f"    • DSH ops with traces: {len(ops_with_traces)}/{len(dsh_ops)} ({len(ops_with_traces)/len(dsh_ops)*100:.1f}%)")
print(f"    • DSH ops without traces: {len(ops_without_traces)} ({len(ops_without_traces)/len(dsh_ops)*100:.1f}%)")
if len(ops_without_traces) > 0:
    print(f"      Sample: {list(ops_without_traces)[:5]}")
print()

results['dimension5_consistency'] = {
    'orphan_screens_in_traces': int(len(orphan_screens_in_traces)),
    'screens_without_traces': int(len(screens_without_traces)),
    'ops_without_traces': int(len(ops_without_traces)),
}

# ============================================================================
# DIMENSION 6: Technical Validation (Duplicates, Format)
# ============================================================================

print("🔍 [DIMENSION 6/7] Technical Validation...")
print("-" * 80)

# Check for duplicate op_uids
dup_ops = dsh_ops[dsh_ops.duplicated(subset=['op_uid'], keep=False)]
print(f"  Duplicate op_uids: {len(dup_ops)}")

# Check for duplicate path+method
dsh_ops_check = dsh_ops[dsh_ops['http_method'].notna() & dsh_ops['path_or_route'].notna()].copy()
dsh_ops_check['path_method'] = dsh_ops_check['http_method'] + ':::' + dsh_ops_check['path_or_route']
dup_path_method = dsh_ops_check[dsh_ops_check.duplicated(subset=['path_method'], keep=False)]
print(f"  Duplicate path+method: {len(dup_path_method)}")

# Check surface format consistency
inconsistent_surfaces = dsh_ops[dsh_ops['surface_id'].astype(str).str.match(r'^[a-z]', na=False)]
print(f"  Inconsistent surface formats: {len(inconsistent_surfaces)}")

print()

results['dimension6_technical'] = {
    'duplicate_op_uids': int(len(dup_ops)),
    'duplicate_path_method': int(len(dup_path_method)),
    'inconsistent_surfaces': int(len(inconsistent_surfaces)),
}

# ============================================================================
# DIMENSION 7: Reverse Validation (Traces → Ops → Screens)
# ============================================================================

print("🔍 [DIMENSION 7/7] Reverse Validation (Traces → Ops → Screens)...")
print("-" * 80)

# Start from traces and validate backwards
print(f"  Starting from {len(traces_with_dsh_ops)} DSH traces...")
print()

# Validate: Do all trace ops exist in catalog?
trace_ops_set = set(traces_with_dsh_ops['OperationId'])
valid_trace_ops = trace_ops_set & dsh_op_uids
invalid_trace_ops = trace_ops_set - dsh_op_uids

print(f"  Trace Ops → Catalog Ops:")
print(f"    • Valid (exist in catalog): {len(valid_trace_ops)}/{len(trace_ops_set)} ({len(valid_trace_ops)/len(trace_ops_set)*100:.1f}%)")
print(f"    • Invalid (don't exist): {len(invalid_trace_ops)} ({len(invalid_trace_ops)/len(trace_ops_set)*100:.1f}%)")
if len(invalid_trace_ops) > 0:
    print(f"      Sample invalid: {list(invalid_trace_ops)[:5]}")
print()

# Validate: Do all trace screens exist in catalog?
trace_screens_set = set(traces_with_dsh_ops['ScreenId'].dropna())
valid_trace_screens = trace_screens_set & catalog_screen_ids
invalid_trace_screens = trace_screens_set - catalog_screen_ids

print(f"  Trace Screens → Catalog Screens:")
print(f"    • Valid (exist in catalog): {len(valid_trace_screens)}/{len(trace_screens_set)} ({len(valid_trace_screens)/len(trace_screens_set)*100:.1f}%)")
print(f"    • Invalid (don't exist): {len(invalid_trace_screens)} ({len(invalid_trace_screens)/len(trace_screens_set)*100:.1f}%)")
if len(invalid_trace_screens) > 0:
    print(f"      Sample invalid: {list(invalid_trace_screens)[:5]}")
print()

results['dimension7_reverse'] = {
    'valid_trace_ops': int(len(valid_trace_ops)),
    'invalid_trace_ops': int(len(invalid_trace_ops)),
    'valid_trace_screens': int(len(valid_trace_screens)),
    'invalid_trace_screens': int(len(invalid_trace_screens)),
}

# ============================================================================
# GAPS IDENTIFICATION
# ============================================================================

print("=" * 80)
print("🔴 GAPS IDENTIFICATION")
print("=" * 80)
print()

gaps = []

# Gap 1: OpenAPI Parity
if parity_ratio < 0.5:
    gaps.append({
        'id': 'GAP-DSH-001',
        'type': 'OpenAPI Parity',
        'severity': 'CRITICAL',
        'description': f'Only {len(dsh_in_oas)}/{len(dsh_ops)} DSH ops in OpenAPI ({parity_ratio:.1%})',
        'impact': f'{len(dsh_ops) - len(dsh_in_oas)} operations missing from OAS',
    })

# Gap 2: Operations without traces
if len(ops_without_traces) > 10:
    gaps.append({
        'id': 'GAP-DSH-002',
        'type': 'Operations without Traces',
        'severity': 'MEDIUM',
        'description': f'{len(ops_without_traces)} DSH ops have no traces',
        'impact': f'{len(ops_without_traces)/len(dsh_ops)*100:.1f}% ops not linked to screens',
    })

# Gap 3: Screens without traces
if len(screens_without_traces) > 50:
    gaps.append({
        'id': 'GAP-DSH-003',
        'type': 'Screens without Traces',
        'severity': 'LOW',
        'description': f'{len(screens_without_traces)} DSH screens have no traces',
        'impact': f'{len(screens_without_traces)/len(dsh_screens)*100:.1f}% screens not linked to ops',
    })

# Gap 4: Invalid trace references
if len(invalid_trace_ops) > 0:
    gaps.append({
        'id': 'GAP-DSH-004',
        'type': 'Invalid Trace Ops',
        'severity': 'HIGH',
        'description': f'{len(invalid_trace_ops)} trace ops don\'t exist in catalog',
        'impact': 'Broken references in traceability',
    })

if len(invalid_trace_screens) > 0:
    gaps.append({
        'id': 'GAP-DSH-005',
        'type': 'Invalid Trace Screens',
        'severity': 'HIGH',
        'description': f'{len(invalid_trace_screens)} trace screens don\'t exist in catalog',
        'impact': 'Broken references in traceability',
    })

print(f"🔴 Total Gaps Found: {len(gaps)}")
print()

for gap in gaps:
    print(f"  {gap['id']}: {gap['type']}")
    print(f"    • Severity: {gap['severity']}")
    print(f"    • Description: {gap['description']}")
    print(f"    • Impact: {gap['impact']}")
    print()

results['gaps'] = gaps

# ============================================================================
# FINAL SUMMARY
# ============================================================================

print("=" * 80)
print("📊 FINAL SUMMARY - DSH COMPREHENSIVE VALIDATION")
print("=" * 80)
print()

print(f"✅ DSH Operations: {len(dsh_ops)}")
print(f"✅ DSH Screens: {len(dsh_screens)}")
print(f"✅ DSH Traces: {len(traces_with_dsh_ops)}")
print()

print(f"📊 Coverage Metrics:")
print(f"  • Surface Coverage: {(len(dsh_ops) - missing_surface)/len(dsh_ops)*100:.1f}%")
print(f"  • Trace Coverage (ops): {ops_in_traces/len(dsh_ops)*100:.1f}%")
print(f"  • Trace Coverage (screens): {len(screens_with_traces)/len(dsh_screens)*100:.1f}%")
print(f"  • OpenAPI Parity: {parity_ratio:.1%}")
print()

print(f"🔴 Gaps Found: {len(gaps)}")
if len(gaps) > 0:
    print(f"  • CRITICAL: {sum(1 for g in gaps if g['severity'] == 'CRITICAL')}")
    print(f"  • HIGH: {sum(1 for g in gaps if g['severity'] == 'HIGH')}")
    print(f"  • MEDIUM: {sum(1 for g in gaps if g['severity'] == 'MEDIUM')}")
    print(f"  • LOW: {sum(1 for g in gaps if g['severity'] == 'LOW')}")
else:
    print(f"  ✅ No gaps found!")
print()

# Save results
output_file = 'reports/dsh_ultimate_comprehensive_validation.json'
with open(output_file, 'w', encoding='utf-8') as f:
    json.dump(results, f, ensure_ascii=False, indent=2)

print(f"💾 Full results saved: {output_file}")
print()

print("=" * 80)
print(f"✅ Ultimate Comprehensive Validation Complete!")
print(f"⏰ Finished at: {datetime.now().isoformat()}")
print("=" * 80)

