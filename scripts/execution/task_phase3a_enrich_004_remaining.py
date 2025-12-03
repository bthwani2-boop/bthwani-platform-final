#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
TASK-ENRICH-004: Enrich remaining screens (316 + 37)
====================================================

Advanced enrichment for remaining screens:
- Auth/Profile/General screens → RelatedService = 'SHARED' or specific service
- Task-specific screens → Infer from deeper context
- UNKNOWN_PAGE screens → Mark for cleanup or assign generic values
"""

import pandas as pd
import sys
import re
from datetime import datetime

if sys.stdout.encoding != 'utf-8':
    sys.stdout.reconfigure(encoding='utf-8')

print("=" * 80)
print("🔧 TASK-ENRICH-004: Enrich Remaining Screens")
print("=" * 80)
print(f"⏰ Started at: {datetime.now().isoformat()}")
print()

# Load Master_SCREENS
df = pd.read_csv(
    'registry/master-ops/Master_SCREENS_CATALOG.csv',
    encoding='utf-8-sig'
)

# Initial state
empty_service_before = df['RelatedService'].isna().sum()
empty_role_before = df['Role'].isna().sum()

print(f"📊 Initial State:")
print(f"  • Empty RelatedService: {empty_service_before}")
print(f"  • Empty Role: {empty_role_before}")
print()

# Advanced service inference
def infer_service_advanced(screen_id, surface_id, screen_title):
    """Advanced service inference for remaining screens."""
    
    text = f"{screen_id} {surface_id} {screen_title}".upper()
    
    # Specific patterns for remaining screens
    
    # Field agent screens
    if 'APP-FIELD' in text or 'APP_FIELD' in text:
        if 'TASK' in text:
            return 'DSH'  # Field tasks are usually DSH-related
        if 'PARTNER' in text:
            return 'DSH'  # Partner management is DSH
        if 'STATS' in text or 'ANALYTICS' in text:
            return 'MULTIPLE'  # Stats screens use multiple services
        # Generic field screens
        return 'SHARED'
    
    # User screens - more specific
    if 'APP-USER' in text or 'APP_USER' in text:
        if 'ADDRESS' in text:
            return 'MULTIPLE'  # Addresses used by multiple services
        if 'NOTIFICATION' in text:
            return 'SHARED'  # Notifications are shared
        if 'SUPPORT' in text:
            return 'SHARED'  # Support is shared
        # Generic user screens
        return 'SHARED'
    
    # Captain screens
    if 'APP-CAPTAIN' in text or 'APP_CAPTAIN' in text:
        return 'SHARED'
    
    # Partner screens
    if 'APP-PARTNER' in text or 'APP_PARTNER' in text:
        return 'SHARED'
    
    # Dashboard screens
    if 'DASH-' in text:
        return 'MULTIPLE'
    
    # Website/Webapp
    if 'WEBSITE' in text or 'WEBAPP' in text:
        return 'SHARED'
    
    # Generic screens
    if any(kw in text for kw in ['LOGIN', 'VERIFY', 'ONBOARDING', 'SPLASH']):
        return 'SHARED'  # Auth screens are shared
    
    if any(kw in text for kw in ['PROFILE', 'SETTINGS', 'ACCOUNT']):
        return 'SHARED'  # Profile screens are shared
    
    if any(kw in text for kw in ['HOME', 'MENU', 'TABS', 'DRAWER']):
        return 'SHARED'  # Navigation screens are shared
    
    if 'EARNING' in text:
        return 'WLT'  # Earnings are wallet-related
    
    # UNKNOWN_PAGE
    if 'UNKNOWN' in text:
        return 'UNKNOWN'  # Mark as UNKNOWN for cleanup
    
    return None

# Advanced role inference
def infer_role_advanced(screen_id, surface_id):
    """Advanced role inference for remaining screens."""
    
    text = f"{screen_id} {surface_id}".upper()
    
    # UNKNOWN_PAGE screens
    if 'UNKNOWN' in text:
        return 'unknown'  # Mark for cleanup
    
    # If we still can't determine, return None
    return None

# Apply enrichment for RelatedService
service_enriched = 0
for idx in df[df['RelatedService'].isna()].index:
    screen_id = str(df.at[idx, 'ScreenId'])
    surface_id = str(df.at[idx, 'SurfaceId']) if pd.notna(df.at[idx, 'SurfaceId']) else ''
    screen_title = str(df.at[idx, 'ScreenTitle']) if pd.notna(df.at[idx, 'ScreenTitle']) else ''
    
    service = infer_service_advanced(screen_id, surface_id, screen_title)
    
    if service:
        df.at[idx, 'RelatedService'] = service
        service_enriched += 1

# Apply enrichment for Role
role_enriched = 0
for idx in df[df['Role'].isna()].index:
    screen_id = str(df.at[idx, 'ScreenId'])
    surface_id = str(df.at[idx, 'SurfaceId']) if pd.notna(df.at[idx, 'SurfaceId']) else ''
    
    role = infer_role_advanced(screen_id, surface_id)
    
    if role:
        df.at[idx, 'Role'] = role
        role_enriched += 1

# Final state
empty_service_after = df['RelatedService'].isna().sum()
empty_role_after = df['Role'].isna().sum()

print(f"✅ Enrichment Complete:")
print(f"  • RelatedService enriched: {service_enriched}")
print(f"  • Role enriched: {role_enriched}")
print()

print(f"🔍 Validation:")
print(f"  • RelatedService - Before: {empty_service_before} | After: {empty_service_after} | Reduction: {empty_service_before - empty_service_after}")
print(f"  • Role - Before: {empty_role_before} | After: {empty_role_after} | Reduction: {empty_role_before - empty_role_after}")
print()

# Distribution of new values
if service_enriched > 0:
    new_services = df[df['RelatedService'].isin(['SHARED', 'MULTIPLE', 'UNKNOWN'])]
    print(f"📊 New Service Values:")
    print(f"  • SHARED: {len(new_services[new_services['RelatedService'] == 'SHARED'])}")
    print(f"  • MULTIPLE: {len(new_services[new_services['RelatedService'] == 'MULTIPLE'])}")
    print(f"  • UNKNOWN: {len(new_services[new_services['RelatedService'] == 'UNKNOWN'])}")
    print()

# Save
if service_enriched > 0 or role_enriched > 0:
    print("💾 Saving enriched file...")
    df.to_csv(
        'registry/master-ops/Master_SCREENS_CATALOG.csv',
        index=False,
        encoding='utf-8-sig'
    )
    print("  ✅ Saved")
    print()
else:
    print("⚠️  No enrichment performed!")

# Summary
print("=" * 80)
print("📊 TASK-ENRICH-004 SUMMARY")
print("=" * 80)
print(f"✅ RelatedService: Enriched {service_enriched} screens")
print(f"✅ Role: Enriched {role_enriched} screens")
print(f"🔍 Remaining empty RelatedService: {empty_service_after}")
print(f"🔍 Remaining empty Role: {empty_role_after}")
print(f"⏰ Finished at: {datetime.now().isoformat()}")
print("=" * 80)

