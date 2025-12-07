#!/usr/bin/env python3
"""
Trace Gaps Global Analysis - Phase D Batch 4.3
==============================================
🔍 TRACE_GAPS_GLOBAL - All user-facing operations under control

Goal: Every user-facing operation must have:
1. Valid trace in Master_TRACEABILITY
2. OR explicit exception in TRACE_EXCEPTIONS.yaml with reason

Scope: All operations with surface_id in:
- APP-* (mobile apps)
- DASH-* (dashboards)
- WEBAPP (web app)
- WEBSITE (website)
"""

import pandas as pd
import json
from pathlib import Path
from datetime import datetime
import yaml

# Configuration
REPO_ROOT = Path(__file__).resolve().parents[2]
BATCH_NAME = "Phase D - Batch 4.3 - Trace Gaps Global"

# SSoT files
MASTER_OPS = REPO_ROOT / "registry/master-ops/Master_OPERATIONS_UNIVERSE_normalized.csv"
MASTER_TRACE = REPO_ROOT / "registry/master-ops/Master_TRACEABILITY.csv"
TRACE_EXCEPTIONS = REPO_ROOT / "traces/TRACE_EXCEPTIONS.yaml"

# Output
OUTPUT_JSON = REPO_ROOT / "reports/trace_gaps_global_analysis.json"


def print_header():
    """Print header"""
    print("="*80)
    print("TRACE GAPS GLOBAL ANALYSIS - PHASE D BATCH 4.3")
    print("="*80)
    print(f"🔍 TRACE_GAPS_GLOBAL - All user-facing operations under control")
    print(f"Batch: {BATCH_NAME}")
    print(f"Timestamp: {datetime.now().isoformat()}")
    print("="*80)


def load_data():
    """Load data"""
    print("\n📥 Loading SSoT data...")
    
    ops_df = pd.read_csv(MASTER_OPS, encoding='utf-8-sig', low_memory=False)
    trace_df = pd.read_csv(MASTER_TRACE, encoding='utf-8-sig', low_memory=False)
    
    # Load exceptions if exists
    exceptions = {}
    if TRACE_EXCEPTIONS.exists():
        with open(TRACE_EXCEPTIONS, 'r', encoding='utf-8') as f:
            exceptions_data = yaml.safe_load(f)
            exceptions = exceptions_data if exceptions_data else {}
    
    print(f"✅ Loaded: {len(ops_df)} ops, {len(trace_df)} traces")
    if exceptions:
        print(f"✅ Loaded exceptions: {len(exceptions)} entries")
    else:
        print(f"ℹ️  No exceptions file found (will create if needed)")
    
    return ops_df, trace_df, exceptions


def identify_user_facing_operations(ops_df):
    """Identify all user-facing operations"""
    print("\n" + "="*80)
    print("SECTION 1: USER-FACING OPERATIONS IDENTIFICATION")
    print("="*80)
    
    # User-facing surface patterns
    user_facing_patterns = ['APP-', 'DASH-', 'WEBAPP', 'WEBSITE']
    
    # Find all user-facing operations
    user_facing = ops_df[
        ops_df['surface_id'].astype(str).str.startswith(tuple(user_facing_patterns), na=False)
    ].copy()
    
    print(f"\n📊 Total User-Facing Operations: {len(user_facing)}")
    print(f"📊 Percentage: {len(user_facing)/len(ops_df)*100:.1f}%")
    
    # By surface type
    print(f"\n📊 By Surface Type:")
    
    app_ops = user_facing[user_facing['surface_id'].astype(str).str.startswith('APP-', na=False)]
    dash_ops = user_facing[user_facing['surface_id'].astype(str).str.startswith('DASH-', na=False)]
    webapp_ops = user_facing[user_facing['surface_id'] == 'WEBAPP']
    website_ops = user_facing[user_facing['surface_id'] == 'WEBSITE']
    
    print(f"   APP-*:   {len(app_ops)} operations")
    print(f"   DASH-*:  {len(dash_ops)} operations")
    print(f"   WEBAPP:  {len(webapp_ops)} operations")
    print(f"   WEBSITE: {len(website_ops)} operations")
    
    # By specific surface
    print(f"\n📊 By Specific Surface (top 15):")
    by_surface = user_facing['surface_id'].value_counts()
    for surface, count in list(by_surface.items())[:15]:
        print(f"   {surface}: {count}")
    
    return user_facing, {
        'total_user_facing': len(user_facing),
        'app_ops': len(app_ops),
        'dash_ops': len(dash_ops),
        'webapp_ops': len(webapp_ops),
        'website_ops': len(website_ops),
        'by_surface': by_surface.to_dict()
    }


def check_trace_coverage(user_facing, trace_df, exceptions):
    """Check trace coverage for user-facing operations"""
    print("\n" + "="*80)
    print("SECTION 2: TRACE COVERAGE CHECK")
    print("="*80)
    
    trace_col = 'OperationId' if 'OperationId' in trace_df.columns else 'op_uid'
    
    # Get all traced operations
    all_traced = set(trace_df[trace_col].astype(str))
    
    # Get exception operations
    exception_ops = set()
    if exceptions:
        # Assuming exceptions is dict with operations as keys or list
        if isinstance(exceptions, dict):
            exception_ops = set(exceptions.keys())
        elif isinstance(exceptions, list):
            exception_ops = {e.get('operation_id', '') for e in exceptions if isinstance(e, dict)}
    
    # Find operations with traces
    user_facing_uids = set(user_facing['op_uid'].astype(str))
    with_trace = user_facing_uids & all_traced
    with_exception = user_facing_uids & exception_ops
    without_trace_or_exception = user_facing_uids - with_trace - with_exception
    
    trace_coverage = len(with_trace) / len(user_facing) * 100
    exception_coverage = len(with_exception) / len(user_facing) * 100
    total_coverage = (len(with_trace) + len(with_exception)) / len(user_facing) * 100
    
    print(f"\n📊 Trace Coverage:")
    print(f"   With trace: {len(with_trace)}/{len(user_facing)} ({trace_coverage:.1f}%)")
    print(f"   With exception: {len(with_exception)}/{len(user_facing)} ({exception_coverage:.1f}%)")
    print(f"   Missing (no trace/exception): {len(without_trace_or_exception)} ({100-total_coverage:.1f}%)")
    print(f"   Total coverage: {total_coverage:.1f}%")
    
    # Get missing operations details
    missing_ops = user_facing[user_facing['op_uid'].isin(without_trace_or_exception)].copy()
    
    if len(missing_ops) > 0:
        print(f"\n⚠️  Operations without trace/exception:")
        print(f"   By surface:")
        by_surface = missing_ops['surface_id'].value_counts()
        for surface, count in by_surface.items():
            print(f"      {surface}: {count}")
    
    return {
        'with_trace': len(with_trace),
        'with_exception': len(with_exception),
        'missing': len(without_trace_or_exception),
        'trace_coverage': round(trace_coverage, 1),
        'total_coverage': round(total_coverage, 1)
    }, missing_ops


def generate_worklist(missing_ops, coverage_info):
    """Generate worklist"""
    print("\n" + "="*80)
    print("SECTION 3: WORKLIST GENERATION")
    print("="*80)
    
    tasks = []
    task_id = 1
    
    if len(missing_ops) == 0:
        print(f"   ✅ No tasks needed - 100% trace coverage!")
        return tasks
    
    # Group by surface
    by_surface = missing_ops.groupby('surface_id')
    
    for surface, ops in by_surface:
        tasks.append({
            'id': f'T-TRACE-ADD-{task_id:03d}',
            'type': 'ADD',
            'risk': 'Low',
            'surface': surface,
            'description': f'Create {len(ops)} traces for {surface}',
            'affected_count': len(ops),
            'safe_for_auto': True
        })
        task_id += 1
    
    print(f"\n📋 Total Tasks: {len(tasks)}")
    for task in tasks:
        print(f"   ✅ {task['id']}: [{task['type']}] {task['risk']} - {task['description']}")
    
    return tasks


def main():
    """Main analysis"""
    print_header()
    
    ops_df, trace_df, exceptions = load_data()
    
    user_facing, user_facing_info = identify_user_facing_operations(ops_df)
    coverage_info, missing_ops = check_trace_coverage(user_facing, trace_df, exceptions)
    worklist = generate_worklist(missing_ops, coverage_info)
    
    # Exit criteria
    print("\n" + "="*80)
    print("EXIT CRITERIA VALIDATION")
    print("="*80)
    
    target_achieved = coverage_info['total_coverage'] == 100
    print(f"\n✅ Criterion: All User-Facing Ops Have Trace/Exception")
    print(f"   Total coverage: {coverage_info['total_coverage']}%")
    print(f"   Status: {'PASS ✅' if target_achieved else 'NEEDS WORK'}")
    
    # Summary
    print("\n" + "="*80)
    print("TRACE GAPS SUMMARY")
    print("="*80)
    print(f"\n🔍 User-Facing Operations: {user_facing_info['total_user_facing']}")
    print(f"   APP-*:   {user_facing_info['app_ops']}")
    print(f"   DASH-*:  {user_facing_info['dash_ops']}")
    print(f"   WEBAPP:  {user_facing_info['webapp_ops']}")
    print(f"   WEBSITE: {user_facing_info['website_ops']}")
    
    print(f"\n📊 Trace Coverage: {coverage_info['trace_coverage']}%")
    print(f"📊 Total Coverage: {coverage_info['total_coverage']}%")
    print(f"📊 Missing: {coverage_info['missing']}")
    
    print(f"\n📋 Tasks: {len(worklist)}")
    
    # Save
    results = {
        'batch': BATCH_NAME,
        'is_trace_gaps': True,
        'timestamp': datetime.now().isoformat(),
        'user_facing': user_facing_info,
        'coverage': coverage_info,
        'worklist': worklist,
        'exit_criteria': {
            'full_coverage': target_achieved
        }
    }
    
    OUTPUT_JSON.parent.mkdir(parents=True, exist_ok=True)
    with open(OUTPUT_JSON, 'w', encoding='utf-8') as f:
        json.dump(results, f, indent=2, ensure_ascii=False, default=str)
    
    print(f"\n✅ Saved: {OUTPUT_JSON.relative_to(REPO_ROOT)}")
    print("="*80)
    
    return results


if __name__ == "__main__":
    main()

