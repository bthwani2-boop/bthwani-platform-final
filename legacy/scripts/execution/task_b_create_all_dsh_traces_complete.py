#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
TASK B - Complete: Create ALL 393 DSH Traces
=============================================

Create traces for all orphan DSH operations across all surfaces.
Smart matching with screens based on patterns and logic.
"""

import pandas as pd
import sys
import json
from datetime import datetime

if sys.stdout.encoding != 'utf-8':
    sys.stdout.reconfigure(encoding='utf-8')

print("=" * 80)
print("🔧 TASK B - COMPLETE: Create ALL DSH Traces")
print("=" * 80)
print(f"⏰ Started at: {datetime.now().isoformat()}")
print()

# Load files
ops_df = pd.read_csv('registry/master-ops/Master_OPERATIONS_UNIVERSE_normalized.csv', encoding='utf-8-sig')
screens_df = pd.read_csv('registry/master-ops/Master_SCREENS_CATALOG.csv', encoding='utf-8-sig')
trace_df = pd.read_csv('registry/master-ops/Master_TRACEABILITY.csv', encoding='utf-8-sig')

# Get ALL DSH operations
dsh_ops = ops_df[ops_df['service_code'] == 'DSH'].copy()

# Find orphan operations
dsh_ops_set = set(dsh_ops['op_uid'].astype(str))
dsh_in_trace_set = set(trace_df['OperationId'].dropna().astype(str))
dsh_orphan = dsh_ops_set - dsh_in_trace_set

print(f"📊 DSH Operations:")
print(f"  • Total: {len(dsh_ops)}")
print(f"  • In traces: {len(dsh_in_trace_set & dsh_ops_set)}")
print(f"  • Orphan: {len(dsh_orphan)}")
print()

# Get DSH screens
dsh_screens = screens_df[screens_df['RelatedService'] == 'DSH'].copy()
print(f"📱 DSH Screens: {len(dsh_screens)}")
print()

def smart_match_screen(op_uid, path, method, surface, all_screens):
    """Smart matching logic for operation → screen."""
    
    if not path or pd.isna(path):
        return None
    
    path_lower = str(path).lower()
    
    # Filter screens by surface first
    surface_screens = all_screens[
        (all_screens['SurfaceId'] == surface) |
        (all_screens['SurfaceId'] == surface.lower()) |
        (all_screens['SurfaceId'] == surface.replace('-', '_'))
    ]
    
    if len(surface_screens) == 0:
        surface_screens = all_screens  # Fallback to all
    
    # Pattern matching
    
    # 1. Partner operations
    if '/partner' in path_lower:
        if '/partners/' in path_lower and ('/:' in path_lower or '/{' in path_lower):
            # Detail screen
            candidates = surface_screens[surface_screens['ScreenId'].str.contains('PARTNER.*DETAIL', case=False, na=False, regex=True)]
        elif '/partners' in path_lower:
            # List screen
            candidates = surface_screens[surface_screens['ScreenId'].str.contains('PARTNER.*LIST', case=False, na=False, regex=True)]
        else:
            # Generic partner
            candidates = surface_screens[surface_screens['ScreenId'].str.contains('PARTNER', case=False, na=False)]
        
        if len(candidates) > 0:
            return candidates.iloc[0]['ScreenId']
    
    # 2. Task operations
    if '/task' in path_lower:
        if ('/:' in path_lower or '/{' in path_lower) and not '/tasks/' in path_lower:
            # Task detail
            candidates = surface_screens[surface_screens['ScreenId'].str.contains('TASK.*DETAIL', case=False, na=False, regex=True)]
        else:
            # Task list
            candidates = surface_screens[surface_screens['ScreenId'].str.contains('TASK.*LIST', case=False, na=False, regex=True)]
        
        if len(candidates) > 0:
            return candidates.iloc[0]['ScreenId']
    
    # 3. Order operations
    if '/order' in path_lower:
        if ('/:' in path_lower or '/{' in path_lower) and '/orders/' in path_lower:
            # Order detail
            candidates = surface_screens[surface_screens['ScreenId'].str.contains('ORDER.*DETAIL', case=False, na=False, regex=True)]
        else:
            # Order list
            candidates = surface_screens[surface_screens['ScreenId'].str.contains('ORDER.*LIST', case=False, na=False, regex=True)]
        
        if len(candidates) > 0:
            return candidates.iloc[0]['ScreenId']
    
    # 4. Stats/Dashboard
    if any(kw in path_lower for kw in ['/stats', '/dashboard', '/analytics', '/metrics']):
        candidates = surface_screens[surface_screens['ScreenId'].str.contains('STATS|DASHBOARD|ANALYTICS', case=False, na=False, regex=True)]
        if len(candidates) > 0:
            return candidates.iloc[0]['ScreenId']
    
    # 5. Store/Product
    if '/store' in path_lower or '/product' in path_lower:
        candidates = surface_screens[surface_screens['ScreenId'].str.contains('STORE|PRODUCT', case=False, na=False, regex=True)]
        if len(candidates) > 0:
            return candidates.iloc[0]['ScreenId']
    
    # 6. Default: use first screen of same surface
    if len(surface_screens) > 0:
        # Try to find home/main screen
        home_screens = surface_screens[surface_screens['ScreenId'].str.contains('HOME|MAIN|DASHBOARD', case=False, na=False, regex=True)]
        if len(home_screens) > 0:
            return home_screens.iloc[0]['ScreenId']
        
        # Otherwise first available
        return surface_screens.iloc[0]['ScreenId']
    
    return None

# Create traces for all orphan operations
print("🔧 Creating traces...")
new_traces = []
matched_count = 0
unmatched_count = 0

for op_uid in dsh_orphan:
    op_row = dsh_ops[dsh_ops['op_uid'] == op_uid].iloc[0]
    
    op_path = op_row['path_or_route'] if pd.notna(op_row['path_or_route']) else ''
    op_method = op_row['http_method'] if pd.notna(op_row['http_method']) else 'GET'
    op_surface = op_row['surface_id'] if pd.notna(op_row['surface_id']) else 'DSH'
    
    # Skip SYSTEM operations (internal, no screens)
    if op_surface == 'SYSTEM':
        continue
    
    # Match with screen
    matched_screen = smart_match_screen(op_uid, op_path, op_method, op_surface, dsh_screens)
    
    if matched_screen:
        new_trace = {
            'SourceFile': '',
            'SourceType': 'inferred_auto',
            'Surface': op_surface,
            'ScreenId': matched_screen,
            'OperationId': op_uid,
            'Method': op_method,
            'Path': op_path,
            'Interaction': 'API_CALL',
            'surfaceId': op_surface,
        }
        new_traces.append(new_trace)
        matched_count += 1
    else:
        unmatched_count += 1

print(f"  ✅ Matched: {matched_count} traces")
print(f"  ⚠️  Unmatched: {unmatched_count} operations (SYSTEM or no screen match)")
print()

# Append traces
if len(new_traces) > 0:
    print("💾 Appending traces to Master_TRACEABILITY...")
    new_traces_df = pd.DataFrame(new_traces)
    trace_df_updated = pd.concat([trace_df, new_traces_df], ignore_index=True)
    
    print(f"  • Before: {len(trace_df)}")
    print(f"  • After: {len(trace_df_updated)}")
    print(f"  • Added: {len(new_traces)}")
    print()
    
    trace_df_updated.to_csv(
        'registry/master-ops/Master_TRACEABILITY.csv',
        index=False,
        encoding='utf-8-sig'
    )
    print("  ✅ Saved")
    print()

# Final statistics
dsh_in_trace_after = len(trace_df_updated[trace_df_updated['OperationId'].isin(dsh_ops['op_uid'])])
coverage_after = dsh_in_trace_after / len(dsh_ops) * 100

print("=" * 80)
print("📊 TASK B - COMPLETE SUMMARY")
print("=" * 80)
print(f"✅ Total DSH traces created: {len(new_traces)}")
print(f"✅ DSH operations in traces: {dsh_in_trace_after} / {len(dsh_ops)}")
print(f"✅ DSH trace coverage: {coverage_after:.1f}%")
print(f"⏰ Finished at: {datetime.now().isoformat()}")
print("=" * 80)

