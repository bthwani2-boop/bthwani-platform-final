#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
TASK B - Phase 1: Create DSH Traces (APP-FIELD first - 134 ops)
================================================================

Strategy: Smart matching between operations and screens
- Match by path patterns
- Match by screen names  
- Match by surface
- Logical inference
"""

import pandas as pd
import sys
import json
import re
from datetime import datetime

if sys.stdout.encoding != 'utf-8':
    sys.stdout.reconfigure(encoding='utf-8')

print("=" * 80)
print("🔧 TASK B - Phase 1: Create DSH Traces (APP-FIELD)")
print("=" * 80)
print(f"⏰ Started at: {datetime.now().isoformat()}")
print()

# Load files
print("📂 Loading files...")
ops_df = pd.read_csv('registry/master-ops/Master_OPERATIONS_UNIVERSE_normalized.csv', encoding='utf-8-sig')
screens_df = pd.read_csv('registry/master-ops/Master_SCREENS_CATALOG.csv', encoding='utf-8-sig')
trace_df = pd.read_csv('registry/master-ops/Master_TRACEABILITY.csv', encoding='utf-8-sig')

print(f"  ✅ Operations: {len(ops_df)}")
print(f"  ✅ Screens: {len(screens_df)}")
print(f"  ✅ Traces: {len(trace_df)}")
print()

# Focus on APP-FIELD DSH operations
dsh_field_ops = ops_df[
    (ops_df['service_code'] == 'DSH') &
    (ops_df['surface_id'] == 'APP-FIELD')
].copy()

print(f"📊 APP-FIELD DSH Operations: {len(dsh_field_ops)}")

# Check which are already in traces
dsh_field_in_trace = set(trace_df['OperationId'].dropna().astype(str)) & set(dsh_field_ops['op_uid'].astype(str))
dsh_field_orphan = set(dsh_field_ops['op_uid'].astype(str)) - dsh_field_in_trace

print(f"  • Already in traces: {len(dsh_field_in_trace)}")
print(f"  • Orphan (need traces): {len(dsh_field_orphan)}")
print()

if len(dsh_field_orphan) == 0:
    print("✅ No orphan APP-FIELD operations!")
    sys.exit(0)

# Get APP-FIELD screens
field_screens = screens_df[
    (screens_df['SurfaceId'] == 'APP-FIELD') |
    (screens_df['SurfaceId'] == 'app-field')
].copy()

print(f"📱 APP-FIELD DSH Screens: {len(field_screens)}")
print()

# Create matching logic
def match_operation_to_screen(op_uid, path, screens):
    """Match operation to screen(s) based on patterns."""
    
    path_lower = path.lower() if pd.notna(path) else ''
    matches = []
    
    # Partner-related operations
    if '/partner' in path_lower:
        # Match with partner screens
        partner_screens = screens[screens['ScreenId'].str.contains('PARTNER', case=False, na=False)]
        
        if '/partners/' in path_lower and not '/:' in path_lower:
            # List screen
            list_screen = partner_screens[partner_screens['ScreenId'].str.contains('LIST', case=False, na=False)]
            if len(list_screen) > 0:
                matches.append(list_screen.iloc[0]['ScreenId'])
        
        elif '/:' in path_lower or '/{' in path_lower:
            # Detail screen
            detail_screen = partner_screens[partner_screens['ScreenId'].str.contains('DETAIL', case=False, na=False)]
            if len(detail_screen) > 0:
                matches.append(detail_screen.iloc[0]['ScreenId'])
        
        # If still no match, use generic partner screen
        if not matches and len(partner_screens) > 0:
            matches.append(partner_screens.iloc[0]['ScreenId'])
    
    # Task-related operations
    elif '/task' in path_lower:
        task_screens = screens[screens['ScreenId'].str.contains('TASK', case=False, na=False)]
        
        if '/tasks/' in path_lower and ('/:' in path_lower or '/{' in path_lower):
            # Task detail
            detail_screen = task_screens[task_screens['ScreenId'].str.contains('DETAIL', case=False, na=False)]
            if len(detail_screen) > 0:
                matches.append(detail_screen.iloc[0]['ScreenId'])
        else:
            # Task list
            list_screen = task_screens[task_screens['ScreenId'].str.contains('LIST', case=False, na=False)]
            if len(list_screen) > 0:
                matches.append(list_screen.iloc[0]['ScreenId'])
    
    # Store operations
    elif '/store' in path_lower:
        store_screens = screens[screens['ScreenId'].str.contains('STORE', case=False, na=False)]
        if len(store_screens) > 0:
            matches.append(store_screens.iloc[0]['ScreenId'])
    
    # Stats/Dashboard
    elif '/stats' in path_lower or '/dashboard' in path_lower or '/analytics' in path_lower:
        stats_screens = screens[screens['ScreenId'].str.contains('STATS|DASHBOARD|ANALYTICS', case=False, na=False)]
        if len(stats_screens) > 0:
            matches.append(stats_screens.iloc[0]['ScreenId'])
    
    # Default: use first available field screen if no specific match
    if not matches and len(screens) > 0:
        # Try to find a generic screen
        generic = screens[screens['ScreenId'].str.contains('HOME|DASHBOARD|MAIN', case=False, na=False)]
        if len(generic) > 0:
            matches.append(generic.iloc[0]['ScreenId'])
    
    return matches

# Create traces
print("🔧 Creating traces for APP-FIELD operations...")
new_traces = []
matched_count = 0
unmatched_count = 0

for op_uid in list(dsh_field_orphan)[:50]:  # Start with first 50 for testing
    op_row = dsh_field_ops[dsh_field_ops['op_uid'] == op_uid].iloc[0]
    
    path = op_row['path_or_route']
    method = op_row['http_method']
    
    # Match with screens
    matched_screens = match_operation_to_screen(op_uid, path, field_screens)
    
    if matched_screens:
        for screen_id in matched_screens:
            new_trace = {
                'SourceFile': '',
                'SourceType': 'inferred',
                'Surface': 'APP-FIELD',
                'ScreenId': screen_id,
                'OperationId': op_uid,
                'Method': method,
                'Path': path,
                'Interaction': 'API_CALL',
                'surfaceId': 'APP-FIELD',
            }
            new_traces.append(new_trace)
            matched_count += 1
    else:
        unmatched_count += 1

print(f"  ✅ Matched: {matched_count} traces created")
print(f"  ⚠️  Unmatched: {unmatched_count} operations")
print()

# Append to Master_TRACEABILITY
if len(new_traces) > 0:
    print("💾 Appending new traces...")
    new_traces_df = pd.DataFrame(new_traces)
    trace_df_updated = pd.concat([trace_df, new_traces_df], ignore_index=True)
    
    print(f"  • Before: {len(trace_df)} traces")
    print(f"  • After: {len(trace_df_updated)} traces")
    print(f"  • Added: {len(new_traces)} traces")
    print()
    
    trace_df_updated.to_csv(
        'registry/master-ops/Master_TRACEABILITY.csv',
        index=False,
        encoding='utf-8-sig'
    )
    print("  ✅ Saved")
    print()

# Summary
print("=" * 80)
print("📊 TASK B - PHASE 1 SUMMARY")
print("=" * 80)
print(f"✅ Processed: 50 / 134 APP-FIELD operations")
print(f"✅ Traces created: {len(new_traces)}")
print(f"✅ Match rate: {matched_count / 50 * 100:.1f}%")
print(f"⏰ Finished at: {datetime.now().isoformat()}")
print()
print("📋 Next: Process remaining 84 APP-FIELD + other surfaces")
print("=" * 80)

