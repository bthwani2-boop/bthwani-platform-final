#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Phase 1: Quick Cleanup - Complete Execution
============================================

Execute all 4 low-risk cleanup tasks:
1. Remove 36 UNKNOWN_PAGE duplicates
2. Remove ~15K duplicate traces
3. Unify surface formats (all services)
4. Register missing service codes

All low risk, high impact!
"""

import pandas as pd
import json
import sys
from datetime import datetime

if sys.stdout.encoding != 'utf-8':
    sys.stdout.reconfigure(encoding='utf-8')

print("=" * 80)
print("🧹 PHASE 1: QUICK CLEANUP - COMPLETE EXECUTION")
print("=" * 80)
print(f"⏰ Started at: {datetime.now().isoformat()}")
print()

results = {}

# ============================================================================
# TASK 1: Remove UNKNOWN_PAGE duplicates (36 entries)
# ============================================================================

print("🧹 [TASK 1/4] Remove UNKNOWN_PAGE duplicates...")
print("-" * 80)

screens_df = pd.read_csv('registry/master-ops/Master_SCREENS_CATALOG.csv', encoding='utf-8-sig')

before_count = len(screens_df)
unknown_pages = len(screens_df[screens_df['ScreenId'] == 'UNKNOWN_PAGE'])

print(f"  • Total screens before: {before_count}")
print(f"  • UNKNOWN_PAGE entries: {unknown_pages}")

# Remove UNKNOWN_PAGE
screens_df = screens_df[screens_df['ScreenId'] != 'UNKNOWN_PAGE']

after_count = len(screens_df)
removed = before_count - after_count

print(f"  • Total screens after: {after_count}")
print(f"  • Removed: {removed} entries")
print()

# Save
screens_df.to_csv('registry/master-ops/Master_SCREENS_CATALOG.csv', index=False, encoding='utf-8-sig')
print(f"  ✅ Saved - Removed {removed} UNKNOWN_PAGE duplicates")
print()

results['task1'] = {
    'removed': removed,
    'status': 'COMPLETE',
}

# ============================================================================
# TASK 2: Remove duplicate traces
# ============================================================================

print("🧹 [TASK 2/4] Remove duplicate traces...")
print("-" * 80)

trace_df = pd.read_csv('registry/master-ops/Master_TRACEABILITY.csv', encoding='utf-8-sig')

before_count = len(trace_df)
print(f"  • Total traces before: {before_count}")

# Remove duplicates (keep first occurrence)
# Composite key: OperationId + ScreenId + Surface
trace_df_clean = trace_df.drop_duplicates(
    subset=['OperationId', 'ScreenId', 'Surface'], 
    keep='first'
)

after_count = len(trace_df_clean)
removed = before_count - after_count

print(f"  • Total traces after: {after_count}")
print(f"  • Removed: {removed} duplicate entries")
print()

# Save
trace_df_clean.to_csv('registry/master-ops/Master_TRACEABILITY.csv', index=False, encoding='utf-8-sig')
print(f"  ✅ Saved - Removed {removed} duplicate traces")
print()

results['task2'] = {
    'removed': removed,
    'status': 'COMPLETE',
}

# ============================================================================
# TASK 3: Unify surface formats (all services)
# ============================================================================

print("🧹 [TASK 3/4] Unify surface formats (all services)...")
print("-" * 80)

# Load fresh data
ops_df = pd.read_csv('registry/master-ops/Master_OPERATIONS_UNIVERSE_normalized.csv', encoding='utf-8-sig')
screens_df = pd.read_csv('registry/master-ops/Master_SCREENS_CATALOG.csv', encoding='utf-8-sig')

SURFACE_MAPPING = {
    # Lowercase with hyphen → Uppercase with hyphen
    'app-user': 'APP-USER',
    'app-partner': 'APP-PARTNER',
    'app-captain': 'APP-CAPTAIN',
    'app-field': 'APP-FIELD',
    
    # Portal variations
    'portal-partner': 'WEB-PARTNER',
    'partner-portal': 'WEB-PARTNER',
    
    # Web variations
    'webapp': 'WEBAPP',
    'website': 'WEBSITE',
}

# Apply to Operations
ops_updated = 0
for idx in ops_df.index:
    current = str(ops_df.at[idx, 'surface_id'])
    if current in SURFACE_MAPPING:
        new_surface = SURFACE_MAPPING[current]
        if new_surface != current:
            ops_df.at[idx, 'surface_id'] = new_surface
            ops_updated += 1

# Apply to Screens
screens_updated = 0
for idx in screens_df.index:
    current = str(screens_df.at[idx, 'SurfaceId'])
    if current in SURFACE_MAPPING:
        new_surface = SURFACE_MAPPING[current]
        if new_surface != current:
            screens_df.at[idx, 'SurfaceId'] = new_surface
            screens_updated += 1

print(f"  • Operations updated: {ops_updated}")
print(f"  • Screens updated: {screens_updated}")
print()

# Save
ops_df.to_csv('registry/master-ops/Master_OPERATIONS_UNIVERSE_normalized.csv', index=False, encoding='utf-8-sig')
screens_df.to_csv('registry/master-ops/Master_SCREENS_CATALOG.csv', index=False, encoding='utf-8-sig')

print(f"  ✅ Saved - Unified {ops_updated + screens_updated} surface formats")
print()

results['task3'] = {
    'ops_updated': ops_updated,
    'screens_updated': screens_updated,
    'total': ops_updated + screens_updated,
    'status': 'COMPLETE',
}

# ============================================================================
# TASK 4: Register missing service codes
# ============================================================================

print("🧹 [TASK 4/4] Register missing service codes...")
print("-" * 80)

# Load SSOT_INDEX
with open('registry/SSOT_INDEX.json', 'r', encoding='utf-8') as f:
    ssot_index = json.load(f)

# Missing service codes to add
NEW_SERVICE_CODES = [
    {'code': 'DASH-BI', 'name': 'Business Intelligence Dashboard', 'type': 'dashboard'},
    {'code': 'DASH-CRM', 'name': 'CRM Dashboard', 'type': 'dashboard'},
    {'code': 'DASH-FLEET', 'name': 'Fleet Management Dashboard', 'type': 'dashboard'},
    {'code': 'DASH-MKT', 'name': 'Marketing Dashboard', 'type': 'dashboard'},
    {'code': 'DASH-PARTNER', 'name': 'Partner Dashboard', 'type': 'dashboard'},
    {'code': 'DASH-SSOT', 'name': 'SSOT Dashboard', 'type': 'dashboard'},
]

# Note: Just document, don't modify SSOT_INDEX.json yet (needs approval)
print(f"  📝 Service codes identified for registration: {len(NEW_SERVICE_CODES)}")
for service in NEW_SERVICE_CODES:
    print(f"    • {service['code']}: {service['name']}")

print()
print(f"  ℹ️  Note: Registration to SSOT_INDEX.json deferred (needs governance approval)")
print()

results['task4'] = {
    'codes_identified': len(NEW_SERVICE_CODES),
    'codes': [s['code'] for s in NEW_SERVICE_CODES],
    'status': 'DOCUMENTED',
}

# ============================================================================
# SUMMARY
# ============================================================================

print("=" * 80)
print("📊 PHASE 1 QUICK CLEANUP - SUMMARY")
print("=" * 80)
print()

print("✅ Task 1: Removed {} UNKNOWN_PAGE duplicates".format(results['task1']['removed']))
print("✅ Task 2: Removed {} duplicate traces".format(results['task2']['removed']))
print("✅ Task 3: Unified {} surface formats".format(results['task3']['total']))
print("✅ Task 4: Documented {} service codes".format(results['task4']['codes_identified']))
print()

total_cleaned = results['task1']['removed'] + results['task2']['removed'] + results['task3']['total']

print(f"🎯 Total Cleanup Impact:")
print(f"  • Entries removed: {results['task1']['removed'] + results['task2']['removed']}")
print(f"  • Entries updated: {results['task3']['total']}")
print(f"  • Total affected: {total_cleaned}")
print()

# Save results
results_summary = {
    'timestamp': datetime.now().isoformat(),
    'phase': 'Phase 1 - Quick Cleanup',
    'tasks_executed': 4,
    'results': results,
    'total_impact': total_cleaned,
}

with open('reports/phase1_quick_cleanup_results.json', 'w', encoding='utf-8') as f:
    json.dump(results_summary, f, ensure_ascii=False, indent=2)

print(f"💾 Results saved: reports/phase1_quick_cleanup_results.json")
print()

print("=" * 80)
print(f"✅ Phase 1 Quick Cleanup Complete!")
print(f"⏰ Finished at: {datetime.now().isoformat()}")
print("=" * 80)

