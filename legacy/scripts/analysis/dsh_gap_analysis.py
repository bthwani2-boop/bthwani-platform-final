#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""DSH Gap Analysis: Backend (199) vs Master (543)"""

import pandas as pd
import json
import sys

if sys.stdout.encoding != 'utf-8':
    sys.stdout.reconfigure(encoding='utf-8')

print("=" * 80)
print("🔍 DSH GAP ANALYSIS")
print("=" * 80)
print()

# Load Master_OPERATIONS
df = pd.read_csv('registry/master-ops/Master_OPERATIONS_UNIVERSE_normalized.csv', encoding='utf-8-sig')
dsh = df[df['service_code'] == 'DSH']

print(f"DSH Operations in Master: {len(dsh)}")
print()

print("By op_type:")
print(dsh['op_type'].value_counts())
print()

print("By is_from_code:")
print(dsh['is_from_code'].value_counts())
print()

print("By http_method (top 10):")
print(dsh['http_method'].value_counts().head(10))
print()

print("By surface_id (after fix):")
print(dsh['surface_id'].value_counts().head(10))
print()

# Load backend analysis
with open('reports/dsh_backend_controllers_deep_analysis.json', 'r', encoding='utf-8') as f:
    backend_data = json.load(f)

print(f"DSH Endpoints in Backend: {backend_data['total_endpoints']}")
print()

print("=" * 80)
print(f"Gap: {len(dsh)} (Master) - {backend_data['total_endpoints']} (Backend) = {len(dsh) - backend_data['total_endpoints']}")
print("=" * 80)

