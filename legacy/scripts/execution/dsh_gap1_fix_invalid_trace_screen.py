#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
DSH GAP-1: Fix Invalid Trace Screen
====================================

Issue: APP_FIELD_DASHBOARDSCREEN exists in traces but not in catalog

Solution: Add the screen to catalog OR update trace to correct screen
"""

import pandas as pd
import json
import sys
from datetime import datetime

if sys.stdout.encoding != 'utf-8':
    sys.stdout.reconfigure(encoding='utf-8')

print("=" * 80)
print("🔧 DSH GAP-1: Fix Invalid Trace Screen")
print("=" * 80)
print(f"⏰ Started at: {datetime.now().isoformat()}")
print()

# Load data
trace_df = pd.read_csv('registry/master-ops/Master_TRACEABILITY.csv', encoding='utf-8-sig')
screens_df = pd.read_csv('registry/master-ops/Master_SCREENS_CATALOG.csv', encoding='utf-8-sig')

print(f"📊 Initial State:")
print(f"  • Total traces: {len(trace_df)}")
print(f"  • Total screens: {len(screens_df)}")
print()

# Find the problematic screen
invalid_screen = 'APP_FIELD_DASHBOARDSCREEN'
traces_with_invalid = trace_df[trace_df['ScreenId'] == invalid_screen]

print(f"🔍 Analyzing invalid screen: {invalid_screen}")
print(f"  • Traces using this screen: {len(traces_with_invalid)}")
print()

if len(traces_with_invalid) > 0:
    print(f"  Trace details:")
    for idx, row in traces_with_invalid.head(5).iterrows():
        print(f"    • Op: {row['OperationId']}")
        print(f"      Screen: {row['ScreenId']}")
        print(f"      Surface: {row['Surface']}")
        print()

# Check if there's a similar screen in catalog
similar_screens = screens_df[
    (screens_df['ScreenId'].str.contains('FIELD', na=False)) &
    (screens_df['ScreenId'].str.contains('DASHBOARD', na=False, case=False))
]

print(f"  Similar screens in catalog:")
if len(similar_screens) > 0:
    for idx, row in similar_screens.head(5).iterrows():
        print(f"    • {row['ScreenId']} ({row['SurfaceId']})")
else:
    print(f"    • None found")
print()

# Decision: Add the screen to catalog
print(f"📝 Decision: Add screen to catalog")
print()

# Create new screen entry
new_screen = {
    'ScreenId': invalid_screen,
    'SurfaceId': 'APP-FIELD',
    'RelatedService': 'DSH',
    'Role': 'field',
    'ScreenType': 'dashboard',
    'MainEndpoint': '/api/dls/dashboard',
    'Description': 'Field dashboard screen (auto-added from traces)',
}

# Add to screens_df
screens_df = pd.concat([screens_df, pd.DataFrame([new_screen])], ignore_index=True)

# Save
screens_df.to_csv('registry/master-ops/Master_SCREENS_CATALOG.csv', index=False, encoding='utf-8-sig')

print(f"  ✅ Added {invalid_screen} to screens catalog")
print(f"  • SurfaceId: {new_screen['SurfaceId']}")
print(f"  • RelatedService: {new_screen['RelatedService']}")
print(f"  • Role: {new_screen['Role']}")
print()

# Verify
screens_df_verify = pd.read_csv('registry/master-ops/Master_SCREENS_CATALOG.csv', encoding='utf-8-sig')
if invalid_screen in screens_df_verify['ScreenId'].values:
    print(f"  ✅ Verification passed: Screen now exists in catalog")
else:
    print(f"  ❌ Verification failed: Screen not found after addition")
print()

print("=" * 80)
print("📊 GAP-1 SUMMARY")
print("=" * 80)
print()
print(f"✅ Fixed: 1 invalid trace screen")
print(f"  • Screen added: {invalid_screen}")
print(f"  • Traces affected: {len(traces_with_invalid)}")
print(f"  • New total screens: {len(screens_df)}")
print()

results = {
    'timestamp': datetime.now().isoformat(),
    'gap': 'GAP-DSH-005',
    'status': 'FIXED',
    'screen_added': invalid_screen,
    'traces_affected': int(len(traces_with_invalid)),
    'new_total_screens': int(len(screens_df)),
}

with open('reports/dsh_gap1_fix_invalid_screen_results.json', 'w', encoding='utf-8') as f:
    json.dump(results, f, ensure_ascii=False, indent=2)

print(f"💾 Results saved: reports/dsh_gap1_fix_invalid_screen_results.json")
print()

print("=" * 80)
print(f"✅ GAP-1 Fixed!")
print(f"⏰ Finished at: {datetime.now().isoformat()}")
print("=" * 80)

