#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
DSH GAP-3: OpenAPI Parity Deep Analysis
========================================

Analyze why DSH has 0% parity with OpenAPI and create action plan
"""

import pandas as pd
import json
import sys
from datetime import datetime

if sys.stdout.encoding != 'utf-8':
    sys.stdout.reconfigure(encoding='utf-8')

print("=" * 80)
print("🔍 DSH GAP-3: OpenAPI Parity Deep Analysis")
print("=" * 80)
print(f"⏰ Started at: {datetime.now().isoformat()}")
print()

# Load data
ops_df = pd.read_csv('registry/master-ops/Master_OPERATIONS_UNIVERSE_normalized.csv', encoding='utf-8-sig')
oas_df = pd.read_csv('registry/master-ops/Master_OAS_OPERATIONS.csv', encoding='utf-8-sig')

# Get DSH operations
dsh_ops = ops_df[ops_df['service_code'] == 'DSH']

print(f"📊 Current State:")
print(f"  • DSH operations in Master: {len(dsh_ops)}")
print(f"  • Total OAS operations: {len(oas_df)}")
print()

# Check what's in OAS
print(f"🔍 What's in OAS currently:")
print(f"  • Services in OAS:")
if 'service_code' in oas_df.columns:
    services = oas_df['service_code'].value_counts()
    for service, count in services.head(10).items():
        print(f"      • {service}: {count} ops")
else:
    print(f"      • Column 'service_code' not found")
print()

# Check if DSH exists under different names
dsh_variants = ['DSH', 'DLS', 'dls', 'dsh']
dsh_in_oas = oas_df[oas_df['service_code'].isin(dsh_variants)]

print(f"  • DSH/DLS operations in OAS: {len(dsh_in_oas)}")
if len(dsh_in_oas) > 0:
    print(f"      Sample:")
    for idx, row in dsh_in_oas.head(5).iterrows():
        print(f"      • {row.get('method', 'N/A')} {row.get('path', 'N/A')}")
print()

# Analyze DSH operations structure
print(f"📊 DSH Operations Analysis:")
print()

# By surface
surface_breakdown = dsh_ops['surface_id'].value_counts()
print(f"  By Surface:")
for surface, count in surface_breakdown.items():
    print(f"    • {surface}: {count} ops")
print()

# By method
method_breakdown = dsh_ops['http_method'].value_counts()
print(f"  By Method:")
for method, count in method_breakdown.items():
    print(f"    • {method}: {count} ops")
print()

# Sample operations
print(f"  Sample DSH Operations (first 10):")
for idx, row in dsh_ops.head(10).iterrows():
    print(f"    • {row['http_method']:<6} {row['path_or_route'][:60]}")
print()

# Estimate work required
print("=" * 80)
print("💡 GAP-3 SOLUTION PLAN")
print("=" * 80)
print()

print(f"  Current Status:")
print(f"    • DSH ops in Master: {len(dsh_ops)}")
print(f"    • DSH ops in OAS: {len(dsh_in_oas)}")
print(f"    • Gap: {len(dsh_ops) - len(dsh_in_oas)} operations")
print()

print(f"  Required Action:")
print(f"    1. Extract all {len(dsh_ops)} DSH operations")
print(f"    2. Format them for OpenAPI spec")
print(f"    3. Add to oas/services/dsh/openapi.yaml")
print()

print(f"  Estimated Effort:")
print(f"    • Time: 10-15 hours")
print(f"    • Complexity: HIGH")
print(f"    • Risk: MEDIUM (requires validation)")
print()

print(f"  Options:")
print(f"    A. Manual addition (10-15h, high accuracy)")
print(f"    B. Semi-automated (5-8h, needs review)")
print(f"    C. Fully automated (2-4h, needs extensive validation)")
print()

print(f"  Recommendation:")
print(f"    → Option B: Semi-automated approach")
print(f"      1. Auto-generate OpenAPI from Master ops")
print(f"      2. Manual review & refinement")
print(f"      3. Validation & testing")
print()

results = {
    'timestamp': datetime.now().isoformat(),
    'gap': 'GAP-DSH-001',
    'current_state': {
        'dsh_ops_in_master': int(len(dsh_ops)),
        'dsh_ops_in_oas': int(len(dsh_in_oas)),
        'gap': int(len(dsh_ops) - len(dsh_in_oas)),
    },
    'breakdown': {
        'by_surface': {str(k): int(v) for k, v in surface_breakdown.items()},
        'by_method': {str(k): int(v) for k, v in method_breakdown.items()},
    },
    'recommendation': 'Semi-automated generation with manual review',
    'estimated_time': '5-8 hours',
}

with open('reports/dsh_gap3_openapi_parity_analysis_results.json', 'w', encoding='utf-8') as f:
    json.dump(results, f, ensure_ascii=False, indent=2)

print(f"💾 Full results saved: reports/dsh_gap3_openapi_parity_analysis_results.json")
print()

print("=" * 80)
print(f"✅ GAP-3 Analysis Complete!")
print(f"⏰ Finished at: {datetime.now().isoformat()}")
print("=" * 80)

