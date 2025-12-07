#!/usr/bin/env python3
"""
Phase 2 Deep Analysis - R08 & R09
Comprehensive analysis of Traceability gaps and enrichment opportunities
"""

import pandas as pd
import json
from pathlib import Path
from collections import defaultdict
import yaml

print("=" * 80)
print("🔍 PHASE 2 DEEP ANALYSIS - R08 & R09")
print("=" * 80)
print()

# Paths
master_ops_path = Path("registry/master-ops/Master_OPERATIONS_UNIVERSE_normalized.csv")
master_screens_path = Path("registry/master-ops/Master_SCREENS_CATALOG.csv")
master_trace_path = Path("registry/master-ops/Master_TRACEABILITY.csv")
trace_exceptions_path = Path("traces/TRACE_EXCEPTIONS.yaml")

print("📂 Loading Master files...")
print()

# Load files
df_ops = pd.read_csv(master_ops_path, encoding='utf-8-sig', comment='#')
df_screens = pd.read_csv(master_screens_path, encoding='utf-8-sig', comment='#')
df_trace = pd.read_csv(master_trace_path, encoding='utf-8-sig', comment='#')

# Load exceptions
with open(trace_exceptions_path, 'r', encoding='utf-8') as f:
    exceptions_data = yaml.safe_load(f)

# Extract exception operation_ids
exception_ops = set()
if exceptions_data and 'exceptions' in exceptions_data:
    for category in exceptions_data['exceptions'].values():
        for item in category:
            if 'operation_id' in item:
                exception_ops.add(item['operation_id'])

print(f"✅ Loaded Master_OPERATIONS: {len(df_ops):,} rows")
print(f"✅ Loaded Master_SCREENS: {len(df_screens):,} rows")
print(f"✅ Loaded Master_TRACEABILITY: {len(df_trace):,} rows")
print(f"✅ Loaded Trace Exceptions: {len(exception_ops):,} operations")
print()

# ============================================================================
# ANALYSIS 1: Master_TRACEABILITY Enrichment Opportunities (R08)
# ============================================================================
print("=" * 80)
print("📊 ANALYSIS 1: Master_TRACEABILITY Enrichment (R08)")
print("=" * 80)
print()

# Count empty columns in TRACEABILITY
trace_empty_method = df_trace['Method'].isna().sum()
trace_empty_path = df_trace['Path'].isna().sum()
trace_empty_surfaceId = df_trace['surfaceId'].isna().sum()
trace_empty_operationid = df_trace['OperationId'].isna().sum()
trace_empty_screenid = df_trace['ScreenId'].isna().sum()

print("🔍 Empty Columns in Master_TRACEABILITY:")
print(f"   • Method (empty): {trace_empty_method:,} / {len(df_trace):,} ({trace_empty_method/len(df_trace)*100:.1f}%)")
print(f"   • Path (empty): {trace_empty_path:,} / {len(df_trace):,} ({trace_empty_path/len(df_trace)*100:.1f}%)")
print(f"   • surfaceId (empty): {trace_empty_surfaceId:,} / {len(df_trace):,} ({trace_empty_surfaceId/len(df_trace)*100:.1f}%)")
print(f"   • OperationId (empty): {trace_empty_operationid:,} / {len(df_trace):,} ({trace_empty_operationid/len(df_trace)*100:.1f}%)")
print(f"   • ScreenId (empty): {trace_empty_screenid:,} / {len(df_trace):,} ({trace_empty_screenid/len(df_trace)*100:.1f}%)")
print()

# Find traces that have OperationId but no Method/Path
traces_need_method_path = df_trace[
    (df_trace['OperationId'].notna()) & 
    ((df_trace['Method'].isna()) | (df_trace['Path'].isna()))
].copy()

print(f"✨ ENRICHMENT OPPORTUNITY (R08):")
print(f"   Traces with OperationId but missing Method/Path: {len(traces_need_method_path):,}")
print()

# Sample operations that can be enriched
if len(traces_need_method_path) > 0:
    print("   📋 Sample traces to enrich (first 10):")
    for idx, row in traces_need_method_path.head(10).iterrows():
        op_id = row['OperationId']
        screen_id = row['ScreenId'] if pd.notna(row['ScreenId']) else 'N/A'
        surface = row['Surface'] if pd.notna(row['Surface']) else 'N/A'
        print(f"      {op_id:50} | Screen: {screen_id:30} | Surface: {surface}")
    print()

# ============================================================================
# ANALYSIS 2: Orphan Operations (Operations without Traces) - R09
# ============================================================================
print("=" * 80)
print("📊 ANALYSIS 2: Orphan Operations (R09)")
print("=" * 80)
print()

# Get all operation IDs from OPERATIONS that should have traces
# Filter: is_from_code = True, op_type = api, not in exceptions
user_facing_ops = df_ops[
    (df_ops['is_from_code'] == True) & 
    (df_ops['op_type'] == 'api')
].copy()

print(f"🎯 User-facing Operations (is_from_code=True, op_type=api): {len(user_facing_ops):,}")
print()

# Get all operation IDs that have traces
ops_in_trace = set(df_trace[df_trace['OperationId'].notna()]['OperationId'].unique())
print(f"✅ Operations with traces: {len(ops_in_trace):,}")
print()

# Build mapping from op_uid to simpler operation_id for matching
# Extract operation_id from various columns
def extract_simple_op_id(row):
    """Extract a simple operation ID for matching"""
    # Try to get from oas_key or trace_key
    if pd.notna(row.get('oas_key')):
        method, path = row['oas_key'].split(' ', 1)
        # Convert path to simple ID: /api/amn/trips -> amn_trips_list or similar
        parts = [p for p in path.split('/') if p and p != 'api']
        return '_'.join(parts).replace('{', '').replace('}', '').replace('-', '_')
    return None

# Find orphan operations (not in trace and not in exceptions)
orphan_ops = []
for idx, op_row in user_facing_ops.iterrows():
    op_uid = op_row['op_uid']
    
    # Check if operation has trace (by various possible identifiers)
    # Try trace_key, oas_key, or simple path-based matching
    found_in_trace = False
    
    # Check exact op_uid
    if op_uid in ops_in_trace:
        found_in_trace = True
    
    # Check if path+method combo exists in trace
    method = op_row['http_method']
    path = op_row['path_or_route']
    if pd.notna(method) and pd.notna(path):
        # Look for matching method+path in trace
        matching_traces = df_trace[
            (df_trace['Method'] == method) & 
            (df_trace['Path'] == path)
        ]
        if len(matching_traces) > 0:
            found_in_trace = True
    
    # Check if in exceptions (by path matching)
    in_exceptions = False
    if pd.notna(path):
        for exc_op_id in exception_ops:
            if exc_op_id in op_uid.lower() or exc_op_id in path.lower():
                in_exceptions = True
                break
    
    # If not found in trace and not in exceptions, it's orphan
    if not found_in_trace and not in_exceptions:
        orphan_ops.append({
            'op_uid': op_uid,
            'service': op_row['service_code'],
            'method': method,
            'path': path,
            'surface_id': op_row['surface_id'] if pd.notna(op_row['surface_id']) else 'UNKNOWN'
        })

print(f"🚨 ORPHAN OPERATIONS (need traces): {len(orphan_ops):,}")
print()

if len(orphan_ops) > 0:
    # Group by service
    orphans_by_service = defaultdict(list)
    for op in orphan_ops:
        orphans_by_service[op['service']].append(op)
    
    print("   📋 Breakdown by service:")
    for service, ops_list in sorted(orphans_by_service.items(), key=lambda x: len(x[1]), reverse=True):
        print(f"      {service:10} : {len(ops_list):4} orphan operations")
    print()
    
    print("   📋 Sample orphan operations (first 15):")
    for op in orphan_ops[:15]:
        print(f"      {op['service']:5} | {op['method']:6} | {op['path']:60} | Surface: {op['surface_id']}")
    print()

# ============================================================================
# ANALYSIS 3: Orphan Screens (Screens without Traces) - R09
# ============================================================================
print("=" * 80)
print("📊 ANALYSIS 3: Orphan Screens (R09)")
print("=" * 80)
print()

# Get all screen IDs from SCREENS
all_screens = set(df_screens[df_screens['ScreenId'].notna()]['ScreenId'].unique())
print(f"🎯 Total Screens in Master_SCREENS: {len(all_screens):,}")
print()

# Get all screen IDs that have traces
screens_in_trace = set(df_trace[df_trace['ScreenId'].notna()]['ScreenId'].unique())
print(f"✅ Screens with traces: {len(screens_in_trace):,}")
print()

# Find orphan screens
orphan_screens = all_screens - screens_in_trace
print(f"🚨 ORPHAN SCREENS (need traces): {len(orphan_screens):,}")
print()

if len(orphan_screens) > 0:
    # Get details of orphan screens
    orphan_screen_details = df_screens[df_screens['ScreenId'].isin(orphan_screens)].copy()
    
    # Group by surface
    if 'SurfaceId' in orphan_screen_details.columns:
        orphans_by_surface = orphan_screen_details.groupby('SurfaceId').size().sort_values(ascending=False)
        print("   📋 Breakdown by surface:")
        for surface, count in orphans_by_surface.head(10).items():
            print(f"      {surface:20} : {count:4} orphan screens")
        print()
    
    print("   📋 Sample orphan screens (first 15):")
    for idx, row in orphan_screen_details.head(15).iterrows():
        screen_id = row['ScreenId']
        title = row['ScreenTitle'] if pd.notna(row['ScreenTitle']) else 'N/A'
        surface = row['SurfaceId'] if pd.notna(row['SurfaceId']) else 'N/A'
        service = row['RelatedService'] if pd.notna(row['RelatedService']) else 'N/A'
        print(f"      {screen_id:40} | Surface: {surface:15} | Service: {service:5} | {title}")
    print()

# ============================================================================
# ANALYSIS 4: Enrichment Feasibility Check
# ============================================================================
print("=" * 80)
print("📊 ANALYSIS 4: Enrichment Feasibility")
print("=" * 80)
print()

# R08: Can we enrich traces with Method/Path from OPERATIONS?
enrichable_traces = 0
for idx, trace_row in traces_need_method_path.iterrows():
    op_id = trace_row['OperationId']
    # Try to find matching operation
    # Match by various strategies
    matching_ops = df_ops[
        (df_ops['op_uid'].str.contains(op_id, case=False, na=False)) |
        (df_ops['trace_key'].str.contains(op_id, case=False, na=False) if 'trace_key' in df_ops.columns else False)
    ]
    if len(matching_ops) > 0:
        enrichable_traces += 1

print(f"✨ R08 Enrichment Feasibility:")
print(f"   Traces needing enrichment: {len(traces_need_method_path):,}")
print(f"   Can be enriched from OPERATIONS: {enrichable_traces:,} ({enrichable_traces/len(traces_need_method_path)*100 if len(traces_need_method_path) > 0 else 0:.1f}%)")
print()

# R09: How many orphan operations can be matched to screens?
matchable_orphan_ops = 0
for op in orphan_ops:
    surface_id = op['surface_id']
    service = op['service']
    
    # Try to find matching screen by surface or service
    if surface_id != 'UNKNOWN':
        matching_screens = df_screens[
            (df_screens['SurfaceId'] == surface_id) |
            (df_screens['RelatedService'] == service)
        ]
        if len(matching_screens) > 0:
            matchable_orphan_ops += 1

print(f"✨ R09 Orphan Operations - Screen Matching Feasibility:")
print(f"   Orphan operations: {len(orphan_ops):,}")
print(f"   Can be matched to screens: {matchable_orphan_ops:,} ({matchable_orphan_ops/len(orphan_ops)*100 if len(orphan_ops) > 0 else 0:.1f}%)")
print()

# ============================================================================
# SUMMARY & RECOMMENDATIONS
# ============================================================================
print("=" * 80)
print("📋 SUMMARY & RECOMMENDATIONS")
print("=" * 80)
print()

print("🎯 Task R08: Enrich Master_TRACEABILITY")
print(f"   • Traces to enrich: {len(traces_need_method_path):,}")
print(f"   • Estimated success rate: {enrichable_traces/len(traces_need_method_path)*100 if len(traces_need_method_path) > 0 else 0:.1f}%")
print(f"   • Risk Level: MEDIUM")
print(f"   • Recommendation: SAFE TO EXECUTE with validation")
print()

print("🎯 Task R09: Add Traces for Orphan Operations")
print(f"   • Orphan operations: {len(orphan_ops):,}")
print(f"   • Can match to screens: {matchable_orphan_ops:,}")
print(f"   • Risk Level: MEDIUM")
print(f"   • Recommendation: EXECUTE with careful screen matching")
print()

print("🎯 Task R09: Add Traces for Orphan Screens")
print(f"   • Orphan screens: {len(orphan_screens):,}")
print(f"   • Risk Level: MEDIUM")
print(f"   • Recommendation: EXECUTE with careful operation matching")
print()

# Save detailed analysis to JSON
analysis_output = {
    "analysis_date": "2025-12-03",
    "r08_traceability_enrichment": {
        "traces_total": int(len(df_trace)),
        "traces_need_method_path": int(len(traces_need_method_path)),
        "enrichable_from_operations": int(enrichable_traces),
        "empty_columns": {
            "Method": int(trace_empty_method),
            "Path": int(trace_empty_path),
            "surfaceId": int(trace_empty_surfaceId),
            "OperationId": int(trace_empty_operationid),
            "ScreenId": int(trace_empty_screenid)
        }
    },
    "r09_orphan_operations": {
        "total_user_facing_operations": int(len(user_facing_ops)),
        "operations_with_traces": int(len(ops_in_trace)),
        "orphan_operations": int(len(orphan_ops)),
        "matchable_to_screens": int(matchable_orphan_ops),
        "by_service": {service: int(len(ops)) for service, ops in orphans_by_service.items()}
    },
    "r09_orphan_screens": {
        "total_screens": int(len(all_screens)),
        "screens_with_traces": int(len(screens_in_trace)),
        "orphan_screens": int(len(orphan_screens))
    },
    "recommendations": {
        "r08": "SAFE TO EXECUTE - Enrich traces with Method/Path from OPERATIONS",
        "r09_operations": "EXECUTE WITH CARE - Match orphan operations to screens",
        "r09_screens": "EXECUTE WITH CARE - Match orphan screens to operations"
    }
}

output_path = Path("reports/phase2_deep_analysis_results.json")
output_path.parent.mkdir(parents=True, exist_ok=True)
with open(output_path, 'w', encoding='utf-8') as f:
    json.dump(analysis_output, f, indent=2, ensure_ascii=False)

print(f"💾 Detailed analysis saved to: {output_path}")
print()

print("=" * 80)
print("✅ ANALYSIS COMPLETE")
print("=" * 80)

