#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
DSH Ultimate Deep Dive Analysis - 100% Coverage Goal
=====================================================

Complete "فصفصة" for ALL DSH operations, paths, and surface mappings.

Scope: DSH service only - ALL surfaces:
- APP-USER, APP-PARTNER, APP-CAPTAIN, APP-FIELD
- WEBAPP, WEBSITE, WEB-PARTNER
- DASH-ADMIN, DASH-PARTNER, DASH-OPS, DASH-FLEET

Output: Complete analysis + Worklists for 100% closure
"""

import pandas as pd
import json
import sys
import re
from pathlib import Path
from datetime import datetime
from collections import defaultdict

if sys.stdout.encoding != 'utf-8':
    sys.stdout.reconfigure(encoding='utf-8')

print("=" * 80)
print("🏢 DSH ULTIMATE DEEP DIVE ANALYSIS - 100% COVERAGE GOAL")
print("=" * 80)
print(f"⏰ Started at: {datetime.now().isoformat()}")
print()

# ============================================================================
# SECTION 1: Load all DSH-related data
# ============================================================================

print("📂 [1/6] Loading DSH-related data...")
print("-" * 80)

# Master files
ops_df = pd.read_csv('registry/master-ops/Master_OPERATIONS_UNIVERSE_normalized.csv', encoding='utf-8-sig')
screens_df = pd.read_csv('registry/master-ops/Master_SCREENS_CATALOG.csv', encoding='utf-8-sig')
trace_df = pd.read_csv('registry/master-ops/Master_TRACEABILITY.csv', encoding='utf-8-sig')
oas_df = pd.read_csv('registry/master-ops/Master_OAS_OPERATIONS.csv', encoding='utf-8-sig')

print(f"  ✅ Master_OPERATIONS: {len(ops_df)}")
print(f"  ✅ Master_SCREENS: {len(screens_df)}")
print(f"  ✅ Master_TRACEABILITY: {len(trace_df)}")
print(f"  ✅ Master_OAS_OPERATIONS: {len(oas_df)}")
print()

# Filter DSH only
dsh_ops = ops_df[ops_df['service_code'] == 'DSH'].copy()
dsh_screens = screens_df[screens_df['RelatedService'] == 'DSH'].copy()

print(f"  📊 DSH Operations: {len(dsh_ops)}")
print(f"  📊 DSH Screens: {len(dsh_screens)}")
print()

# Backend analysis (already done)
with open('reports/dsh_backend_controllers_deep_analysis.json', 'r', encoding='utf-8') as f:
    backend_data = json.load(f)

print(f"  ✅ Backend endpoints: {backend_data['total_endpoints']}")
print()

# ============================================================================
# SECTION 2: Complete DSH Operations Inventory
# ============================================================================

print("🔧 [2/6] Creating Complete DSH Operations Inventory...")
print("-" * 80)

dsh_operations_inventory = []

for idx, row in dsh_ops.iterrows():
    op_uid = row['op_uid']
    http_method = row['http_method'] if pd.notna(row['http_method']) else 'UNKNOWN'
    path = row['path_or_route'] if pd.notna(row['path_or_route']) else ''
    surface_id = row['surface_id'] if pd.notna(row['surface_id']) else 'MISSING'
    op_type = row['op_type']
    is_from_code = row['is_from_code']
    is_from_openapi = row['is_from_openapi']
    
    # Check if in traceability
    in_trace = len(trace_df[trace_df['OperationId'] == op_uid]) > 0
    
    # Find matching backend endpoint
    backend_match = None
    for ep in backend_data['endpoints']:
        ep_key = f"DSH:{ep['method']}:{ep['path']}"
        if ep_key.lower() in op_uid.lower() or path.lower() in ep['path'].lower():
            backend_match = ep
            break
    
    # Determine status
    if surface_id == 'MISSING':
        status = 'MISSING_SURFACE'
    elif not in_trace:
        status = 'MISSING_TRACE'
    elif is_from_code and not is_from_openapi:
        status = 'BACKEND_ONLY'
    elif not is_from_code and is_from_openapi:
        status = 'OAS_ONLY'
    elif is_from_code and is_from_openapi:
        status = 'MATCHED'
    else:
        status = 'PARTIAL'
    
    operation_entry = {
        'op_uid': op_uid,
        'http_method': http_method,
        'path': path,
        'surface_id': surface_id,
        'op_type': op_type,
        'is_from_code': bool(is_from_code),
        'is_from_openapi': bool(is_from_openapi),
        'in_traceability': in_trace,
        'status': status,
        'backend_controller': backend_match['controller'] if backend_match else None,
        'inferred_surface': backend_match['inferred_surface'] if backend_match else None,
    }
    
    dsh_operations_inventory.append(operation_entry)

print(f"  ✅ Created inventory: {len(dsh_operations_inventory)} operations")
print()

# Status breakdown
status_counts = {}
for op in dsh_operations_inventory:
    status = op['status']
    status_counts[status] = status_counts.get(status, 0) + 1

print("  Status breakdown:")
for status, count in sorted(status_counts.items(), key=lambda x: x[1], reverse=True):
    print(f"    • {status}: {count} operations ({count/len(dsh_operations_inventory)*100:.1f}%)")
print()

# ============================================================================
# SECTION 3: Surface Coverage Analysis (per surface)
# ============================================================================

print("🎯 [3/6] DSH Surface Coverage Analysis...")
print("-" * 80)

ALL_SURFACES = [
    'APP-USER', 'APP-PARTNER', 'APP-CAPTAIN', 'APP-FIELD',
    'WEBAPP', 'WEBSITE', 'WEB-PARTNER',
    'DASH-ADMIN', 'DASH-PARTNER', 'DASH-OPS', 'DASH-FLEET', 
    'DASH-BI', 'DASH-MKT', 'DASH-FIN', 'DASH-HR'
]

surface_coverage = {}

for surface in ALL_SURFACES:
    # Operations
    ops_for_surface = dsh_ops[dsh_ops['surface_id'] == surface]
    
    # Screens
    screens_for_surface = dsh_screens[dsh_screens['SurfaceId'] == surface]
    
    # Traces linking ops ↔ screens
    traces_for_surface = trace_df[
        (trace_df['Surface'] == surface) &
        ((trace_df['OperationId'].isin(dsh_ops['op_uid'])) | 
         (trace_df['ScreenId'].isin(dsh_screens['ScreenId'])))
    ]
    
    # Operations in traces
    ops_in_traces = len(trace_df[
        (trace_df['Surface'] == surface) &
        (trace_df['OperationId'].isin(dsh_ops['op_uid']))
    ])
    
    # Screens in traces
    screens_in_traces = len(trace_df[
        (trace_df['Surface'] == surface) &
        (trace_df['ScreenId'].isin(dsh_screens['ScreenId']))
    ])
    
    # Coverage calculation
    ops_coverage = (ops_in_traces / len(ops_for_surface) * 100) if len(ops_for_surface) > 0 else 0
    screens_coverage = (screens_in_traces / len(screens_for_surface) * 100) if len(screens_for_surface) > 0 else 0
    
    surface_coverage[surface] = {
        'operations_total': len(ops_for_surface),
        'screens_total': len(screens_for_surface),
        'traces_total': len(traces_for_surface),
        'operations_in_traces': ops_in_traces,
        'screens_in_traces': screens_in_traces,
        'ops_coverage': ops_coverage,
        'screens_coverage': screens_coverage,
    }

print("  Surface Coverage:")
print(f"  {'Surface':<20} {'Ops':<8} {'Screens':<10} {'Traces':<10} {'Ops%':<8} {'Screens%':<10}")
print("  " + "-" * 76)

for surface in ALL_SURFACES:
    data = surface_coverage[surface]
    if data['operations_total'] > 0 or data['screens_total'] > 0:
        print(f"  {surface:<20} {data['operations_total']:<8} {data['screens_total']:<10} "
              f"{data['traces_total']:<10} {data['ops_coverage']:<7.1f}% {data['screens_coverage']:<9.1f}%")

print()

# ============================================================================
# SECTION 4: Missing Surfaces Analysis
# ============================================================================

print("🔍 [4/6] Missing Surfaces Analysis...")
print("-" * 80)

missing_surface_ops = [op for op in dsh_operations_inventory if op['surface_id'] == 'MISSING']

print(f"  • Operations without surface_id: {len(missing_surface_ops)}")
print()

if len(missing_surface_ops) > 0:
    print("  Sample (first 20):")
    for op in missing_surface_ops[:20]:
        inferred = op['inferred_surface'] if op['inferred_surface'] else '?'
        print(f"    • {op['op_uid']:<50} | {op['http_method']:<6} | Inferred: {inferred}")
    
    if len(missing_surface_ops) > 20:
        print(f"    ... and {len(missing_surface_ops) - 20} more")
    print()

# ============================================================================
# SECTION 5: Missing Traces Analysis
# ============================================================================

print("🔗 [5/6] Missing Traces Analysis...")
print("-" * 80)

missing_trace_ops = [op for op in dsh_operations_inventory if not op['in_traceability']]

print(f"  • Operations without traces: {len(missing_trace_ops)}")
print()

# Group by surface
missing_by_surface = defaultdict(list)
for op in missing_trace_ops:
    surface = op['surface_id'] if op['surface_id'] != 'MISSING' else 'NO_SURFACE'
    missing_by_surface[surface].append(op)

print("  Missing traces by surface:")
for surface, ops in sorted(missing_by_surface.items(), key=lambda x: len(x[1]), reverse=True):
    print(f"    • {surface}: {len(ops)} operations")

print()

# ============================================================================
# SECTION 6: Generate Worklists
# ============================================================================

print("📋 [6/6] Generating DSH Worklists...")
print("-" * 80)

worklists = []

# Task 1: Fill remaining 44 missing surfaces
if len(missing_surface_ops) > 0:
    worklists.append({
        'task_id': 'DSH-ENRICH-001',
        'type': '[ENRICH]',
        'priority': 'High',
        'risk': 'Medium',
        'title': f'Fill {len(missing_surface_ops)} missing surface_id in DSH operations',
        'description': 'Manual review and assignment of surface_id for remaining DSH operations',
        'affected_files': ['Master_OPERATIONS_UNIVERSE_normalized.csv'],
        'target_count': len(missing_surface_ops),
        'safe_for_auto': False,
    })

# Task 2: Add DSH operations to OpenAPI
backend_only_ops = [op for op in dsh_operations_inventory if op['status'] == 'BACKEND_ONLY']
if len(backend_only_ops) > 0:
    worklists.append({
        'task_id': 'DSH-ADD-001',
        'type': '[ADD]',
        'priority': 'Critical',
        'risk': 'High',
        'title': f'Add {len(backend_only_ops)} backend-only DSH operations to OpenAPI',
        'description': 'Document backend-only DSH operations in oas/services/dsh/openapi.yaml',
        'affected_files': ['oas/services/dsh/openapi.yaml', 'oas/Master_OpenAPI.yaml', 'Master_OAS_OPERATIONS.csv'],
        'target_count': len(backend_only_ops),
        'safe_for_auto': False,
    })

# Task 3: Create traces for orphan operations
if len(missing_trace_ops) > 0:
    worklists.append({
        'task_id': 'DSH-ADD-002',
        'type': '[ADD]',
        'priority': 'High',
        'risk': 'Medium',
        'title': f'Create traces for {len(missing_trace_ops)} orphan DSH operations',
        'description': 'Link DSH operations to screens in Master_TRACEABILITY.csv',
        'affected_files': ['Master_TRACEABILITY.csv'],
        'target_count': len(missing_trace_ops),
        'safe_for_auto': False,
    })

print(f"  ✅ Generated {len(worklists)} tasks")
print()

# ============================================================================
# SAVE RESULTS
# ============================================================================

results = {
    'timestamp': datetime.now().isoformat(),
    'service': 'DSH',
    'scope': 'Complete deep dive analysis for 100% coverage',
    'statistics': {
        'total_operations': len(dsh_ops),
        'total_screens': len(dsh_screens),
        'backend_endpoints': backend_data['total_endpoints'],
        'operations_with_surface': len(dsh_ops[dsh_ops['surface_id'].notna()]),
        'operations_missing_surface': len(missing_surface_ops),
        'operations_in_trace': len(dsh_ops) - len(missing_trace_ops),
        'operations_missing_trace': len(missing_trace_ops),
        'surface_coverage_pct': (len(dsh_ops[dsh_ops['surface_id'].notna()]) / len(dsh_ops) * 100),
        'trace_coverage_pct': ((len(dsh_ops) - len(missing_trace_ops)) / len(dsh_ops) * 100),
    },
    'operations_inventory': dsh_operations_inventory,
    'surface_coverage': surface_coverage,
    'status_breakdown': status_counts,
    'missing_surfaces': {
        'count': len(missing_surface_ops),
        'operations': [op['op_uid'] for op in missing_surface_ops],
    },
    'missing_traces': {
        'count': len(missing_trace_ops),
        'by_surface': {k: len(v) for k, v in missing_by_surface.items()},
        'operations': [op['op_uid'] for op in missing_trace_ops[:100]],  # Sample
    },
    'worklists': worklists,
}

output_file = 'reports/dsh_ultimate_deep_dive_analysis_results.json'
with open(output_file, 'w', encoding='utf-8') as f:
    json.dump(results, f, ensure_ascii=False, indent=2)

print(f"💾 Results saved to: {output_file}")
print()

# ============================================================================
# SUMMARY REPORT
# ============================================================================

print("=" * 80)
print("📊 DSH ULTIMATE DEEP DIVE - SUMMARY")
print("=" * 80)
print()

print("📈 DSH Operations (543 total):")
print(f"  • With surface_id: {results['statistics']['operations_with_surface']} ({results['statistics']['surface_coverage_pct']:.1f}%)")
print(f"  • Missing surface_id: {results['statistics']['operations_missing_surface']} ({100-results['statistics']['surface_coverage_pct']:.1f}%)")
print(f"  • In traceability: {results['statistics']['operations_in_trace']} ({results['statistics']['trace_coverage_pct']:.1f}%)")
print(f"  • Missing traces: {results['statistics']['operations_missing_trace']} ({100-results['statistics']['trace_coverage_pct']:.1f}%)")
print()

print("📱 DSH Screens (541 total):")
print(f"  • Total screens: {len(dsh_screens)}")
print()

print("⚖️  Parity Status:")
print(f"  • Backend-only: {status_counts.get('BACKEND_ONLY', 0)}")
print(f"  • OAS-only: {status_counts.get('OAS_ONLY', 0)}")
print(f"  • Matched: {status_counts.get('MATCHED', 0)}")
print()

print("📋 Worklists Generated:")
for task in worklists:
    print(f"  • {task['task_id']}: {task['title']}")
print()

print("🎯 Goal Status:")
print(f"  • Surface Coverage: {results['statistics']['surface_coverage_pct']:.1f}% → Target: 100%")
print(f"  • Trace Coverage: {results['statistics']['trace_coverage_pct']:.1f}% → Target: 100%")
print()

gap_surface = 100 - results['statistics']['surface_coverage_pct']
gap_trace = 100 - results['statistics']['trace_coverage_pct']

print(f"  🎯 Gap to 100%:")
print(f"    • Surface coverage gap: {gap_surface:.1f}%")
print(f"    • Trace coverage gap: {gap_trace:.1f}%")
print()

print("=" * 80)
print(f"✅ Analysis Complete!")
print(f"📄 Full results: {output_file}")
print("=" * 80)

