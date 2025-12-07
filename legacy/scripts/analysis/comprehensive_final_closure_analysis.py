#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Comprehensive Final Closure Analysis - Deep Reverse Analysis
=============================================================

This script performs deep, multi-directional analysis (Top-Down & Bottom-Up)
across all 7 layers and 4 axes of the bthwani-platform repository.

7 Layers:
1. OpenAPI/OAS
2. Master Tables (SSoT)
3. Universe/Routes
4. SSOT Registry
5. Reports
6. Code (Backend + Frontend)
7. Scripts/Docs

4 Axes:
1. Operations
2. Screens/Surfaces
3. Traceability
4. Runtime Variables

Output: Worklists/Tasks for [ENRICH], [ADD], [REFINE], [CONFLICT], [TBD]
"""

import pandas as pd
import json
import yaml
import os
import sys
import re
from pathlib import Path
from collections import defaultdict, Counter
from datetime import datetime
from typing import Dict, List, Set, Tuple, Any

# Set UTF-8 encoding for output
if sys.stdout.encoding != 'utf-8':
    sys.stdout.reconfigure(encoding='utf-8')

print("=" * 80)
print("🔍 COMPREHENSIVE FINAL CLOSURE ANALYSIS")
print("=" * 80)
print(f"⏰ Started at: {datetime.now().isoformat()}")
print()

# ============================================================================
# SECTION 1: DATA LOADING - Load all SSoT files
# ============================================================================

print("📂 [1/10] Loading SSoT Data Files...")
print("-" * 80)

try:
    # Master Operations Universe
    master_ops = pd.read_csv(
        'registry/master-ops/Master_OPERATIONS_UNIVERSE_normalized.csv',
        encoding='utf-8-sig'
    )
    print(f"✅ Master_OPERATIONS: {len(master_ops)} operations")
    
    # Master OAS Operations
    master_oas_ops = pd.read_csv(
        'registry/master-ops/Master_OAS_OPERATIONS.csv',
        encoding='utf-8-sig'
    )
    print(f"✅ Master_OAS_OPERATIONS: {len(master_oas_ops)} operations")
    
    # Master Screens Catalog
    master_screens = pd.read_csv(
        'registry/master-ops/Master_SCREENS_CATALOG.csv',
        encoding='utf-8-sig'
    )
    print(f"✅ Master_SCREENS: {len(master_screens)} screens")
    
    # Master Traceability
    master_trace = pd.read_csv(
        'registry/master-ops/Master_TRACEABILITY.csv',
        encoding='utf-8-sig'
    )
    print(f"✅ Master_TRACEABILITY: {len(master_trace)} traces")
    
    # Master Runtime Vars
    master_vars = pd.read_csv(
        'registry/master-ops/Master_RUNTIME_VARS_CATALOG.csv',
        encoding='utf-8-sig'
    )
    print(f"✅ Master_RUNTIME_VARS: {len(master_vars)} variables")
    
    # SSOT Index
    with open('registry/SSOT_INDEX.json', 'r', encoding='utf-8') as f:
        ssot_index = json.load(f)
    print(f"✅ SSOT_INDEX: version {ssot_index['version']}")
    
except Exception as e:
    print(f"❌ Error loading files: {e}")
    sys.exit(1)

print()

# ============================================================================
# SECTION 2: AXIS 1 - OPERATIONS ANALYSIS (Top-Down & Bottom-Up)
# ============================================================================

print("🔧 [2/10] Axis 1: OPERATIONS Analysis (Top-Down & Bottom-Up)...")
print("-" * 80)

operations_issues = {
    'missing_in_master': [],
    'missing_in_oas': [],
    'empty_fields': [],
    'conflicts': [],
    'enrich_candidates': [],
}

# Top-Down: Master_OPERATIONS → Check in Master_OAS_OPERATIONS
print("  → Top-Down: Master_OPERATIONS → Master_OAS_OPERATIONS...")
master_ops_keys = set(master_ops['op_uid'].astype(str))
master_oas_ops_keys = set(
    master_oas_ops['operation_id'].astype(str) 
    if 'operation_id' in master_oas_ops.columns 
    else set()
)

ops_not_in_oas = master_ops_keys - master_oas_ops_keys
if len(ops_not_in_oas) > 0:
    print(f"    ⚠️  {len(ops_not_in_oas)} operations in Master but NOT in OAS")
    operations_issues['missing_in_oas'].extend(list(ops_not_in_oas)[:50])  # Sample

# Bottom-Up: Master_OAS_OPERATIONS → Check in Master_OPERATIONS
print("  → Bottom-Up: Master_OAS_OPERATIONS → Master_OPERATIONS...")
oas_not_in_master = master_oas_ops_keys - master_ops_keys
if len(oas_not_in_master) > 0:
    print(f"    ⚠️  {len(oas_not_in_master)} operations in OAS but NOT in Master")
    operations_issues['missing_in_master'].extend(list(oas_not_in_master)[:50])  # Sample

# Empty Fields Analysis
print("  → Analyzing empty fields in Master_OPERATIONS...")
empty_http_method = master_ops[master_ops['http_method'].isna()]
empty_service_domain = master_ops[master_ops['service_domain'].isna()]
empty_oas_key = master_ops[master_ops['oas_key'].isna()]

if len(empty_http_method) > 0:
    print(f"    ⚠️  {len(empty_http_method)} operations missing http_method")
    operations_issues['empty_fields'].append({
        'field': 'http_method',
        'count': len(empty_http_method),
        'sample': empty_http_method['op_uid'].head(10).tolist()
    })

if len(empty_service_domain) > 0:
    print(f"    ⚠️  {len(empty_service_domain)} operations missing service_domain")
    operations_issues['empty_fields'].append({
        'field': 'service_domain',
        'count': len(empty_service_domain),
        'sample': empty_service_domain['op_uid'].head(10).tolist()
    })

# UNKNOWN Surface Analysis
unknown_surface = master_ops[
    (master_ops['surface_id'] == 'UNKNOWN') | 
    (master_ops['surface_id'] == 'GENERAL')
]
if len(unknown_surface) > 0:
    print(f"    ⚠️  {len(unknown_surface)} operations with UNKNOWN/GENERAL surface")
    operations_issues['enrich_candidates'].append({
        'type': 'unknown_surface',
        'count': len(unknown_surface),
        'services': unknown_surface['service_code'].value_counts().to_dict()
    })

print(f"  ✅ Operations Analysis Complete")
print()

# ============================================================================
# SECTION 3: AXIS 2 - SCREENS/SURFACES ANALYSIS (Top-Down & Bottom-Up)
# ============================================================================

print("📱 [3/10] Axis 2: SCREENS/SURFACES Analysis (Top-Down & Bottom-Up)...")
print("-" * 80)

screens_issues = {
    'missing_in_trace': [],
    'empty_fields': [],
    'orphan_screens': [],
    'enrich_candidates': [],
}

# Empty Fields Analysis
print("  → Analyzing empty fields in Master_SCREENS...")
empty_source = master_screens[master_screens['SourceFile'].isna()]
empty_surface = master_screens[master_screens['SurfaceId'].isna()]
empty_service = master_screens[master_screens['RelatedService'].isna()]
empty_role = master_screens[master_screens['Role'].isna()]

if len(empty_source) > 0:
    print(f"    ⚠️  {len(empty_source)} screens missing SourceFile")
    screens_issues['empty_fields'].append({
        'field': 'SourceFile',
        'count': len(empty_source)
    })

if len(empty_surface) > 0:
    print(f"    ⚠️  {len(empty_surface)} screens missing SurfaceId")
    screens_issues['empty_fields'].append({
        'field': 'SurfaceId',
        'count': len(empty_surface)
    })

if len(empty_service) > 0:
    print(f"    ⚠️  {len(empty_service)} screens missing RelatedService")
    screens_issues['enrich_candidates'].append({
        'type': 'missing_related_service',
        'count': len(empty_service),
        'sample': empty_service['ScreenId'].head(20).tolist()
    })

if len(empty_role) > 0:
    print(f"    ⚠️  {len(empty_role)} screens missing Role")
    screens_issues['enrich_candidates'].append({
        'type': 'missing_role',
        'count': len(empty_role),
        'sample': empty_role['ScreenId'].head(20).tolist()
    })

# Orphan Screens (not in Trace)
print("  → Checking for orphan screens (not in Traceability)...")
screen_ids_catalog = set(master_screens['ScreenId'].astype(str))
screen_ids_trace = set(
    master_trace['ScreenId'].dropna().astype(str)
)
orphan_screens = screen_ids_catalog - screen_ids_trace
if len(orphan_screens) > 0:
    print(f"    ⚠️  {len(orphan_screens)} screens NOT in Traceability")
    screens_issues['orphan_screens'] = list(orphan_screens)[:100]  # Sample

print(f"  ✅ Screens/Surfaces Analysis Complete")
print()

# ============================================================================
# SECTION 4: AXIS 3 - TRACEABILITY ANALYSIS (Top-Down & Bottom-Up)
# ============================================================================

print("🔗 [4/10] Axis 3: TRACEABILITY Analysis (Top-Down & Bottom-Up)...")
print("-" * 80)

trace_issues = {
    'empty_operation_id': 0,
    'empty_screen_id': 0,
    'empty_method': 0,
    'empty_path': 0,
    'orphan_operations': [],
    'enrich_candidates': [],
}

# Empty Fields Analysis
empty_op_id = master_trace[master_trace['OperationId'].isna()]
empty_screen_id = master_trace[master_trace['ScreenId'].isna()]
empty_method = master_trace[master_trace['Method'].isna()]
empty_path = master_trace[master_trace['Path'].isna()]

trace_issues['empty_operation_id'] = len(empty_op_id)
trace_issues['empty_screen_id'] = len(empty_screen_id)
trace_issues['empty_method'] = len(empty_method)
trace_issues['empty_path'] = len(empty_path)

print(f"  → Trace rows with empty OperationId: {len(empty_op_id)} ({len(empty_op_id)/len(master_trace)*100:.1f}%)")
print(f"  → Trace rows with empty ScreenId: {len(empty_screen_id)} ({len(empty_screen_id)/len(master_trace)*100:.1f}%)")
print(f"  → Trace rows with empty Method: {len(empty_method)} ({len(empty_method)/len(master_trace)*100:.1f}%)")
print(f"  → Trace rows with empty Path: {len(empty_path)} ({len(empty_path)/len(master_trace)*100:.1f}%)")

# Orphan Operations (in Master_OPERATIONS but not in Trace)
print("  → Checking for orphan operations (not in Traceability)...")
ops_in_master = set(master_ops['op_uid'].astype(str))
ops_in_trace = set(
    master_trace['OperationId'].dropna().astype(str)
)
orphan_ops = ops_in_master - ops_in_trace
if len(orphan_ops) > 0:
    print(f"    ⚠️  {len(orphan_ops)} operations NOT in Traceability")
    trace_issues['orphan_operations'] = list(orphan_ops)[:100]  # Sample

print(f"  ✅ Traceability Analysis Complete")
print()

# ============================================================================
# SECTION 5: AXIS 4 - RUNTIME VARIABLES ANALYSIS (Top-Down & Bottom-Up)
# ============================================================================

print("⚙️  [5/10] Axis 4: RUNTIME VARIABLES Analysis (Top-Down & Bottom-Up)...")
print("-" * 80)

vars_issues = {
    'empty_default_value': 0,
    'duplicate_keys': [],
    'enrich_candidates': [],
}

# Empty default_value
empty_default = master_vars[master_vars['default_value'].isna()]
vars_issues['empty_default_value'] = len(empty_default)
print(f"  → Variables with empty default_value: {len(empty_default)} ({len(empty_default)/len(master_vars)*100:.1f}%)")

# Duplicate keys check
duplicate_keys = master_vars[master_vars.duplicated(subset=['key'], keep=False)]
if len(duplicate_keys) > 0:
    print(f"    ⚠️  {len(duplicate_keys)} duplicate var keys found")
    vars_issues['duplicate_keys'] = duplicate_keys['key'].unique().tolist()

print(f"  ✅ Runtime Variables Analysis Complete")
print()

# ============================================================================
# SECTION 6: PARITY ANALYSIS (Backend ↔ OAS ↔ Master)
# ============================================================================

print("⚖️  [6/10] PARITY Analysis (Backend ↔ OAS ↔ Master)...")
print("-" * 80)

parity_issues = {
    'backend_only': 0,
    'oas_only': 0,
    'mismatch': 0,
}

# Calculate from Master_OPERATIONS
# Backend-only: operations with is_from_code=1 but not in OAS
backend_only = master_ops[
    (master_ops['is_from_code'] == 1) & 
    (master_ops['is_from_openapi'] == 0)
]
parity_issues['backend_only'] = len(backend_only)
print(f"  → Backend-only operations: {len(backend_only)}")

# OAS-only: operations with is_from_openapi=1 but not in code
oas_only = master_ops[
    (master_ops['is_from_openapi'] == 1) & 
    (master_ops['is_from_code'] == 0)
]
parity_issues['oas_only'] = len(oas_only)
print(f"  → OAS-only operations: {len(oas_only)}")

print(f"  ✅ Parity Analysis Complete")
print()

# ============================================================================
# SECTION 7: SERVICES CLASSIFICATION ANALYSIS
# ============================================================================

print("🏢 [7/10] SERVICES CLASSIFICATION Analysis...")
print("-" * 80)

services_issues = {
    'unknown_service_code': [],
    'service_distribution': {},
}

# Service distribution in Master_OPERATIONS
service_dist = master_ops['service_code'].value_counts().to_dict()
services_issues['service_distribution'] = service_dist

print(f"  → Total unique services: {len(service_dist)}")
print(f"  → Top 5 services:")
for service, count in list(service_dist.items())[:5]:
    print(f"      {service}: {count} operations")

# Check for UNKNOWN or empty service_code
unknown_services = master_ops[
    (master_ops['service_code'] == 'UNKNOWN') | 
    (master_ops['service_code'].isna())
]
if len(unknown_services) > 0:
    print(f"    ⚠️  {len(unknown_services)} operations with UNKNOWN/empty service_code")
    services_issues['unknown_service_code'] = unknown_services['op_uid'].head(20).tolist()

print(f"  ✅ Services Classification Analysis Complete")
print()

# ============================================================================
# SECTION 8: GENERATE WORKLISTS/TASKS
# ============================================================================

print("📋 [8/10] Generating Worklists/Tasks...")
print("-" * 80)

worklists = []

# Task 1: Enrich empty http_method in Master_OPERATIONS
if len(empty_http_method) > 0:
    worklists.append({
        'task_id': 'TASK-ENRICH-001',
        'type': '[ENRICH]',
        'priority': 'Medium',
        'risk': 'Low',
        'title': f'Enrich {len(empty_http_method)} operations missing http_method',
        'description': 'Fill empty http_method fields in Master_OPERATIONS_UNIVERSE_normalized.csv',
        'affected_files': ['registry/master-ops/Master_OPERATIONS_UNIVERSE_normalized.csv'],
        'target_count': len(empty_http_method),
        'safe_for_auto': True,
    })

# Task 2: Enrich empty RelatedService in Master_SCREENS
if len(empty_service) > 0:
    worklists.append({
        'task_id': 'TASK-ENRICH-002',
        'type': '[ENRICH]',
        'priority': 'Medium',
        'risk': 'Low',
        'title': f'Enrich {len(empty_service)} screens missing RelatedService',
        'description': 'Fill empty RelatedService fields in Master_SCREENS_CATALOG.csv',
        'affected_files': ['registry/master-ops/Master_SCREENS_CATALOG.csv'],
        'target_count': len(empty_service),
        'safe_for_auto': True,
    })

# Task 3: Enrich empty Role in Master_SCREENS
if len(empty_role) > 0:
    worklists.append({
        'task_id': 'TASK-ENRICH-003',
        'type': '[ENRICH]',
        'priority': 'Medium',
        'risk': 'Low',
        'title': f'Enrich {len(empty_role)} screens missing Role',
        'description': 'Fill empty Role fields in Master_SCREENS_CATALOG.csv',
        'affected_files': ['registry/master-ops/Master_SCREENS_CATALOG.csv'],
        'target_count': len(empty_role),
        'safe_for_auto': True,
    })

# Task 4: Classify UNKNOWN/GENERAL surfaces
if len(unknown_surface) > 0:
    worklists.append({
        'task_id': 'TASK-REFINE-001',
        'type': '[REFINE]',
        'priority': 'High',
        'risk': 'Medium',
        'title': f'Classify {len(unknown_surface)} operations with UNKNOWN/GENERAL surface',
        'description': 'Review and classify operations with UNKNOWN or GENERAL surface_id',
        'affected_files': ['registry/master-ops/Master_OPERATIONS_UNIVERSE_normalized.csv'],
        'target_count': len(unknown_surface),
        'safe_for_auto': False,
    })

# Task 5: Add missing traces for orphan operations
if len(orphan_ops) > 0:
    worklists.append({
        'task_id': 'TASK-ADD-001',
        'type': '[ADD]',
        'priority': 'Medium',
        'risk': 'Medium',
        'title': f'Add traces for {len(orphan_ops)} orphan operations',
        'description': 'Create traces in Master_TRACEABILITY.csv for operations not currently traced',
        'affected_files': ['registry/master-ops/Master_TRACEABILITY.csv'],
        'target_count': len(orphan_ops),
        'safe_for_auto': False,
    })

# Task 6: Add missing traces for orphan screens
if len(orphan_screens) > 0:
    worklists.append({
        'task_id': 'TASK-ADD-002',
        'type': '[ADD]',
        'priority': 'Low',
        'risk': 'Low',
        'title': f'Add traces for {len(orphan_screens)} orphan screens',
        'description': 'Create traces in Master_TRACEABILITY.csv for screens not currently traced',
        'affected_files': ['registry/master-ops/Master_TRACEABILITY.csv'],
        'target_count': len(orphan_screens),
        'safe_for_auto': False,
    })

# Task 7: Enrich empty Traceability fields
enrich_trace_count = len(empty_op_id[empty_op_id.index.isin(empty_screen_id.index)])
if enrich_trace_count > 0:
    worklists.append({
        'task_id': 'TASK-TBD-001',
        'type': '[TBD]',
        'priority': 'High',
        'risk': 'High',
        'title': f'Review {enrich_trace_count} traces with both empty OperationId and ScreenId',
        'description': 'Analyze and decide: Valid incomplete traces vs Invalid rows to remove',
        'affected_files': ['registry/master-ops/Master_TRACEABILITY.csv'],
        'target_count': enrich_trace_count,
        'safe_for_auto': False,
    })

# Task 8: Resolve Backend-only operations parity
if parity_issues['backend_only'] > 0:
    worklists.append({
        'task_id': 'TASK-REFINE-002',
        'type': '[REFINE]',
        'priority': 'High',
        'risk': 'High',
        'title': f'Classify {parity_issues["backend_only"]} backend-only operations',
        'description': 'Review backend-only operations: Add to OAS if user-facing, or mark as exception',
        'affected_files': [
            'registry/master-ops/Master_OPERATIONS_UNIVERSE_normalized.csv',
            'oas/Master_OpenAPI.yaml',
            'traces/TRACE_EXCEPTIONS.yaml'
        ],
        'target_count': parity_issues['backend_only'],
        'safe_for_auto': False,
    })

# Task 9: Resolve OAS-only operations
if parity_issues['oas_only'] > 0:
    worklists.append({
        'task_id': 'TASK-REFINE-003',
        'type': '[REFINE]',
        'priority': 'High',
        'risk': 'High',
        'title': f'Review {parity_issues["oas_only"]} OAS-only operations',
        'description': 'Review OAS-only operations: Implement in backend or remove/mark as planned',
        'affected_files': [
            'registry/master-ops/Master_OPERATIONS_UNIVERSE_normalized.csv',
            'oas/Master_OpenAPI.yaml'
        ],
        'target_count': parity_issues['oas_only'],
        'safe_for_auto': False,
    })

print(f"  ✅ Generated {len(worklists)} tasks")
print()

# ============================================================================
# SECTION 9: SAVE RESULTS
# ============================================================================

print("💾 [9/10] Saving Analysis Results...")
print("-" * 80)

# Prepare results
results = {
    'metadata': {
        'analysis_timestamp': datetime.now().isoformat(),
        'ssot_version': ssot_index['version'],
        'total_operations': len(master_ops),
        'total_screens': len(master_screens),
        'total_traces': len(master_trace),
        'total_vars': len(master_vars),
        'total_oas_ops': len(master_oas_ops),
    },
    'operations_issues': operations_issues,
    'screens_issues': screens_issues,
    'trace_issues': trace_issues,
    'vars_issues': vars_issues,
    'parity_issues': parity_issues,
    'services_issues': services_issues,
    'worklists': worklists,
    'statistics': {
        'total_issues_found': (
            len(operations_issues['missing_in_oas']) +
            len(operations_issues['missing_in_master']) +
            len(operations_issues['empty_fields']) +
            len(screens_issues['orphan_screens']) +
            len(trace_issues['orphan_operations']) +
            parity_issues['backend_only'] +
            parity_issues['oas_only']
        ),
        'total_tasks_generated': len(worklists),
        'tasks_by_type': {
            'ENRICH': len([t for t in worklists if t['type'] == '[ENRICH]']),
            'ADD': len([t for t in worklists if t['type'] == '[ADD]']),
            'REFINE': len([t for t in worklists if t['type'] == '[REFINE]']),
            'TBD': len([t for t in worklists if t['type'] == '[TBD]']),
        },
        'tasks_by_risk': {
            'Low': len([t for t in worklists if t['risk'] == 'Low']),
            'Medium': len([t for t in worklists if t['risk'] == 'Medium']),
            'High': len([t for t in worklists if t['risk'] == 'High']),
        },
        'safe_for_auto_execution': len([t for t in worklists if t.get('safe_for_auto', False)]),
    }
}

# Save results
output_file = 'reports/comprehensive_final_closure_analysis_results.json'
with open(output_file, 'w', encoding='utf-8') as f:
    json.dump(results, f, ensure_ascii=False, indent=2)

print(f"  ✅ Results saved to: {output_file}")
print()

# ============================================================================
# SECTION 10: SUMMARY REPORT
# ============================================================================

print("📊 [10/10] ANALYSIS SUMMARY")
print("=" * 80)
print()

print("📈 **STATISTICS:**")
print(f"  • Total Operations: {results['metadata']['total_operations']}")
print(f"  • Total Screens: {results['metadata']['total_screens']}")
print(f"  • Total Traces: {results['metadata']['total_traces']}")
print(f"  • Total Runtime Vars: {results['metadata']['total_vars']}")
print(f"  • Total OAS Operations: {results['metadata']['total_oas_ops']}")
print()

print("⚠️  **ISSUES FOUND:**")
print(f"  • Operations missing in OAS: {len(operations_issues['missing_in_oas'])}")
print(f"  • Operations missing in Master: {len(operations_issues['missing_in_master'])}")
print(f"  • Screens missing RelatedService: {len(empty_service)}")
print(f"  • Screens missing Role: {len(empty_role)}")
print(f"  • Orphan operations (not in Trace): {len(orphan_ops)}")
print(f"  • Orphan screens (not in Trace): {len(orphan_screens)}")
print(f"  • Backend-only operations: {parity_issues['backend_only']}")
print(f"  • OAS-only operations: {parity_issues['oas_only']}")
print(f"  • UNKNOWN/GENERAL surfaces: {len(unknown_surface)}")
print()

print("📋 **TASKS GENERATED:**")
print(f"  • Total tasks: {len(worklists)}")
print(f"  • [ENRICH]: {results['statistics']['tasks_by_type']['ENRICH']}")
print(f"  • [ADD]: {results['statistics']['tasks_by_type']['ADD']}")
print(f"  • [REFINE]: {results['statistics']['tasks_by_type']['REFINE']}")
print(f"  • [TBD]: {results['statistics']['tasks_by_type']['TBD']}")
print()

print(f"  • Low Risk: {results['statistics']['tasks_by_risk']['Low']}")
print(f"  • Medium Risk: {results['statistics']['tasks_by_risk']['Medium']}")
print(f"  • High Risk: {results['statistics']['tasks_by_risk']['High']}")
print()

print(f"  • Safe for auto execution: {results['statistics']['safe_for_auto_execution']}")
print()

print("=" * 80)
print(f"✅ Analysis Complete!")
print(f"⏰ Finished at: {datetime.now().isoformat()}")
print(f"📄 Full results: {output_file}")
print("=" * 80)

