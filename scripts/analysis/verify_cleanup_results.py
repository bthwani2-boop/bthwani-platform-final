#!/usr/bin/env python3
import pandas as pd

screens = pd.read_csv('registry/master-ops/Master_SCREENS_CATALOG.csv', encoding='utf-8-sig')
traces = pd.read_csv('registry/master-ops/Master_TRACEABILITY.csv', encoding='utf-8-sig')
ops = pd.read_csv('registry/master-ops/Master_OPERATIONS_UNIVERSE_normalized.csv', encoding='utf-8-sig')

print(f"✅ Screens: {len(screens)}")
print(f"✅ Traces: {len(traces)}")
print(f"✅ Operations: {len(ops)}")
print()

unknown = len(screens[screens['ScreenId'] == 'UNKNOWN_PAGE'])
print(f"🔍 UNKNOWN_PAGE left: {unknown}")
print()

ops_lower = len(ops[ops['surface_id'].astype(str).str.match(r'^[a-z]', na=False)])
screens_lower = len(screens[screens['SurfaceId'].astype(str).str.match(r'^[a-z]', na=False)])

print(f"🔍 Lowercase surfaces (ops): {ops_lower}")
print(f"🔍 Lowercase surfaces (screens): {screens_lower}")
print()

# Check trace duplicates
trace_dup = traces[traces.duplicated(subset=['OperationId', 'ScreenId', 'Surface'], keep=False)]
print(f"🔍 Duplicate traces left: {len(trace_dup)}")

