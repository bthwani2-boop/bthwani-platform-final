#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Show remaining 4 DSH operations without surface"""

import pandas as pd
import sys

if sys.stdout.encoding != 'utf-8':
    sys.stdout.reconfigure(encoding='utf-8')

df = pd.read_csv('registry/master-ops/Master_OPERATIONS_UNIVERSE_normalized.csv', encoding='utf-8-sig')
dsh_missing = df[(df['service_code'] == 'DSH') & (df['surface_id'].isna())]

print(f"DSH Operations without surface: {len(dsh_missing)}")
print()
print("Complete list:")
print("-" * 100)
print(f"{'#':<4} {'Op UID':<60} {'Method':<8} {'Path':<40}")
print("-" * 100)

for i, (idx, row) in enumerate(dsh_missing.iterrows(), 1):
    print(f"{i:<4} {row['op_uid']:<60} {row['http_method']:<8} {str(row['path_or_route'])[:40]}")

print()

