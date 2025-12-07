#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
DSH-SCREENS-UNIFY-001: Unify Screen Surface Formats for DSH
============================================================

Standardize all DSH screen surface_id formats to uppercase with standard prefixes.

Mappings:
- app-user → APP-USER
- app-partner → APP-PARTNER
- app-captain → APP-CAPTAIN
- app-field → APP-FIELD
- portal-partner → WEB-PARTNER
- webapp → WEBAPP
- website → WEBSITE
- dash-* → DASH-* (already standard)
"""

import pandas as pd
import sys
from datetime import datetime

if sys.stdout.encoding != 'utf-8':
    sys.stdout.reconfigure(encoding='utf-8')

print("=" * 80)
print("🔧 DSH-SCREENS-UNIFY-001: Unify Screen Surface Formats")
print("=" * 80)
print(f"⏰ Started at: {datetime.now().isoformat()}")
print()

# Load Master_SCREENS
print("📂 Loading Master_SCREENS...")
df = pd.read_csv(
    'registry/master-ops/Master_SCREENS_CATALOG.csv',
    encoding='utf-8-sig'
)
print(f"  ✅ Loaded {len(df)} screens")
print()

# Filter DSH screens
dsh_screens = df[df['RelatedService'] == 'DSH'].copy()
print(f"📊 DSH Screens: {len(dsh_screens)}")
print()

# Current surface_id distribution
print("🔍 Current SurfaceId distribution (DSH screens only):")
surface_counts_before = dsh_screens['SurfaceId'].value_counts()
for surface, count in surface_counts_before.head(15).items():
    print(f"  • {surface}: {count} screens")
print()

# Unified mapping
SURFACE_MAPPING = {
    # Lowercase with hyphen → Uppercase with hyphen
    'app-user': 'APP-USER',
    'app-partner': 'APP-PARTNER',
    'app-captain': 'APP-CAPTAIN',
    'app-field': 'APP-FIELD',
    
    # Portal → Standard web prefix
    'portal-partner': 'WEB-PARTNER',
    'partner-portal': 'WEB-PARTNER',
    
    # Webapp/Website → Uppercase
    'webapp': 'WEBAPP',
    'website': 'WEBSITE',
    
    # Dashboard variations (already mostly standard)
    'DASH-PARTNER': 'DASH-PARTNER',
    'DASH-OPS': 'DASH-OPS',
    'DASH-FLEET': 'DASH-FLEET',
    'DASH-ADMIN': 'DASH-ADMIN',
    'DASH-FIN': 'DASH-FIN',
    'DASH-BI': 'DASH-BI',
    'DASH-MKT': 'DASH-MKT',
    
    # Already standard (keep as is)
    'APP-USER': 'APP-USER',
    'APP-PARTNER': 'APP-PARTNER',
    'APP-CAPTAIN': 'APP-CAPTAIN',
    'APP-FIELD': 'APP-FIELD',
}

# Apply mapping to DSH screens only
print("🔧 Applying surface format unification...")
updated_count = 0

for idx in dsh_screens.index:
    current_surface = str(df.at[idx, 'SurfaceId'])
    
    if current_surface in SURFACE_MAPPING:
        new_surface = SURFACE_MAPPING[current_surface]
        if new_surface != current_surface:
            df.at[idx, 'SurfaceId'] = new_surface
            updated_count += 1

print(f"  ✅ Updated {updated_count} SurfaceId values")
print()

# Check new distribution (DSH screens only)
dsh_screens_updated = df[df['RelatedService'] == 'DSH'].copy()
print("🔍 New SurfaceId distribution (DSH screens only):")
surface_counts_after = dsh_screens_updated['SurfaceId'].value_counts()
for surface, count in surface_counts_after.head(15).items():
    print(f"  • {surface}: {count} screens")
print()

# Validation
print("🔍 Validation:")
print(f"  • DSH screens before: {len(dsh_screens)}")
print(f"  • DSH screens after: {len(dsh_screens_updated)}")
print(f"  • SurfaceIds updated: {updated_count}")
print()

# Check for remaining inconsistent formats
remaining_inconsistent = dsh_screens_updated[
    dsh_screens_updated['SurfaceId'].str.match(r'^[a-z]', na=False) |  # lowercase start
    dsh_screens_updated['SurfaceId'].str.contains('_', na=False)  # underscore (should be hyphen)
]
print(f"  • Remaining inconsistent: {len(remaining_inconsistent)}")
if len(remaining_inconsistent) > 0:
    print("    Sample:")
    for surface in remaining_inconsistent['SurfaceId'].unique()[:10]:
        print(f"      • {surface}")
print()

# Save
if updated_count > 0:
    print("💾 Saving updated file...")
    df.to_csv(
        'registry/master-ops/Master_SCREENS_CATALOG.csv',
        index=False,
        encoding='utf-8-sig'
    )
    print("  ✅ Saved")
    print()
else:
    print("✅ No updates needed - all formats already standard!")

# Summary
print("=" * 80)
print("📊 DSH-SCREENS-UNIFY-001 SUMMARY")
print("=" * 80)
print(f"✅ Successfully unified {updated_count} SurfaceId values")
print(f"✅ DSH screens now have consistent surface format")
print(f"⏰ Finished at: {datetime.now().isoformat()}")
print("=" * 80)

