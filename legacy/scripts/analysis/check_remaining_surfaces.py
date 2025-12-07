#!/usr/bin/env python3
import pandas as pd

ops = pd.read_csv('registry/master-ops/Master_OPERATIONS_UNIVERSE_normalized.csv', encoding='utf-8-sig')
screens = pd.read_csv('registry/master-ops/Master_SCREENS_CATALOG.csv', encoding='utf-8-sig')

# Get lowercase surfaces in ops
ops_lower = ops[ops['surface_id'].astype(str).str.match(r'^[a-z]', na=False)]
print(f"🔍 Lowercase surfaces in Operations ({len(ops_lower)}):")
for surf in ops_lower['surface_id'].unique():
    count = len(ops[ops['surface_id'] == surf])
    services = ops[ops['surface_id'] == surf]['service_code'].unique()[:3]
    print(f"  • {surf}: {count} ops | Services: {list(services)}")

print()

# Get lowercase surfaces in screens
screens_lower = screens[screens['SurfaceId'].astype(str).str.match(r'^[a-z]', na=False)]
print(f"🔍 Lowercase surfaces in Screens ({len(screens_lower)}):")
for surf in screens_lower['SurfaceId'].unique():
    count = len(screens[screens['SurfaceId'] == surf])
    services = screens[screens['SurfaceId'] == surf]['RelatedService'].unique()[:3]
    print(f"  • {surf}: {count} screens | Services: {list(services)}")

