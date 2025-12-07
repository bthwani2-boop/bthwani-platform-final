#!/usr/bin/env python3
import pandas as pd

df = pd.read_csv('registry/master-ops/Master_OPERATIONS_UNIVERSE_normalized.csv', encoding='utf-8-sig')
knz = df[df['service_code']=='KNZ']
other = knz[~knz['op_uid'].astype(str).str.startswith('KNZ:')]

print(f'KNZ operations without KNZ: prefix: {len(other)}')
print(f'\nSample (5):')
for i, row in other.head(5).iterrows():
    print(f"  {row['op_uid']}")
    print(f"    path: {row['path_or_route']}")
    print(f"    surface: {row['surface_id']}")
    print()

# Check if these are actually knz operations
knz_paths = other['path_or_route'].astype(str).str.contains('/knz/', case=False, na=False).sum()
print(f'Operations with /knz/ in path: {knz_paths}/{len(other)}')

