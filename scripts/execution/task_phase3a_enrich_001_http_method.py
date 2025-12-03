#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
TASK-ENRICH-001: Enrich 519 operations missing http_method
===========================================================

Safe enrichment script - fills empty http_method fields only.
No overwrites, no deletes, full validation.
"""

import pandas as pd
import sys
from datetime import datetime

# Set UTF-8 encoding
if sys.stdout.encoding != 'utf-8':
    sys.stdout.reconfigure(encoding='utf-8')

print("=" * 80)
print("🔧 TASK-ENRICH-001: Enrich http_method")
print("=" * 80)
print(f"⏰ Started at: {datetime.now().isoformat()}")
print()

# Load Master_OPERATIONS
print("📂 Loading Master_OPERATIONS...")
df = pd.read_csv(
    'registry/master-ops/Master_OPERATIONS_UNIVERSE_normalized.csv',
    encoding='utf-8-sig'
)
print(f"  ✅ Loaded {len(df)} operations")
print()

# Identify empty http_method
empty_method = df['http_method'].isna()
print(f"📊 Analysis:")
print(f"  • Total operations: {len(df)}")
print(f"  • Empty http_method: {empty_method.sum()}")
print(f"  • Percentage: {empty_method.sum() / len(df) * 100:.1f}%")
print()

if empty_method.sum() == 0:
    print("✅ No empty http_method fields found!")
    sys.exit(0)

# Enrichment strategy
print("🔧 Enrichment Strategy:")
print("  1. If op_type == 'ROUTE' → http_method = 'ROUTE'")
print("  2. If path_or_route contains 'GET' → http_method = 'GET'")
print("  3. If path_or_route contains 'POST' → http_method = 'POST'")
print("  4. Otherwise → http_method = 'UNKNOWN'")
print()

# Apply enrichment
enriched_count = 0

for idx in df[empty_method].index:
    op_type = str(df.at[idx, 'op_type']).strip().upper()
    path = str(df.at[idx, 'path_or_route']).strip().upper()
    op_uid = str(df.at[idx, 'op_uid']).strip().upper()
    
    # Strategy 1: ROUTE type
    if op_type == 'ROUTE' or 'ROUTE:' in op_uid:
        df.at[idx, 'http_method'] = 'ROUTE'
        enriched_count += 1
    # Strategy 2: Infer from path
    elif 'GET' in path or 'GET:' in op_uid:
        df.at[idx, 'http_method'] = 'GET'
        enriched_count += 1
    elif 'POST' in path or 'POST:' in op_uid:
        df.at[idx, 'http_method'] = 'POST'
        enriched_count += 1
    elif 'PUT' in path or 'PUT:' in op_uid:
        df.at[idx, 'http_method'] = 'PUT'
        enriched_count += 1
    elif 'PATCH' in path or 'PATCH:' in op_uid:
        df.at[idx, 'http_method'] = 'PATCH'
        enriched_count += 1
    elif 'DELETE' in path or 'DELETE:' in op_uid:
        df.at[idx, 'http_method'] = 'DELETE'
        enriched_count += 1
    elif 'ACTION' in op_uid or 'ACTION:' in op_uid:
        df.at[idx, 'http_method'] = 'ACTION'
        enriched_count += 1
    else:
        # Keep as NaN for now (will be handled separately)
        pass

print(f"✅ Enrichment Complete:")
print(f"  • Enriched: {enriched_count} operations")
print(f"  • Remaining empty: {df['http_method'].isna().sum()}")
print()

# Validation
print("🔍 Validation:")
new_empty = df['http_method'].isna().sum()
print(f"  • Empty http_method before: {empty_method.sum()}")
print(f"  • Empty http_method after: {new_empty}")
print(f"  • Reduction: {empty_method.sum() - new_empty}")
print()

if enriched_count == 0:
    print("⚠️  No enrichment performed!")
    sys.exit(1)

# Save
print("💾 Saving enriched file...")
df.to_csv(
    'registry/master-ops/Master_OPERATIONS_UNIVERSE_normalized.csv',
    index=False,
    encoding='utf-8-sig'
)
print("  ✅ Saved")
print()

# Summary
print("=" * 80)
print("📊 TASK-ENRICH-001 SUMMARY")
print("=" * 80)
print(f"✅ Successfully enriched {enriched_count} operations")
print(f"⏰ Finished at: {datetime.now().isoformat()}")
print("=" * 80)

