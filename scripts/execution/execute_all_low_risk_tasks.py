#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Execute ALL Low Risk Tasks - Complete Closure
==============================================

Low Risk Tasks:
1. DSH: Fill remaining 26 surface IDs (4.8%)
2. Other services: Identify and fix similar issues
"""

import pandas as pd
import sys
import json
from datetime import datetime

if sys.stdout.encoding != 'utf-8':
    sys.stdout.reconfigure(encoding='utf-8')

print("=" * 80)
print("🎯 EXECUTE ALL LOW RISK TASKS - COMPLETE CLOSURE")
print("=" * 80)
print(f"⏰ Started at: {datetime.now().isoformat()}")
print()

# Load Master_OPERATIONS
print("📂 Loading Master_OPERATIONS...")
df = pd.read_csv(
    'registry/master-ops/Master_OPERATIONS_UNIVERSE_normalized.csv',
    encoding='utf-8-sig'
)
print(f"  ✅ Loaded {len(df)} operations")
print()

# ============================================================================
# TASK 1: Complete DSH Surface IDs (26 remaining)
# ============================================================================

print("🔧 [TASK 1] Completing DSH Surface IDs (26 remaining)...")
print("-" * 80)

dsh_missing = df[(df['service_code'] == 'DSH') & (df['surface_id'].isna())].copy()
print(f"  • DSH operations without surface: {len(dsh_missing)}")
print()

if len(dsh_missing) > 0:
    print("  Analyzing remaining 26 operations:")
    
    enriched_dsh = 0
    
    for idx, row in dsh_missing.iterrows():
        op_uid = row['op_uid']
        path = str(row['path_or_route']).lower()
        
        assigned_surface = None
        reason = ""
        
        # User/Rewards patterns
        if any(kw in path for kw in ['/rewards/', '/cancel-reasons', '/quotes']):
            assigned_surface = 'APP-USER'
            reason = "User-facing generic endpoint"
        
        # Shein (remaining)
        elif '/shein/' in path:
            assigned_surface = 'APP-PARTNER'
            reason = "Shein integration (partner)"
        
        # Subscriptions (verify endpoint)
        elif '/subscriptions/' in path and '/verify' in path:
            assigned_surface = 'SYSTEM'
            reason = "System verification endpoint"
        
        # Thwani/metrics (internal)
        elif any(kw in path for kw in ['/thwani/', '/metrics', '/inbound/']):
            assigned_surface = 'SYSTEM'
            reason = "Internal/System endpoint"
        
        # Generic orders/categories
        elif '/orders' in path and '/partner' not in path and '/captain' not in path:
            assigned_surface = 'APP-USER'
            reason = "Generic orders (user)"
        
        elif '/categories' in path:
            assigned_surface = 'APP-USER'
            reason = "Categories browsing (user)"
        
        # Families
        elif '/families' in path:
            assigned_surface = 'APP-USER'
            reason = "Families feature (user)"
        
        # Default: mark as SHARED if generic
        elif any(kw in path for kw in ['/api/dls/', '/dls/']):
            if not any(kw in path for kw in ['/admin/', '/ops/', '/fleet/']):
                assigned_surface = 'SHARED'
                reason = "Generic DLS endpoint (shared)"
        
        if assigned_surface:
            df.at[idx, 'surface_id'] = assigned_surface
            enriched_dsh += 1
            print(f"    ✅ {op_uid:<50} → {assigned_surface:<12} | {reason}")
    
    print()
    print(f"  ✅ DSH: Enriched {enriched_dsh} operations")
    print()

# ============================================================================
# TASK 2: Check other services for similar issues
# ============================================================================

print("🔧 [TASK 2] Checking other services for missing surfaces...")
print("-" * 80)

all_services = df['service_code'].unique()
print(f"  Total services: {len(all_services)}")
print()

services_missing_surfaces = {}

for service in all_services:
    if pd.isna(service):
        continue
    
    service_ops = df[df['service_code'] == service]
    missing = service_ops['surface_id'].isna().sum()
    
    if missing > 0:
        services_missing_surfaces[service] = missing

print("  Services with missing surface_ids:")
for service, count in sorted(services_missing_surfaces.items(), key=lambda x: x[1], reverse=True):
    print(f"    • {service}: {count} operations")

print()

# Apply quick fixes for other services
total_other_enriched = 0

for service in services_missing_surfaces.keys():
    if service == 'DSH':
        continue  # Already handled
    
    service_missing = df[(df['service_code'] == service) & (df['surface_id'].isna())]
    
    for idx, row in service_missing.iterrows():
        path = str(row['path_or_route']).lower()
        op_uid = str(row['op_uid']).upper()
        
        assigned = None
        
        # Universal patterns
        if 'user:route:' in op_uid or 'app-user' in path:
            assigned = 'APP-USER'
        elif 'partner:route:' in op_uid or '/partner/' in path:
            assigned = 'APP-PARTNER'
        elif 'captain:route:' in op_uid or '/captain/' in path:
            assigned = 'APP-CAPTAIN'
        elif 'field:route:' in op_uid or '/field/' in path:
            assigned = 'APP-FIELD'
        elif any(kw in path for kw in ['/admin/', 'dash-', 'dashboard']):
            assigned = 'DASH-ADMIN'
        elif 'route:' in op_uid:
            # Generic route - try to infer from service
            if service == 'AMN':
                assigned = 'APP-USER'  # AMN is mostly user-facing
            elif service == 'KNZ':
                assigned = 'APP-USER'
            elif service == 'WLT':
                assigned = 'SHARED'  # Wallet is used by all
        
        if assigned:
            df.at[idx, 'surface_id'] = assigned
            total_other_enriched += 1

print(f"  ✅ Other services: Enriched {total_other_enriched} operations")
print()

# ============================================================================
# FINAL VALIDATION
# ============================================================================

print("🔍 Final Validation...")
print("-" * 80)

total_ops = len(df)
total_with_surface = len(df[df['surface_id'].notna()])
total_missing = len(df[df['surface_id'].isna()])

print(f"  • Total operations: {total_ops}")
print(f"  • With surface_id: {total_with_surface} ({total_with_surface/total_ops*100:.1f}%)")
print(f"  • Missing surface_id: {total_missing} ({total_missing/total_ops*100:.1f}%)")
print()

# DSH specific
dsh_total = len(df[df['service_code'] == 'DSH'])
dsh_with_surface = len(df[(df['service_code'] == 'DSH') & (df['surface_id'].notna())])
dsh_missing = len(df[(df['service_code'] == 'DSH') & (df['surface_id'].isna())])

print(f"  DSH specifically:")
print(f"    • Total: {dsh_total}")
print(f"    • With surface: {dsh_with_surface} ({dsh_with_surface/dsh_total*100:.1f}%)")
print(f"    • Missing: {dsh_missing} ({dsh_missing/dsh_total*100:.1f}%)")
print()

# Save
total_enriched = enriched_dsh + total_other_enriched

if total_enriched > 0:
    print("💾 Saving enriched file...")
    df.to_csv(
        'registry/master-ops/Master_OPERATIONS_UNIVERSE_normalized.csv',
        index=False,
        encoding='utf-8-sig'
    )
    print("  ✅ Saved")
    print()

# Summary
print("=" * 80)
print("📊 ALL LOW RISK TASKS SUMMARY")
print("=" * 80)
print(f"✅ DSH enriched: {enriched_dsh} operations")
print(f"✅ Other services enriched: {total_other_enriched} operations")
print(f"✅ Total enriched: {total_enriched} operations")
print()
print(f"🎯 Overall surface coverage: {total_with_surface/total_ops*100:.1f}%")
print(f"🎯 DSH surface coverage: {dsh_with_surface/dsh_total*100:.1f}%")
print(f"⏰ Finished at: {datetime.now().isoformat()}")
print("=" * 80)

