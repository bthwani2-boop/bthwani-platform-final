#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Analyze remaining screens without RelatedService or Role
"""

import pandas as pd
import sys

if sys.stdout.encoding != 'utf-8':
    sys.stdout.reconfigure(encoding='utf-8')

print("=" * 80)
print("🔍 Analysis of Remaining Screens")
print("=" * 80)
print()

# Load Master_SCREENS
df = pd.read_csv(
    'registry/master-ops/Master_SCREENS_CATALOG.csv',
    encoding='utf-8-sig'
)

# Screens without RelatedService
empty_service = df[df['RelatedService'].isna()]
print(f"📊 Screens without RelatedService: {len(empty_service)}")
print()

print("Sample (first 30):")
print("-" * 80)
for idx, row in empty_service.head(30).iterrows():
    screen_id = row['ScreenId']
    surface_id = str(row['SurfaceId']) if pd.notna(row['SurfaceId']) else 'N/A'
    endpoint = str(row['MainEndpoint'])[:50] if pd.notna(row['MainEndpoint']) else 'N/A'
    print(f"{screen_id:<45} | {surface_id:<15} | {endpoint}")

print()
print("=" * 80)

# Screens without Role
empty_role = df[df['Role'].isna()]
print(f"📊 Screens without Role: {len(empty_role)}")
print()

print("Sample (first 30):")
print("-" * 80)
for idx, row in empty_role.head(30).iterrows():
    screen_id = row['ScreenId']
    surface_id = str(row['SurfaceId']) if pd.notna(row['SurfaceId']) else 'N/A'
    print(f"{screen_id:<45} | {surface_id:<15}")

print()
print("=" * 80)

# Categorize by patterns
print("📊 Categorization by Screen Type:")
print()

# Common patterns
patterns = {
    'Auth': ['LOGIN', 'VERIFY', 'SIGNUP', 'ONBOARDING', 'SPLASH'],
    'Profile': ['PROFILE', 'SETTINGS', 'ACCOUNT'],
    'General': ['HOME', 'DASHBOARD', 'NOTIFICATIONS', 'HELP', 'SUPPORT', 'ABOUT'],
    'Navigation': ['MENU', 'TABS', 'DRAWER'],
    'Finance': ['WALLET', 'PAYMENT', 'TRANSACTION', 'SETTLEMENT', 'EARNING'],
    'Orders': ['ORDER', 'BOOKING', 'TRIP', 'REQUEST'],
    'Unknown': [],
}

categorized = {k: [] for k in patterns.keys()}

for idx, row in empty_service.iterrows():
    screen_id = row['ScreenId'].upper()
    
    categorized_flag = False
    for category, keywords in patterns.items():
        if category == 'Unknown':
            continue
        for keyword in keywords:
            if keyword in screen_id:
                categorized[category].append(row['ScreenId'])
                categorized_flag = True
                break
        if categorized_flag:
            break
    
    if not categorized_flag:
        categorized['Unknown'].append(row['ScreenId'])

for category, screens in categorized.items():
    if screens:
        print(f"\n{category}: {len(screens)} screens")
        for screen in screens[:5]:
            print(f"  • {screen}")
        if len(screens) > 5:
            print(f"  ... and {len(screens) - 5} more")

print()
print("=" * 80)

