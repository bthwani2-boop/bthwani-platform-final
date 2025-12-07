#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
DSH GAP-2: Analyze 498 Screens without Traces
==============================================

Deep analysis to determine:
1. Which screens NEED traces (operational screens)
2. Which screens are OK without traces (standalone/utility)
"""

import pandas as pd
import json
import sys
from datetime import datetime
from collections import defaultdict

if sys.stdout.encoding != 'utf-8':
    sys.stdout.reconfigure(encoding='utf-8')

print("=" * 80)
print("🔍 DSH GAP-2: Analyze Screens without Traces")
print("=" * 80)
print(f"⏰ Started at: {datetime.now().isoformat()}")
print()

# Load data
screens_df = pd.read_csv('registry/master-ops/Master_SCREENS_CATALOG.csv', encoding='utf-8-sig')
trace_df = pd.read_csv('registry/master-ops/Master_TRACEABILITY.csv', encoding='utf-8-sig')
ops_df = pd.read_csv('registry/master-ops/Master_OPERATIONS_UNIVERSE_normalized.csv', encoding='utf-8-sig')

# Get DSH data
dsh_screens = screens_df[screens_df['RelatedService'] == 'DSH']
dsh_ops = ops_df[ops_df['service_code'] == 'DSH']

# Get screens in traces
screens_in_traces = set(trace_df['ScreenId'].dropna())
dsh_screens_in_traces = set(dsh_screens['ScreenId']) & screens_in_traces

# Screens without traces
dsh_screens_without_traces = set(dsh_screens['ScreenId']) - dsh_screens_in_traces

print(f"📊 Initial Analysis:")
print(f"  • Total DSH screens: {len(dsh_screens)}")
print(f"  • Screens with traces: {len(dsh_screens_in_traces)}")
print(f"  • Screens without traces: {len(dsh_screens_without_traces)}")
print()

# Categorize screens by type
categories = {
    'list': [],  # List screens (likely need traces)
    'detail': [],  # Detail screens (likely need traces)
    'form': [],  # Form screens (create/edit - likely need traces)
    'dashboard': [],  # Dashboard screens (may need traces)
    'profile': [],  # Profile screens (standalone)
    'settings': [],  # Settings screens (standalone)
    'auth': [],  # Auth screens (standalone)
    'other': [],  # Other
}

keywords = {
    'list': ['list', 'index', 'browse', 'search'],
    'detail': ['detail', 'view', 'show', 'get'],
    'form': ['create', 'edit', 'update', 'add', 'new', 'form'],
    'dashboard': ['dashboard', 'home', 'main'],
    'profile': ['profile', 'account', 'me'],
    'settings': ['settings', 'config', 'preferences'],
    'auth': ['login', 'register', 'auth', 'signup', 'signin'],
}

screens_without_traces_df = dsh_screens[dsh_screens['ScreenId'].isin(dsh_screens_without_traces)]

for idx, row in screens_without_traces_df.iterrows():
    screen_id = row['ScreenId'].lower()
    categorized = False
    
    for cat, kws in keywords.items():
        if any(kw in screen_id for kw in kws):
            categories[cat].append(row['ScreenId'])
            categorized = True
            break
    
    if not categorized:
        categories['other'].append(row['ScreenId'])

print(f"📊 Categorization:")
for cat, screens in categories.items():
    if len(screens) > 0:
        print(f"  • {cat.upper()}: {len(screens)} screens")
        print(f"      Sample: {screens[:3]}")
print()

# Analysis by surface
surface_breakdown = screens_without_traces_df['SurfaceId'].value_counts()
print(f"📊 By Surface:")
for surface, count in surface_breakdown.items():
    print(f"  • {surface}: {count} screens")
print()

# Recommendation
print("=" * 80)
print("💡 RECOMMENDATIONS")
print("=" * 80)
print()

needs_traces = len(categories['list']) + len(categories['detail']) + len(categories['form'])
ok_without = len(categories['profile']) + len(categories['settings']) + len(categories['auth'])
review_needed = len(categories['dashboard']) + len(categories['other'])

print(f"  Category 1: NEEDS TRACES ({needs_traces} screens)")
print(f"    • List screens: {len(categories['list'])}")
print(f"    • Detail screens: {len(categories['detail'])}")
print(f"    • Form screens: {len(categories['form'])}")
print(f"    → Action: Create traces for these screens")
print()

print(f"  Category 2: OK WITHOUT TRACES ({ok_without} screens)")
print(f"    • Profile: {len(categories['profile'])}")
print(f"    • Settings: {len(categories['settings'])}")
print(f"    • Auth: {len(categories['auth'])}")
print(f"    → Action: Accept as standalone")
print()

print(f"  Category 3: REVIEW NEEDED ({review_needed} screens)")
print(f"    • Dashboard: {len(categories['dashboard'])}")
print(f"    • Other: {len(categories['other'])}")
print(f"    → Action: Manual review to decide")
print()

# Calculate impact
total_without = len(dsh_screens_without_traces)
acceptable = ok_without
real_gap = needs_traces + review_needed

print(f"  Impact Summary:")
print(f"    • Total screens without traces: {total_without}")
print(f"    • Acceptable (standalone): {acceptable} ({acceptable/total_without*100:.1f}%)")
print(f"    • Real gap (needs traces): {real_gap} ({real_gap/total_without*100:.1f}%)")
print()

results = {
    'timestamp': datetime.now().isoformat(),
    'gap': 'GAP-DSH-003',
    'total_screens_without_traces': int(total_without),
    'categorization': {k: len(v) for k, v in categories.items()},
    'needs_traces': int(needs_traces),
    'ok_without': int(ok_without),
    'review_needed': int(review_needed),
    'recommendation': {
        'category1_needs_traces': categories['list'] + categories['detail'] + categories['form'],
        'category2_ok_without': categories['profile'] + categories['settings'] + categories['auth'],
        'category3_review': categories['dashboard'] + categories['other'],
    }
}

with open('reports/dsh_gap2_screens_analysis_results.json', 'w', encoding='utf-8') as f:
    json.dump(results, f, ensure_ascii=False, indent=2)

print(f"💾 Full results saved: reports/dsh_gap2_screens_analysis_results.json")
print()

print("=" * 80)
print(f"✅ GAP-2 Analysis Complete!")
print(f"⏰ Finished at: {datetime.now().isoformat()}")
print("=" * 80)

