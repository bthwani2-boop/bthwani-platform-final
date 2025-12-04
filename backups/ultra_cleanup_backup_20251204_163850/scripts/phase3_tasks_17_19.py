#!/usr/bin/env python3
"""
Phase 3 - Tasks 17 & 19: Review and Documentation
"""

import csv
from pathlib import Path
from collections import defaultdict

REPO_ROOT = Path.cwd()

print("\n🚀 Phase 3 - Tasks 17 & 19: Review & Analysis")
print("=" * 70)

# ============================================================================
# Task-17: مراجعة Backend-Only Operations (689)
# ============================================================================

def task17_review_backend_only():
    print("\n📋 Task-17: Reviewing 689 backend-only operations...")
    
    ops_file = REPO_ROOT / "registry/master/Master_OPERATIONS_UNIVERSE_normalized.csv"
    
    with open(ops_file, 'r', encoding='utf-8') as f:
        operations = list(csv.DictReader(f))
    
    print(f"✓ Loaded {len(operations)} operations")
    
    # Classify backend-only operations
    backend_only = []
    for op in operations:
        is_from_openapi = op.get('is_from_openapi', '').lower() == 'true'
        is_from_code = op.get('is_from_code', '').lower() == 'true'
        surface_id = op.get('surface_id', '')
        
        # Backend-only: من الكود لكن ليس من OpenAPI
        if is_from_code and not is_from_openapi:
            backend_only.append(op)
    
    print(f"✓ Found {len(backend_only)} backend-only operations")
    
    # Classify by surface
    by_surface = defaultdict(list)
    for op in backend_only:
        surface = op.get('surface_id', 'UNKNOWN')
        by_surface[surface].append(op)
    
    print(f"\n📊 Classification by Surface:")
    for surface, ops in sorted(by_surface.items(), key=lambda x: -len(x[1])):
        print(f"  - {surface}: {len(ops)} operations")
    
    # Classify by category
    by_category = defaultdict(list)
    for op in backend_only:
        category = op.get('category', 'unknown')
        by_category[category].append(op)
    
    print(f"\n📊 Classification by Category:")
    for category, ops in sorted(by_category.items(), key=lambda x: -len(x[1])):
        print(f"  - {category}: {len(ops)} operations")
    
    # Generate recommendations
    recommendations = []
    
    # System/Internal operations
    system_ops = [op for op in backend_only if op.get('surface_id') in ['SYSTEM', 'INTERNAL']]
    if system_ops:
        recommendations.append(f"✅ {len(system_ops)} system operations - OK to keep backend-only")
    
    # User-facing operations
    user_facing = [op for op in backend_only if op.get('surface_id') in ['APP-USER', 'APP-CAPTAIN', 'APP-PARTNER', 'APP-FIELD']]
    if user_facing:
        recommendations.append(f"⚠️  {len(user_facing)} user-facing operations - SHOULD be in OpenAPI")
    
    # Dashboard operations
    dashboard_ops = [op for op in backend_only if 'DASH' in op.get('surface_id', '')]
    if dashboard_ops:
        recommendations.append(f"⚠️  {len(dashboard_ops)} dashboard operations - SHOULD be in OpenAPI")
    
    # Save report
    report_file = REPO_ROOT / "reports/backend_only_operations_analysis_20251203.csv"
    report_file.parent.mkdir(exist_ok=True)
    
    with open(report_file, 'w', encoding='utf-8', newline='') as f:
        fieldnames = ['op_uid', 'service_code', 'http_method', 'path_or_route', 'surface_id', 'category', 'recommendation']
        writer = csv.DictWriter(f, fieldnames=fieldnames)
        writer.writeheader()
        
        for op in backend_only:
            surface = op.get('surface_id', '')
            
            if surface in ['SYSTEM', 'INTERNAL']:
                recommendation = 'OK - Keep backend-only (system/internal)'
            elif surface in ['APP-USER', 'APP-CAPTAIN', 'APP-PARTNER', 'APP-FIELD']:
                recommendation = 'ADD to OpenAPI - User-facing operation'
            elif 'DASH' in surface:
                recommendation = 'ADD to OpenAPI - Dashboard operation'
            else:
                recommendation = 'REVIEW - Determine classification'
            
            writer.writerow({
                'op_uid': op.get('op_uid', ''),
                'service_code': op.get('service_code', ''),
                'http_method': op.get('http_method', ''),
                'path_or_route': op.get('path_or_route', ''),
                'surface_id': surface,
                'category': op.get('category', ''),
                'recommendation': recommendation,
            })
    
    print(f"\n✅ Report saved: {report_file}")
    print(f"\n📋 Recommendations:")
    for rec in recommendations:
        print(f"  {rec}")
    
    return len(backend_only)

# ============================================================================
# Task-19: مراجعة Traceability Conflicts
# ============================================================================

def task19_review_conflicts():
    print("\n📋 Task-19: Reviewing traceability conflicts...")
    
    trace_file = REPO_ROOT / "registry/master-ops/Master_TRACEABILITY.csv"
    
    with open(trace_file, 'r', encoding='utf-8') as f:
        content = f.read()
        if content.startswith('\ufeff'):
            content = content[1:]
        rows = list(csv.DictReader(content.splitlines()))
    
    print(f"✓ Loaded {len(rows)} traces")
    
    # Find operations with multiple screens
    op_to_screens = defaultdict(set)
    for row in rows:
        op_id = row.get('OperationId', '')
        screen_id = row.get('ScreenId', '')
        if op_id and screen_id:
            op_to_screens[op_id].add(screen_id)
    
    # Find conflicts (op with 3+ screens)
    conflicts = {op: screens for op, screens in op_to_screens.items() if len(screens) >= 3}
    
    print(f"✓ Found {len(conflicts)} operations with 3+ screens (potential conflicts)")
    
    # Analyze top conflicts
    top_conflicts = sorted(conflicts.items(), key=lambda x: -len(x[1]))[:20]
    
    print(f"\n📊 Top 20 Conflicts:")
    for op_id, screens in top_conflicts:
        print(f"  - {op_id}: {len(screens)} screens")
    
    # Save report
    report_file = REPO_ROOT / "reports/traceability_conflicts_analysis_20251203.csv"
    
    with open(report_file, 'w', encoding='utf-8', newline='') as f:
        fieldnames = ['operation_id', 'screen_count', 'screens_list', 'recommendation']
        writer = csv.DictWriter(f, fieldnames=fieldnames)
        writer.writeheader()
        
        for op_id, screens in sorted(conflicts.items(), key=lambda x: -len(x[1])):
            screens_list = ', '.join(sorted(screens))
            
            # Recommendation
            if len(screens) <= 3:
                recommendation = 'OK - Normal (operation used in multiple screens)'
            elif len(screens) <= 5:
                recommendation = 'REVIEW - Many screens (verify if correct)'
            else:
                recommendation = 'INVESTIGATE - Too many screens (possible data quality issue)'
            
            writer.writerow({
                'operation_id': op_id,
                'screen_count': len(screens),
                'screens_list': screens_list,
                'recommendation': recommendation,
            })
    
    print(f"\n✅ Report saved: {report_file}")
    
    # Summary recommendations
    ok_conflicts = sum(1 for screens in conflicts.values() if len(screens) <= 3)
    review_conflicts = sum(1 for screens in conflicts.values() if 3 < len(screens) <= 5)
    investigate_conflicts = sum(1 for screens in conflicts.values() if len(screens) > 5)
    
    print(f"\n📋 Recommendations:")
    print(f"  ✅ OK (≤3 screens): {ok_conflicts} operations")
    print(f"  ⚠️  REVIEW (4-5 screens): {review_conflicts} operations")
    print(f"  🔴 INVESTIGATE (6+ screens): {investigate_conflicts} operations")
    
    return len(conflicts)

# ============================================================================
# Main
# ============================================================================

try:
    results = {
        'task17': task17_review_backend_only(),
        'task19': task19_review_conflicts(),
    }
    
    print("\n" + "=" * 70)
    print("✅ Phase 3 - Tasks 17 & 19 COMPLETE!")
    print("\n📊 Summary:")
    print(f"  - Task-17: {results['task17']} backend-only ops analyzed & documented")
    print(f"  - Task-19: {results['task19']} conflicts analyzed & documented")
    print("\n📄 Reports Generated:")
    print(f"  - reports/backend_only_operations_analysis_20251203.csv")
    print(f"  - reports/traceability_conflicts_analysis_20251203.csv")
    print("=" * 70)
    
    print("\n✅ ALL PHASE 3 ANALYSIS TASKS COMPLETE!")
    
except Exception as e:
    print(f"\n❌ Error: {e}")
    import traceback
    traceback.print_exc()
    exit(1)

