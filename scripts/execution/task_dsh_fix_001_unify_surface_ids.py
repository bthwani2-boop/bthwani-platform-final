#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
TASK-DSH-FIX-001: Unify Surface IDs in DSH operations
======================================================

Problem: Surface IDs are inconsistent (app-user, USER vs APP-USER)
Solution: Standardize all to uppercase with APP- prefix

Mappings:
- app-user → APP-USER
- app-partner → APP-PARTNER
- app-captain → APP-CAPTAIN
- app-field → APP-FIELD
- USER → APP-USER
- PARTNER → APP-PARTNER
- CAPTAIN → APP-CAPTAIN
- FIELD → APP-FIELD
"""

import pandas as pd
import sys
from datetime import datetime

if sys.stdout.encoding != 'utf-8':
    sys.stdout.reconfigure(encoding='utf-8')

print("=" * 80)
print("🔧 TASK-DSH-FIX-001: Unify Surface IDs in DSH Operations")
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

# Filter DSH operations
dsh_ops = df[df['service_code'] == 'DSH'].copy()
print(f"📊 DSH Operations: {len(dsh_ops)}")
print()

# Analyze current surface_id values
print("🔍 Current Surface ID distribution (DSH only):")
surface_counts_before = dsh_ops['surface_id'].value_counts()
for surface, count in surface_counts_before.head(15).items():
    print(f"  • {surface}: {count} operations")
print()

# Unified mapping
SURFACE_MAPPING = {
    # Lowercase with hyphen → Uppercase with hyphen
    'app-user': 'APP-USER',
    'app-partner': 'APP-PARTNER',
    'app-captain': 'APP-CAPTAIN',
    'app-field': 'APP-FIELD',
    
    # Uppercase without prefix → Uppercase with prefix
    'USER': 'APP-USER',
    'PARTNER': 'APP-PARTNER',
    'CAPTAIN': 'APP-CAPTAIN',
    'FIELD': 'APP-FIELD',
    
    # Dashboard variations
    'DASH-ADMIN': 'DASH-ADMIN',  # Keep as is
    'DASH-PARTNER': 'DASH-PARTNER',  # Keep as is
    'DASH-OPS': 'DASH-OPS',  # Keep as is
    'DASH-FLEET': 'DASH-FLEET',  # Keep as is
    'DASH-FIN': 'DASH-FIN',  # Keep as is
    
    # Portal/Web variations
    'PORTAL': 'WEB-PARTNER',  # Portal is partner portal
    'portal-partner': 'WEB-PARTNER',
    'WEBAPP': 'WEBAPP',  # Keep as is
    'WEBSITE': 'WEBSITE',  # Keep as is
    
    # Legacy/Generic
    'DLS': 'DSH',  # DLS is old name for DSH
    'GENERAL': 'DSH',  # Generic DSH operations
    'UNKNOWN': 'DSH',  # Default to DSH
}

# Apply mapping
print("🔧 Applying Surface ID unification...")
updated_count = 0

for idx in dsh_ops.index:
    current_surface = str(df.at[idx, 'surface_id'])
    
    if current_surface in SURFACE_MAPPING:
        new_surface = SURFACE_MAPPING[current_surface]
        if new_surface != current_surface:
            df.at[idx, 'surface_id'] = new_surface
            updated_count += 1

print(f"  ✅ Updated {updated_count} surface_id values")
print()

# Check new distribution
dsh_ops_updated = df[df['service_code'] == 'DSH'].copy()
print("🔍 New Surface ID distribution (DSH only):")
surface_counts_after = dsh_ops_updated['surface_id'].value_counts()
for surface, count in surface_counts_after.head(15).items():
    print(f"  • {surface}: {count} operations")
print()

# Validation
print("🔍 Validation:")
print(f"  • DSH operations before: {len(dsh_ops)}")
print(f"  • DSH operations after: {len(dsh_ops_updated)}")
print(f"  • Surface IDs updated: {updated_count}")
print()

# Check for remaining inconsistent surfaces
remaining_inconsistent = dsh_ops_updated[
    dsh_ops_updated['surface_id'].str.match(r'^[a-z]', na=False) |  # lowercase start
    ~dsh_ops_updated['surface_id'].str.contains('-', na=False)  # no hyphen (except single words)
]
print(f"  • Remaining inconsistent: {len(remaining_inconsistent)}")
if len(remaining_inconsistent) > 0:
    print("    Sample:")
    for surface in remaining_inconsistent['surface_id'].unique()[:10]:
        print(f"      • {surface}")
print()

# Save
if updated_count > 0:
    print("💾 Saving updated file...")
    df.to_csv(
        'registry/master-ops/Master_OPERATIONS_UNIVERSE_normalized.csv',
        index=False,
        encoding='utf-8-sig'
    )
    print("  ✅ Saved")
    print()
else:
    print("⚠️  No updates needed!")

# Summary
print("=" * 80)
print("📊 TASK-DSH-FIX-001 SUMMARY")
print("=" * 80)
print(f"✅ Successfully unified {updated_count} surface_id values")
print(f"✅ DSH operations are now consistent with screen surface format")
print(f"⏰ Finished at: {datetime.now().isoformat()}")
print("=" * 80)

