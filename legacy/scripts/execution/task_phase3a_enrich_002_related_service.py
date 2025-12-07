#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
TASK-ENRICH-002: Enrich 1,088 screens missing RelatedService
============================================================

Safe enrichment script - fills empty RelatedService fields only.
Strategy: Infer from screen name, SurfaceId, and MainEndpoint.
No overwrites, no deletes, full validation.
"""

import pandas as pd
import sys
import re
from datetime import datetime

# Set UTF-8 encoding
if sys.stdout.encoding != 'utf-8':
    sys.stdout.reconfigure(encoding='utf-8')

print("=" * 80)
print("🔧 TASK-ENRICH-002: Enrich RelatedService")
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

# Identify empty RelatedService
empty_service = df['RelatedService'].isna()
print(f"📊 Analysis:")
print(f"  • Total screens: {len(df)}")
print(f"  • Empty RelatedService: {empty_service.sum()}")
print(f"  • Percentage: {empty_service.sum() / len(df) * 100:.1f}%")
print()

if empty_service.sum() == 0:
    print("✅ No empty RelatedService fields found!")
    sys.exit(0)

# Service keywords mapping
SERVICE_KEYWORDS = {
    'DSH': ['DSH', 'DLS', 'DELIVERY', 'ORDER', 'STORE', 'PRODUCT', 'CART', 'CHECKOUT', 'PARTNER', 'INVENTORY'],
    'AMN': ['AMN', 'TRIP', 'RIDE', 'CAPTAIN', 'DRIVER', 'TAXI'],
    'KNZ': ['KNZ', 'LISTING', 'MARKETPLACE', 'SELLER', 'BUYER'],
    'ARB': ['ARB', 'BOOKING', 'ESCROW', 'DISPUTE'],
    'WLT': ['WLT', 'WALLET', 'PAYMENT', 'TRANSACTION', 'BALANCE', 'SETTLEMENT'],
    'ESF': ['ESF', 'BLOOD', 'DONATION', 'MATCH', 'REQUEST'],
    'MRF': ['MRF', 'LOST', 'FOUND', 'CLAIM'],
    'KWD': ['KWD', 'KAWADER', 'JOB', 'APPLICATION', 'VACANCY'],
    'SND': ['SND', 'SERVICE', 'PROVIDER', 'REQUEST'],
    'HR': ['HR', 'EMPLOYEE', 'PAYROLL', 'SHIFT', 'ATTENDANCE'],
    'FIN': ['FIN', 'FINANCE', 'ACCOUNTING', 'LEDGER', 'JOURNAL'],
}

# Enrichment strategy
print("🔧 Enrichment Strategy:")
print("  1. Extract from ScreenId (e.g., 'APP_USER_DSHCATEGORIESSCREEN' → 'DSH')")
print("  2. Match against service keywords")
print("  3. Check MainEndpoint for service hints")
print("  4. Use SurfaceId patterns")
print()

def infer_service(screen_id, surface_id, main_endpoint):
    """Infer service from screen metadata."""
    
    # Combine all text for analysis
    text = f"{screen_id} {surface_id} {main_endpoint}".upper()
    
    # Check for direct service mentions in ScreenId
    for service, keywords in SERVICE_KEYWORDS.items():
        for keyword in keywords:
            if keyword in text:
                return service
    
    # Special cases based on screen patterns
    if 'CAPTAIN' in text and 'TRIP' in text:
        return 'AMN'
    if 'CAPTAIN' in text and ('ORDER' in text or 'DELIVERY' in text):
        return 'DSH'
    if 'PARTNER' in text and ('STORE' in text or 'PRODUCT' in text):
        return 'DSH'
    if 'FIELD' in text and 'PARTNER' in text:
        return 'DSH'
    
    # Dashboard screens - return 'MULTIPLE' if unclear
    if 'DASH' in text and not any(kw in text for kws in SERVICE_KEYWORDS.values() for kw in kws):
        return 'MULTIPLE'
    
    # Return None if can't determine
    return None

# Apply enrichment
enriched_count = 0
service_counts = {}

for idx in df[empty_service].index:
    screen_id = str(df.at[idx, 'ScreenId'])
    surface_id = str(df.at[idx, 'SurfaceId']) if pd.notna(df.at[idx, 'SurfaceId']) else ''
    main_endpoint = str(df.at[idx, 'MainEndpoint']) if pd.notna(df.at[idx, 'MainEndpoint']) else ''
    
    service = infer_service(screen_id, surface_id, main_endpoint)
    
    if service:
        df.at[idx, 'RelatedService'] = service
        enriched_count += 1
        service_counts[service] = service_counts.get(service, 0) + 1

print(f"✅ Enrichment Complete:")
print(f"  • Enriched: {enriched_count} screens")
print(f"  • Remaining empty: {df['RelatedService'].isna().sum()}")
print()

print(f"📊 Services assigned:")
for service, count in sorted(service_counts.items(), key=lambda x: x[1], reverse=True):
    print(f"  • {service}: {count} screens")
print()

# Validation
print("🔍 Validation:")
new_empty = df['RelatedService'].isna().sum()
print(f"  • Empty RelatedService before: {empty_service.sum()}")
print(f"  • Empty RelatedService after: {new_empty}")
print(f"  • Reduction: {empty_service.sum() - new_empty}")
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
print("📊 TASK-ENRICH-002 SUMMARY")
print("=" * 80)
print(f"✅ Successfully enriched {enriched_count} screens")
print(f"⏰ Finished at: {datetime.now().isoformat()}")
print("=" * 80)

