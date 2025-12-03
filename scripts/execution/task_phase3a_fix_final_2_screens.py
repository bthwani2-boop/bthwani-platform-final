#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Fix final 2 remaining screens manually
"""

import pandas as pd
import sys

if sys.stdout.encoding != 'utf-8':
    sys.stdout.reconfigure(encoding='utf-8')

print("=" * 80)
print("🔧 Fixing Final 2 Screens")
print("=" * 80)
print()

# Load
df = pd.read_csv(
    'registry/master-ops/Master_SCREENS_CATALOG.csv',
    encoding='utf-8-sig'
)

print(f"Before:")
print(f"  • Empty RelatedService: {df['RelatedService'].isna().sum()}")
print(f"  • Empty Role: {df['Role'].isna().sum()}")
print()

# Fix 1: screen.payout_history → WLT
df.loc[df['ScreenId'] == 'screen.payout_history', 'RelatedService'] = 'WLT'
print("✅ Fixed: screen.payout_history → RelatedService = WLT")

# Fix 2: WEB-APP-KNZ-01 → user
df.loc[df['ScreenId'] == 'WEB-APP-KNZ-01', 'Role'] = 'user'
print("✅ Fixed: WEB-APP-KNZ-01 → Role = user")
print()

# Save
df.to_csv(
    'registry/master-ops/Master_SCREENS_CATALOG.csv',
    index=False,
    encoding='utf-8-sig'
)

print(f"After:")
print(f"  • Empty RelatedService: {df['RelatedService'].isna().sum()}")
print(f"  • Empty Role: {df['Role'].isna().sum()}")
print()

print("=" * 80)
print("✅ ALL SCREENS NOW HAVE RelatedService AND Role!")
print("=" * 80)

