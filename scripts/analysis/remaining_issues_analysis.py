#!/usr/bin/env python3
"""
Remaining Issues Deep Analysis
Comprehensive analysis of all remaining issues, deferred tasks, and challenges
"""

import pandas as pd
import json
from pathlib import Path
from collections import defaultdict
import yaml

print("=" * 80)
print("🔍 REMAINING ISSUES - DEEP ANALYSIS")
print("=" * 80)
print()

# Paths
master_ops_path = Path("registry/master-ops/Master_OPERATIONS_UNIVERSE_normalized.csv")
master_screens_path = Path("registry/master-ops/Master_SCREENS_CATALOG.csv")
master_trace_path = Path("registry/master-ops/Master_TRACEABILITY.csv")
master_oas_ops_path = Path("registry/master-ops/Master_OAS_OPERATIONS.csv")
trace_exceptions_path = Path("traces/TRACE_EXCEPTIONS.yaml")

print("📂 Loading Master files...")

# Load files
df_ops = pd.read_csv(master_ops_path, encoding='utf-8-sig', comment='#')
df_screens = pd.read_csv(master_screens_path, encoding='utf-8-sig', comment='#')
df_trace = pd.read_csv(master_trace_path, encoding='utf-8-sig', comment='#')
df_oas = pd.read_csv(master_oas_ops_path, encoding='utf-8-sig', comment='#')

# Load exceptions
with open(trace_exceptions_path, 'r', encoding='utf-8') as f:
    exceptions_data = yaml.safe_load(f)

print(f"✅ Master_OPERATIONS: {len(df_ops):,} rows")
print(f"✅ Master_SCREENS: {len(df_screens):,} rows")
print(f"✅ Master_TRACEABILITY: {len(df_trace):,} rows")
print(f"✅ Master_OAS_OPERATIONS: {len(df_oas):,} rows")
print()

# ============================================================================
# ISSUE 1: Empty Columns Analysis
# ============================================================================
print("=" * 80)
print("📊 ISSUE 1: Empty/Missing Data in Master Files")
print("=" * 80)
print()

# Master_OPERATIONS empty columns
print("🔍 Master_OPERATIONS_UNIVERSE_normalized.csv:")
ops_empty = {}
for col in df_ops.columns:
    empty_count = df_ops[col].isna().sum() + (df_ops[col] == '').sum()
    if empty_count > 0:
        ops_empty[col] = empty_count
        pct = (empty_count / len(df_ops)) * 100
        if pct > 10:  # Show only significant gaps
            print(f"   {col:30} : {empty_count:5,} empty ({pct:5.1f}%)")
print()

# Master_SCREENS empty columns
print("🔍 Master_SCREENS_CATALOG.csv:")
screens_empty = {}
for col in df_screens.columns:
    empty_count = df_screens[col].isna().sum() + (df_screens[col] == '').sum()
    if empty_count > 0:
        screens_empty[col] = empty_count
        pct = (empty_count / len(df_screens)) * 100
        if pct > 10:
            print(f"   {col:30} : {empty_count:5,} empty ({pct:5.1f}%)")
print()

# Master_TRACEABILITY empty columns
print("🔍 Master_TRACEABILITY.csv:")
trace_empty = {}
for col in df_trace.columns:
    empty_count = df_trace[col].isna().sum() + (df_trace[col] == '').sum()
    if empty_count > 0:
        trace_empty[col] = empty_count
        pct = (empty_count / len(df_trace)) * 100
        if pct > 10:
            print(f"   {col:30} : {empty_count:5,} empty ({pct:5.1f}%)")
print()

# ============================================================================
# ISSUE 2: UNKNOWN / General Values
# ============================================================================
print("=" * 80)
print("📊 ISSUE 2: UNKNOWN/GENERAL Values Requiring Classification")
print("=" * 80)
print()

# UNKNOWN surface_id
unknown_surfaces = df_ops[df_ops['surface_id'].isin(['UNKNOWN', 'USER', 'GENERAL', '']) | df_ops['surface_id'].isna()]
print(f"🔴 Operations with UNKNOWN/GENERAL surface_id: {len(unknown_surfaces):,}")
if len(unknown_surfaces) > 0:
    service_breakdown = unknown_surfaces.groupby('service_code').size().sort_values(ascending=False)
    print("   By service:")
    for service, count in service_breakdown.head(10).items():
        print(f"      {service:10} : {count:4,} operations")
print()

# ============================================================================
# ISSUE 3: Orphan Operations (from Phase 2 analysis)
# ============================================================================
print("=" * 80)
print("📊 ISSUE 3: Orphan Operations (No Traces)")
print("=" * 80)
print()

# Get operation IDs with traces
ops_in_trace = set(df_trace[df_trace['OperationId'].notna()]['OperationId'].unique())

# Find user-facing operations without traces
user_facing_ops = df_ops[(df_ops['is_from_code'] == True) & (df_ops['op_type'] == 'api')]
print(f"Total user-facing operations: {len(user_facing_ops):,}")

orphan_count = 0
orphan_by_service = defaultdict(int)

for idx, op_row in user_facing_ops.iterrows():
    op_uid = op_row['op_uid']
    method = op_row['http_method']
    path = op_row['path_or_route']
    service = op_row['service_code']
    
    # Check if has trace
    found_in_trace = False
    if op_uid in ops_in_trace:
        found_in_trace = True
    elif pd.notna(method) and pd.notna(path):
        matching_traces = df_trace[(df_trace['Method'] == method) & (df_trace['Path'] == path)]
        if len(matching_traces) > 0:
            found_in_trace = True
    
    if not found_in_trace:
        orphan_count += 1
        orphan_by_service[service] += 1

print(f"🔴 Orphan operations (no traces): {orphan_count:,}")
print("   By service:")
for service, count in sorted(orphan_by_service.items(), key=lambda x: x[1], reverse=True):
    print(f"      {service:10} : {count:4,} operations")
print()

# ============================================================================
# ISSUE 4: Orphan Screens (from Phase 2 analysis)
# ============================================================================
print("=" * 80)
print("📊 ISSUE 4: Orphan Screens (No Traces)")
print("=" * 80)
print()

# Get screen IDs with traces
screens_in_trace = set(df_trace[df_trace['ScreenId'].notna()]['ScreenId'].unique())

# Get all screens
all_screens = set(df_screens[df_screens['ScreenId'].notna()]['ScreenId'].unique())

# Find orphan screens
orphan_screens = all_screens - screens_in_trace

print(f"Total screens: {len(all_screens):,}")
print(f"Screens with traces: {len(screens_in_trace):,}")
print(f"🔴 Orphan screens (no traces): {len(orphan_screens):,}")

if len(orphan_screens) > 0:
    orphan_screen_details = df_screens[df_screens['ScreenId'].isin(orphan_screens)]
    if 'SurfaceId' in orphan_screen_details.columns:
        orphans_by_surface = orphan_screen_details.groupby('SurfaceId').size().sort_values(ascending=False)
        print("   By surface:")
        for surface, count in orphans_by_surface.head(10).items():
            print(f"      {surface:20} : {count:4,} screens")
print()

# ============================================================================
# ISSUE 5: Traceability Coverage Gaps
# ============================================================================
print("=" * 80)
print("📊 ISSUE 5: Traceability Coverage Gaps")
print("=" * 80)
print()

# Traces still missing Method/Path (after Phase 2A)
traces_still_need_enrichment = df_trace[
    (df_trace['OperationId'].notna()) & 
    ((df_trace['Method'].isna()) | (df_trace['Path'].isna()))
]
print(f"🟡 Traces still missing Method/Path: {len(traces_still_need_enrichment):,}")
print(f"   (These have OperationId but couldn't be matched to OPERATIONS)")
print()

# Traces missing OperationId
traces_missing_op_id = df_trace[df_trace['OperationId'].isna()]
print(f"🔴 Traces missing OperationId: {len(traces_missing_op_id):,} ({len(traces_missing_op_id)/len(df_trace)*100:.1f}%)")
print()

# Traces missing ScreenId
traces_missing_screen_id = df_trace[df_trace['ScreenId'].isna()]
print(f"🔴 Traces missing ScreenId: {len(traces_missing_screen_id):,} ({len(traces_missing_screen_id)/len(df_trace)*100:.1f}%)")
print()

# ============================================================================
# ISSUE 6: Parity Gaps (OAS vs Backend)
# ============================================================================
print("=" * 80)
print("📊 ISSUE 6: OAS ↔ Backend Parity Gaps")
print("=" * 80)
print()

# Operations in OPERATIONS but not in OAS
# Use operation_id column from OAS file
oas_op_ids = set(df_oas['operation_id'].dropna().unique())
backend_only = df_ops[~df_ops['op_uid'].isin(oas_op_ids) & (df_ops['is_from_code'] == True)]
print(f"🔴 Backend-only operations (not in OAS): {len(backend_only):,}")
if len(backend_only) > 0:
    backend_by_service = backend_only.groupby('service_code').size().sort_values(ascending=False)
    print("   By service:")
    for service, count in backend_by_service.head(10).items():
        print(f"      {service:10} : {count:4,} operations")
print()

# Operations in OAS but not in Backend (documented_only)
ops_uids = set(df_ops['op_uid'].dropna().unique())
oas_only = df_oas[~df_oas['operation_id'].isin(ops_uids)]
print(f"🔴 OAS-only operations (not in Backend): {len(oas_only):,}")
if len(oas_only) > 0 and 'service_code' in oas_only.columns:
    oas_by_service = oas_only.groupby('service_code').size().sort_values(ascending=False)
    print("   By service:")
    for service, count in oas_by_service.head(10).items():
        print(f"      {service:10} : {count:4,} operations")
print()

# ============================================================================
# SUMMARY
# ============================================================================
print("=" * 80)
print("📋 REMAINING ISSUES SUMMARY")
print("=" * 80)
print()

issues_summary = {
    "issue_1_empty_data": {
        "master_operations_empty_cells": int(sum(ops_empty.values())),
        "master_screens_empty_cells": int(sum(screens_empty.values())),
        "master_trace_empty_cells": int(sum(trace_empty.values())),
        "priority": "medium"
    },
    "issue_2_unknown_classification": {
        "operations_unknown_surface": int(len(unknown_surfaces)),
        "priority": "medium"
    },
    "issue_3_orphan_operations": {
        "total": int(orphan_count),
        "by_service": {k: int(v) for k, v in orphan_by_service.items()},
        "priority": "medium"
    },
    "issue_4_orphan_screens": {
        "total": int(len(orphan_screens)),
        "priority": "low"
    },
    "issue_5_traceability_gaps": {
        "traces_missing_method_path": int(len(traces_still_need_enrichment)),
        "traces_missing_operation_id": int(len(traces_missing_op_id)),
        "traces_missing_screen_id": int(len(traces_missing_screen_id)),
        "priority": "high"
    },
    "issue_6_parity_gaps": {
        "backend_only_operations": int(len(backend_only)),
        "oas_only_operations": int(len(oas_only)),
        "priority": "high"
    }
}

for issue, data in issues_summary.items():
    print(f"• {issue}:")
    for key, value in data.items():
        if isinstance(value, dict):
            print(f"    {key}:")
            for k, v in value.items():
                print(f"      {k}: {v}")
        else:
            print(f"    {key}: {value}")
    print()

# Save to JSON
output_path = Path("reports/remaining_issues_analysis_results.json")
output_path.parent.mkdir(parents=True, exist_ok=True)
with open(output_path, 'w', encoding='utf-8') as f:
    json.dump(issues_summary, f, indent=2, ensure_ascii=False)

print(f"💾 Analysis saved to: {output_path}")
print()

print("=" * 80)
print("✅ ANALYSIS COMPLETE")
print("=" * 80)

