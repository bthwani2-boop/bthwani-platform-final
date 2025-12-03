#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
DSH Comprehensive Analysis - Service-by-Service Strategy
=========================================================

Deep analysis of DSH service across all surfaces:
- APP-USER, APP-PARTNER, APP-CAPTAIN, APP-FIELD
- DASH-ADMIN, DASH-PARTNER, DASH-OPS, etc.
- website, webapp, partner-portal
"""

import pandas as pd
import sys
import json
from datetime import datetime
from collections import defaultdict

if sys.stdout.encoding != 'utf-8':
    sys.stdout.reconfigure(encoding='utf-8')

print("=" * 80)
print("🏢 DSH COMPREHENSIVE ANALYSIS")
print("=" * 80)
print(f"⏰ Started at: {datetime.now().isoformat()}")
print()

# Load all files
print("📂 Loading files...")
ops_df = pd.read_csv('registry/master-ops/Master_OPERATIONS_UNIVERSE_normalized.csv', encoding='utf-8-sig')
screens_df = pd.read_csv('registry/master-ops/Master_SCREENS_CATALOG.csv', encoding='utf-8-sig')
trace_df = pd.read_csv('registry/master-ops/Master_TRACEABILITY.csv', encoding='utf-8-sig')
oas_df = pd.read_csv('registry/master-ops/Master_OAS_OPERATIONS.csv', encoding='utf-8-sig')

print(f"  ✅ Operations: {len(ops_df)}")
print(f"  ✅ Screens: {len(screens_df)}")
print(f"  ✅ Traces: {len(trace_df)}")
print(f"  ✅ OAS Operations: {len(oas_df)}")
print()

# ============================================================================
# SECTION 1: DSH OPERATIONS ANALYSIS
# ============================================================================

print("🔧 [1/5] DSH Operations Analysis...")
print("-" * 80)

# Filter DSH operations
dsh_ops = ops_df[ops_df['service_code'] == 'DSH'].copy()
print(f"  • Total DSH operations in Master: {len(dsh_ops)}")

# Breakdown by source
dsh_from_code = dsh_ops[dsh_ops['is_from_code'] == 1]
dsh_from_openapi = dsh_ops[dsh_ops['is_from_openapi'] == 1]
dsh_from_both = dsh_ops[(dsh_ops['is_from_code'] == 1) & (dsh_ops['is_from_openapi'] == 1)]

print(f"  • From code: {len(dsh_from_code)}")
print(f"  • From OpenAPI: {len(dsh_from_openapi)}")
print(f"  • From both (matched): {len(dsh_from_both)}")
print(f"  • Backend-only: {len(dsh_from_code) - len(dsh_from_both)}")
print(f"  • OAS-only: {len(dsh_from_openapi) - len(dsh_from_both)}")
print()

# Surface distribution
print("  Surface distribution:")
dsh_surfaces = dsh_ops['surface_id'].value_counts()
for surface, count in dsh_surfaces.head(10).items():
    print(f"    • {surface}: {count} operations")
print()

# ============================================================================
# SECTION 2: DSH SCREENS ANALYSIS
# ============================================================================

print("📱 [2/5] DSH Screens Analysis...")
print("-" * 80)

# Filter DSH screens
dsh_screens = screens_df[screens_df['RelatedService'] == 'DSH'].copy()
print(f"  • Total DSH screens: {len(dsh_screens)}")

# Surface distribution
print("  Surface distribution:")
dsh_screen_surfaces = dsh_screens['SurfaceId'].value_counts()
for surface, count in dsh_screen_surfaces.head(10).items():
    print(f"    • {surface}: {count} screens")
print()

# Role distribution
print("  Role distribution:")
dsh_screen_roles = dsh_screens['Role'].value_counts()
for role, count in dsh_screen_roles.head(10).items():
    print(f"    • {role}: {count} screens")
print()

# ============================================================================
# SECTION 3: DSH TRACEABILITY ANALYSIS
# ============================================================================

print("🔗 [3/5] DSH Traceability Analysis...")
print("-" * 80)

# DSH operations in trace
dsh_ops_in_trace = trace_df[trace_df['OperationId'].isin(dsh_ops['op_uid'])]
print(f"  • DSH operations in Trace: {len(dsh_ops_in_trace)}")

# DSH screens in trace
dsh_screens_in_trace = trace_df[trace_df['ScreenId'].isin(dsh_screens['ScreenId'])]
print(f"  • DSH screens in Trace: {len(dsh_screens_in_trace)}")

# Orphan DSH operations
dsh_ops_set = set(dsh_ops['op_uid'].astype(str))
dsh_ops_in_trace_set = set(dsh_ops_in_trace['OperationId'].dropna().astype(str))
dsh_orphan_ops = dsh_ops_set - dsh_ops_in_trace_set

print(f"  • Orphan DSH operations: {len(dsh_orphan_ops)}")
print()

# Classify orphan DSH operations
print("  Classifying orphan DSH operations:")
dsh_orphan_details = dsh_ops[dsh_ops['op_uid'].isin(dsh_orphan_ops)]

orphan_by_type = {
    'backend_only': [],
    'user_facing': [],
    'dashboard': [],
    'navigation': [],
    'admin': [],
}

for idx, row in dsh_orphan_details.iterrows():
    op_uid = row['op_uid']
    op_type = str(row['op_type']).upper()
    path = str(row['path_or_route']).upper()
    surface = str(row['surface_id']).upper()
    
    # Classify
    if row['is_from_code'] == 1 and row['is_from_openapi'] == 0:
        orphan_by_type['backend_only'].append(op_uid)
    elif 'ROUTE' in op_type or 'ROUTE' in op_uid:
        orphan_by_type['navigation'].append(op_uid)
    elif 'DASH' in surface or 'ADMIN' in path:
        orphan_by_type['dashboard'].append(op_uid)
    elif 'APP-' in surface:
        orphan_by_type['user_facing'].append(op_uid)
    else:
        orphan_by_type['admin'].append(op_uid)

for cat, ops in orphan_by_type.items():
    print(f"    • {cat}: {len(ops)} operations")
print()

# ============================================================================
# SECTION 4: DSH PARITY ANALYSIS
# ============================================================================

print("⚖️  [4/5] DSH Parity Analysis (Backend ↔ OAS)...")
print("-" * 80)

# Backend-only DSH operations
dsh_backend_only = dsh_ops[
    (dsh_ops['is_from_code'] == 1) & 
    (dsh_ops['is_from_openapi'] == 0)
]
print(f"  • Backend-only DSH operations: {len(dsh_backend_only)}")

# OAS-only DSH operations
dsh_oas_only = dsh_ops[
    (dsh_ops['is_from_openapi'] == 1) & 
    (dsh_ops['is_from_code'] == 0)
]
print(f"  • OAS-only DSH operations: {len(dsh_oas_only)}")

# Matched
dsh_matched = dsh_ops[
    (dsh_ops['is_from_code'] == 1) & 
    (dsh_ops['is_from_openapi'] == 1)
]
print(f"  • Matched DSH operations: {len(dsh_matched)}")
print()

# Parity ratio
if len(dsh_ops) > 0:
    parity_ratio = len(dsh_matched) / len(dsh_ops)
    print(f"  📊 DSH Parity Ratio: {parity_ratio:.4f} ({parity_ratio*100:.1f}%)")
print()

# ============================================================================
# SECTION 5: DSH SURFACES COVERAGE
# ============================================================================

print("🎯 [5/5] DSH Surfaces Coverage Analysis...")
print("-" * 80)

dsh_surfaces_list = [
    'APP-USER', 'APP-PARTNER', 'APP-CAPTAIN', 'APP-FIELD',
    'DASH-ADMIN', 'DASH-PARTNER', 'DASH-OPS', 'DASH-FLEET',
    'WEB-PARTNER', 'WEBAPP', 'WEBSITE'
]

surface_coverage = {}

for surface in dsh_surfaces_list:
    # Operations
    ops_count = len(dsh_ops[dsh_ops['surface_id'] == surface])
    
    # Screens
    screens_count = len(dsh_screens[dsh_screens['SurfaceId'] == surface])
    
    # Traces
    traces_count = len(trace_df[
        (trace_df['Surface'] == surface) &
        (trace_df['OperationId'].isin(dsh_ops['op_uid']))
    ])
    
    surface_coverage[surface] = {
        'operations': ops_count,
        'screens': screens_count,
        'traces': traces_count,
    }

print("Surface coverage:")
print(f"{'Surface':<20} {'Operations':<12} {'Screens':<10} {'Traces':<10}")
print("-" * 60)
for surface, data in surface_coverage.items():
    print(f"{surface:<20} {data['operations']:<12} {data['screens']:<10} {data['traces']:<10}")
print()

# ============================================================================
# RESULTS
# ============================================================================

results = {
    'timestamp': datetime.now().isoformat(),
    'service': 'DSH',
    'operations': {
        'total': len(dsh_ops),
        'from_code': len(dsh_from_code),
        'from_openapi': len(dsh_from_openapi),
        'matched': len(dsh_from_both),
        'backend_only': len(dsh_backend_only),
        'oas_only': len(dsh_oas_only),
        'parity_ratio': float(len(dsh_matched) / len(dsh_ops)) if len(dsh_ops) > 0 else 0,
    },
    'screens': {
        'total': len(dsh_screens),
        'by_surface': dsh_screen_surfaces.to_dict(),
        'by_role': dsh_screen_roles.to_dict(),
    },
    'traceability': {
        'operations_in_trace': len(dsh_ops_in_trace),
        'screens_in_trace': len(dsh_screens_in_trace),
        'orphan_operations': len(dsh_orphan_ops),
        'orphan_by_type': {k: len(v) for k, v in orphan_by_type.items()},
    },
    'surface_coverage': surface_coverage,
    'orphan_operations': {
        'backend_only': orphan_by_type['backend_only'][:50],
        'user_facing': orphan_by_type['user_facing'][:50],
        'dashboard': orphan_by_type['dashboard'][:50],
        'navigation': orphan_by_type['navigation'][:50],
    }
}

# Save results
output_file = 'reports/dsh_comprehensive_analysis_phase3b.json'
with open(output_file, 'w', encoding='utf-8') as f:
    json.dump(results, f, ensure_ascii=False, indent=2)

print(f"💾 Results saved to: {output_file}")
print()

# ============================================================================
# SUMMARY
# ============================================================================

print("=" * 80)
print("📊 DSH ANALYSIS SUMMARY")
print("=" * 80)
print()

print(f"📈 Operations:")
print(f"  • Total: {len(dsh_ops)}")
print(f"  • Backend-only: {len(dsh_backend_only)}")
print(f"  • OAS-only: {len(dsh_oas_only)}")
print(f"  • Matched: {len(dsh_matched)}")
print(f"  • Orphan (not in Trace): {len(dsh_orphan_ops)}")
print()

print(f"📱 Screens:")
print(f"  • Total: {len(dsh_screens)}")
print(f"  • In Trace: {len(dsh_screens_in_trace)}")
print()

print(f"🔗 Traceability:")
print(f"  • Operations in Trace: {len(dsh_ops_in_trace)} / {len(dsh_ops)} ({len(dsh_ops_in_trace)/len(dsh_ops)*100:.1f}%)")
print(f"  • Screens in Trace: {len(dsh_screens_in_trace)} / {len(dsh_screens)} ({len(dsh_screens_in_trace)/len(dsh_screens)*100:.1f}%)")
print()

print(f"⚖️  Parity:")
print(f"  • Parity Ratio: {results['operations']['parity_ratio']:.4f}")
print()

print("=" * 80)
print(f"✅ Analysis Complete!")
print(f"📄 Full results: {output_file}")
print("=" * 80)

