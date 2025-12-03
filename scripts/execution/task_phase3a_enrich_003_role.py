#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
TASK-ENRICH-003: Enrich 1,109 screens missing Role
=================================================

Safe enrichment script - fills empty Role fields only.
Strategy: Infer from SurfaceId prefix.
No overwrites, no deletes, full validation.
"""

import pandas as pd
import sys
from datetime import datetime

# Set UTF-8 encoding
if sys.stdout.encoding != 'utf-8':
    sys.stdout.reconfigure(encoding='utf-8')

print("=" * 80)
print("🔧 TASK-ENRICH-003: Enrich Role")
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

# Identify empty Role
empty_role = df['Role'].isna()
print(f"📊 Analysis:")
print(f"  • Total screens: {len(df)}")
print(f"  • Empty Role: {empty_role.sum()}")
print(f"  • Percentage: {empty_role.sum() / len(df) * 100:.1f}%")
print()

if empty_role.sum() == 0:
    print("✅ No empty Role fields found!")
    sys.exit(0)

# Role mapping based on Surface/ScreenId patterns
ROLE_PATTERNS = {
    'captain': ['CAPTAIN', 'DRIVER'],
    'partner': ['PARTNER', 'STORE', 'SELLER'],
    'user': ['USER', 'PASSENGER', 'CUSTOMER', 'CLIENT'],
    'field_agent': ['FIELD', 'AGENT'],
    'admin': ['ADMIN', 'DASH'],
    'support': ['SUPPORT', 'CRM'],
    'fleet': ['FLEET'],
    'ops': ['OPS'],
    'bi': ['BI', 'ANALYTICS'],
    'marketing': ['MKT', 'MARKETING'],
    'hr': ['HR'],
    'finance': ['FIN', 'FINANCE'],
}

# Enrichment strategy
print("🔧 Enrichment Strategy:")
print("  1. APP-CAPTAIN / CAPTAIN → 'captain'")
print("  2. APP-PARTNER / PARTNER → 'partner'")
print("  3. APP-USER / USER → 'user'")
print("  4. APP-FIELD / FIELD → 'field_agent'")
print("  5. DASH-* → 'admin'")
print("  6. Match against role keywords")
print()

def infer_role(screen_id, surface_id):
    """Infer role from screen metadata."""
    
    # Combine all text for analysis
    text = f"{screen_id} {surface_id}".upper()
    
    # Priority 1: Direct surface mappings
    if 'APP-CAPTAIN' in text or 'APP_CAPTAIN' in text:
        return 'captain'
    if 'APP-PARTNER' in text or 'APP_PARTNER' in text:
        return 'partner'
    if 'APP-USER' in text or 'APP_USER' in text:
        return 'user'
    if 'APP-FIELD' in text or 'APP_FIELD' in text:
        return 'field_agent'
    
    # Priority 2: Dashboard types
    if 'DASH-ADMIN' in text:
        return 'admin'
    if 'DASH-SUPPORT' in text or 'DASH-CRM' in text:
        return 'support'
    if 'DASH-FLEET' in text:
        return 'fleet'
    if 'DASH-OPS' in text:
        return 'ops'
    if 'DASH-BI' in text:
        return 'bi'
    if 'DASH-MKT' in text:
        return 'marketing'
    if 'DASH-HR' in text:
        return 'hr'
    if 'DASH-FIN' in text or 'DASH-FINANCE' in text:
        return 'finance'
    if 'DASH-PARTNER' in text:
        return 'partner'
    if 'DASH-' in text:
        return 'admin'  # Default for dashboards
    
    # Priority 3: Keyword matching
    for role, keywords in ROLE_PATTERNS.items():
        for keyword in keywords:
            if keyword in text:
                return role
    
    # Priority 4: Website/Webapp
    if 'WEBSITE' in text or 'WEBAPP' in text:
        return 'user'
    
    # Return None if can't determine
    return None

# Apply enrichment
enriched_count = 0
role_counts = {}

for idx in df[empty_role].index:
    screen_id = str(df.at[idx, 'ScreenId'])
    surface_id = str(df.at[idx, 'SurfaceId']) if pd.notna(df.at[idx, 'SurfaceId']) else ''
    
    role = infer_role(screen_id, surface_id)
    
    if role:
        df.at[idx, 'Role'] = role
        enriched_count += 1
        role_counts[role] = role_counts.get(role, 0) + 1

print(f"✅ Enrichment Complete:")
print(f"  • Enriched: {enriched_count} screens")
print(f"  • Remaining empty: {df['Role'].isna().sum()}")
print()

print(f"📊 Roles assigned:")
for role, count in sorted(role_counts.items(), key=lambda x: x[1], reverse=True):
    print(f"  • {role}: {count} screens")
print()

# Validation
print("🔍 Validation:")
new_empty = df['Role'].isna().sum()
print(f"  • Empty Role before: {empty_role.sum()}")
print(f"  • Empty Role after: {new_empty}")
print(f"  • Reduction: {empty_role.sum() - new_empty}")
print()

if enriched_count == 0:
    print("⚠️  No enrichment performed!")
    sys.exit(1)

# Save
print("💾 Saving enriched file...")
df.to_csv(
    'registry/master-ops/Master_SCREENS_CATALOG.csv',
    index=False,
    encoding='utf-8-sig'
)
print("  ✅ Saved")
print()

# Summary
print("=" * 80)
print("📊 TASK-ENRICH-003 SUMMARY")
print("=" * 80)
print(f"✅ Successfully enriched {enriched_count} screens")
print(f"⏰ Finished at: {datetime.now().isoformat()}")
print("=" * 80)

