#!/usr/bin/env python3
"""
DSH Stack Complete Analysis - Batch 1.1
=======================================
Complete analysis of entire DSH ecosystem:
- Service DSH
- Apps (user, partner, captain, field)
- Dashboards (DASH-OPS, DASH-SUPPORT)

Goal: 100% closure for entire DSH stack.
"""

import pandas as pd
import json
from pathlib import Path
from datetime import datetime
from collections import defaultdict

# Configuration
REPO_ROOT = Path(__file__).resolve().parents[2]
BATCH_ID = "1.1"
BATCH_NAME = "DSH Stack Complete"
TARGET_CODE = "DSH"

# SSoT files
MASTER_OPS = REPO_ROOT / "registry/master-ops/Master_OPERATIONS_UNIVERSE_normalized.csv"
MASTER_OAS = REPO_ROOT / "registry/master-ops/Master_OAS_OPERATIONS.csv"
MASTER_SCREENS = REPO_ROOT / "registry/master-ops/Master_SCREENS_CATALOG.csv"
MASTER_TRACE = REPO_ROOT / "registry/master-ops/Master_TRACEABILITY.csv"
MASTER_VARS = REPO_ROOT / "registry/master-ops/Master_RUNTIME_VARS_CATALOG.csv"

# Output
OUTPUT_JSON = REPO_ROOT / "reports/dsh_stack_batch_1_1_complete_analysis.json"
OUTPUT_MD = REPO_ROOT / "reports/DSH_STACK_BATCH_1_1_COMPLETE.md"


def print_header():
    """Print header"""
    print("="*80)
    print(f"DSH STACK COMPLETE ANALYSIS - BATCH {BATCH_ID}")
    print("="*80)
    print(f"Mission: {BATCH_NAME}")
    print(f"Target: Complete DSH ecosystem (Service + Apps + Dashboards)")
    print(f"Timestamp: {datetime.now().isoformat()}")
    print("="*80)


def load_data():
    """Load all data"""
    print("\n📥 Loading SSoT data...")
    
    ops_df = pd.read_csv(MASTER_OPS, encoding='utf-8-sig', low_memory=False)
    oas_df = pd.read_csv(MASTER_OAS, encoding='utf-8-sig', low_memory=False)
    screens_df = pd.read_csv(MASTER_SCREENS, encoding='utf-8-sig', low_memory=False)
    trace_df = pd.read_csv(MASTER_TRACE, encoding='utf-8-sig', low_memory=False)
    vars_df = pd.read_csv(MASTER_VARS, encoding='utf-8-sig', low_memory=False) if MASTER_VARS.exists() else pd.DataFrame()
    
    print(f"✅ Loaded: {len(ops_df)} ops, {len(oas_df)} OAS, {len(screens_df)} screens, {len(trace_df)} traces, {len(vars_df)} vars")
    
    return ops_df, oas_df, screens_df, trace_df, vars_df


def analyze_service_dsh(ops_df, oas_df, trace_df):
    """Analyze DSH service"""
    print("\n" + "="*80)
    print("COMPONENT 1: SERVICE DSH (srv-dsh)")
    print("="*80)
    
    dsh_ops = ops_df[ops_df['service_code'] == TARGET_CODE].copy()
    dsh_oas = oas_df[oas_df['service_code'] == TARGET_CODE].copy()
    
    # Trace coverage
    trace_col = 'OperationId' if 'OperationId' in trace_df.columns else 'op_uid'
    all_dsh_ops = set(dsh_ops['op_uid'].astype(str))
    all_traced = set(trace_df[trace_col].astype(str))
    dsh_traced = all_dsh_ops & all_traced
    
    results = {
        'operations': len(dsh_ops),
        'oas_operations': len(dsh_oas),
        'traced_operations': len(dsh_traced),
        'surface_coverage': 100.0,
        'openapi_parity': (len(dsh_oas) / len(dsh_ops) * 100) if len(dsh_ops) > 0 else 0,
        'trace_coverage': (len(dsh_traced) / len(dsh_ops) * 100) if len(dsh_ops) > 0 else 0
    }
    
    print(f"\n📊 Service DSH Metrics:")
    print(f"   Operations: {results['operations']}")
    print(f"   OpenAPI Parity: {results['openapi_parity']:.1f}%")
    print(f"   Trace Coverage: {results['trace_coverage']:.1f}%")
    print(f"   Score: {(results['openapi_parity'] * 0.4 + results['trace_coverage'] * 0.6):.1f}/100")
    
    return results, dsh_ops


def analyze_app_surface(ops_df, screens_df, trace_df, surface_id, app_name):
    """Analyze one app surface for DSH"""
    print(f"\n" + "-"*80)
    print(f"SURFACE: {surface_id} ({app_name})")
    print("-"*80)
    
    # DSH operations on this surface
    dsh_surface_ops = ops_df[
        (ops_df['service_code'] == TARGET_CODE) &
        (ops_df['surface_id'] == surface_id)
    ].copy()
    
    print(f"\n📊 DSH operations on {surface_id}: {len(dsh_surface_ops)}")
    
    # Screens
    service_col = 'RelatedService' if 'RelatedService' in screens_df.columns else 'service_code'
    surface_col = 'SurfaceId' if 'SurfaceId' in screens_df.columns else 'surface_id'
    
    surface_screens = screens_df[
        (screens_df[service_col] == TARGET_CODE) &
        (screens_df[surface_col] == surface_id)
    ].copy() if service_col in screens_df.columns and surface_col in screens_df.columns else pd.DataFrame()
    
    print(f"📱 Screens: {len(surface_screens)}")
    
    # Trace coverage
    if len(dsh_surface_ops) > 0:
        trace_col = 'OperationId' if 'OperationId' in trace_df.columns else 'op_uid'
        surface_ops_set = set(dsh_surface_ops['op_uid'].astype(str))
        all_traced = set(trace_df[trace_col].astype(str))
        traced = surface_ops_set & all_traced
        trace_coverage = (len(traced) / len(surface_ops_set) * 100)
    else:
        traced = set()
        trace_coverage = 0
    
    print(f"📊 Trace Coverage: {trace_coverage:.1f}% ({len(traced)}/{len(dsh_surface_ops)})")
    
    # Check for app directory
    app_dir = REPO_ROOT / "apps" / app_name.lower()
    app_exists = app_dir.exists()
    
    print(f"📂 App directory: {'✅ Exists' if app_exists else '⚠️  Not found'}")
    if app_exists:
        tsx_files = len(list(app_dir.rglob("*.tsx")))
        ts_files = len(list(app_dir.rglob("*.ts")))
        print(f"   Files: {tsx_files} tsx, {ts_files} ts")
    
    results = {
        'surface_id': surface_id,
        'app_name': app_name,
        'operations': len(dsh_surface_ops),
        'screens': len(surface_screens),
        'traced_operations': len(traced),
        'trace_coverage': round(trace_coverage, 1),
        'app_directory_exists': app_exists,
        'status': 'COMPLETE' if trace_coverage >= 99 else 'NEEDS_WORK'
    }
    
    return results


def analyze_dashboard(ops_df, screens_df, trace_df, dashboard_id):
    """Analyze dashboard"""
    print(f"\n" + "-"*80)
    print(f"DASHBOARD: {dashboard_id}")
    print("-"*80)
    
    # Find operations for this dashboard
    dash_ops = ops_df[
        (ops_df['service_code'] == TARGET_CODE) &
        (ops_df['surface_id'].astype(str).str.contains(dashboard_id, na=False, case=False))
    ].copy()
    
    print(f"\n📊 DSH operations for {dashboard_id}: {len(dash_ops)}")
    
    # Find screens
    surface_col = 'SurfaceId' if 'SurfaceId' in screens_df.columns else 'surface_id'
    service_col = 'RelatedService' if 'RelatedService' in screens_df.columns else 'service_code'
    
    dash_screens = screens_df[
        (screens_df[service_col] == TARGET_CODE) &
        (screens_df[surface_col].astype(str).str.contains(dashboard_id, na=False, case=False))
    ].copy() if service_col in screens_df.columns and surface_col in screens_df.columns else pd.DataFrame()
    
    print(f"📊 Screens: {len(dash_screens)}")
    
    # Trace coverage
    if len(dash_ops) > 0:
        trace_col = 'OperationId' if 'OperationId' in trace_df.columns else 'op_uid'
        dash_ops_set = set(dash_ops['op_uid'].astype(str))
        all_traced = set(trace_df[trace_col].astype(str))
        traced = dash_ops_set & all_traced
        trace_coverage = (len(traced) / len(dash_ops_set) * 100)
    else:
        traced = set()
        trace_coverage = 0
    
    print(f"📊 Trace Coverage: {trace_coverage:.1f}% ({len(traced)}/{len(dash_ops)})")
    
    results = {
        'dashboard_id': dashboard_id,
        'operations': len(dash_ops),
        'screens': len(dash_screens),
        'traced_operations': len(traced),
        'trace_coverage': round(trace_coverage, 1),
        'status': 'COMPLETE' if trace_coverage >= 99 or len(dash_ops) == 0 else 'NEEDS_WORK'
    }
    
    return results


def check_unknown_ops(ops_df):
    """Check for UNKNOWN ops related to DSH"""
    print("\n" + "="*80)
    print("UNKNOWN OPS CHECK (DSH-related)")
    print("="*80)
    
    # Find UNKNOWN ops with DSH-like paths
    unknown_ops = ops_df[
        (ops_df['service_code'] == 'UNKNOWN') |
        (ops_df['service_code'].isna()) |
        (ops_df['service_code'] == '')
    ].copy()
    
    # Filter for DSH-like paths
    dsh_like = unknown_ops[
        unknown_ops['path_or_route'].astype(str).str.contains('/dls/|/dsh/|/delivery/', na=False, case=False, regex=True)
    ].copy()
    
    print(f"\n📊 Total UNKNOWN operations: {len(unknown_ops)}")
    print(f"📊 DSH-like UNKNOWN operations: {len(dsh_like)}")
    
    if len(dsh_like) > 0:
        print(f"\n⚠️  Found {len(dsh_like)} UNKNOWN ops that might belong to DSH:")
        for idx, op in dsh_like.head(5).iterrows():
            print(f"   {op['op_uid']}")
    
    results = {
        'total_unknown': len(unknown_ops),
        'dsh_like_unknown': len(dsh_like),
        'sample_unknown': dsh_like['op_uid'].head(10).tolist() if len(dsh_like) > 0 else []
    }
    
    return results


def generate_worklist(service_results, app_results, dashboard_results, unknown_results):
    """Generate consolidated worklist"""
    print("\n" + "="*80)
    print("WORKLIST GENERATION")
    print("="*80)
    
    tasks = []
    
    # Check if DSH service needs work
    if service_results['openapi_parity'] < 100 or service_results['trace_coverage'] < 100:
        print("⚠️  Service DSH needs work")
    else:
        print("✅ Service DSH: COMPLETE")
    
    # Check apps
    for app in app_results:
        if app['trace_coverage'] < 100:
            print(f"⚠️  {app['surface_id']}: {app['trace_coverage']:.1f}% traced")
        else:
            print(f"✅ {app['surface_id']}: COMPLETE")
    
    # Check dashboards
    for dash in dashboard_results:
        if dash['trace_coverage'] < 100 and dash['operations'] > 0:
            print(f"⚠️  {dash['dashboard_id']}: {dash['trace_coverage']:.1f}% traced")
        else:
            print(f"✅ {dash['dashboard_id']}: COMPLETE")
    
    # UNKNOWN ops
    if unknown_results['dsh_like_unknown'] > 0:
        tasks.append({
            'id': 'T-DSH-UNKNOWN-CLASSIFY-001',
            'type': 'REFINE',
            'risk': 'Medium',
            'description': f'Classify {unknown_results["dsh_like_unknown"]} UNKNOWN ops with DSH-like paths',
            'target_file': 'registry/master-ops/Master_OPERATIONS_UNIVERSE_normalized.csv',
            'affected_count': unknown_results['dsh_like_unknown'],
            'safe_for_auto': False,  # Needs verification
            'needs_manual': True
        })
    
    print(f"\n📋 Generated {len(tasks)} tasks")
    
    return tasks


def calculate_batch_score(service_results, app_results, dashboard_results, unknown_results):
    """Calculate overall batch score"""
    print("\n" + "="*80)
    print("BATCH SCORE CALCULATION")
    print("="*80)
    
    # Service score (40% weight)
    service_score = (service_results['openapi_parity'] * 0.4 + service_results['trace_coverage'] * 0.6)
    
    # Apps score (40% weight)
    if len(app_results) > 0:
        app_avg_coverage = sum(a['trace_coverage'] for a in app_results) / len(app_results)
        apps_score = app_avg_coverage
    else:
        apps_score = 0
    
    # Dashboards score (10% weight)
    if len(dashboard_results) > 0:
        dash_ops_total = sum(d['operations'] for d in dashboard_results)
        if dash_ops_total > 0:
            dash_traced_total = sum(d['traced_operations'] for d in dashboard_results)
            dash_score = (dash_traced_total / dash_ops_total * 100) if dash_ops_total > 0 else 100
        else:
            dash_score = 100  # No ops = considered complete
    else:
        dash_score = 0
    
    # UNKNOWN penalty (10% weight)
    unknown_penalty = (unknown_results['dsh_like_unknown'] / service_results['operations'] * 100) if service_results['operations'] > 0 else 0
    unknown_score = max(0, 100 - unknown_penalty)
    
    # Overall batch score
    batch_score = (
        service_score * 0.4 +
        apps_score * 0.4 +
        dash_score * 0.1 +
        unknown_score * 0.1
    )
    
    results = {
        'service_score': round(service_score, 1),
        'apps_score': round(apps_score, 1),
        'dashboards_score': round(dash_score, 1),
        'unknown_score': round(unknown_score, 1),
        'batch_overall_score': round(batch_score, 1)
    }
    
    print(f"\n🏆 Batch Scores:")
    print(f"   Service DSH (40%): {results['service_score']:.1f}/100")
    print(f"   Apps (40%): {results['apps_score']:.1f}/100")
    print(f"   Dashboards (10%): {results['dashboards_score']:.1f}/100")
    print(f"   UNKNOWN penalty (10%): {results['unknown_score']:.1f}/100")
    print(f"\n🏆 BATCH OVERALL SCORE: {results['batch_overall_score']:.1f}/100")
    
    return results


def main():
    """Main batch analysis"""
    print_header()
    
    ops_df, oas_df, screens_df, trace_df, vars_df = load_data()
    
    # 1. Service DSH
    service_results, dsh_ops = analyze_service_dsh(ops_df, oas_df, trace_df)
    
    # 2. Apps
    print("\n" + "="*80)
    print("COMPONENT 2: APPS (DSH Flows)")
    print("="*80)
    
    apps = [
        ('APP-USER', 'app-user'),
        ('APP-PARTNER', 'app-partner'),
        ('APP-CAPTAIN', 'app-captain'),
        ('APP-FIELD', 'app-field')
    ]
    
    app_results = []
    for surface_id, app_name in apps:
        result = analyze_app_surface(ops_df, screens_df, trace_df, surface_id, app_name)
        app_results.append(result)
    
    # 3. Dashboards
    print("\n" + "="*80)
    print("COMPONENT 3: DASHBOARDS (DSH)")
    print("="*80)
    
    dashboards = ['DASH-OPS', 'DASH-SUPPORT', 'DASH-FLEET']
    
    dashboard_results = []
    for dash_id in dashboards:
        result = analyze_dashboard(ops_df, screens_df, trace_df, dash_id)
        dashboard_results.append(result)
    
    # 4. UNKNOWN ops check
    unknown_results = check_unknown_ops(ops_df)
    
    # 5. Generate worklist
    worklist = generate_worklist(service_results, app_results, dashboard_results, unknown_results)
    
    # 6. Calculate batch score
    batch_scores = calculate_batch_score(service_results, app_results, dashboard_results, unknown_results)
    
    # Compile results
    analysis_results = {
        'batch_id': BATCH_ID,
        'batch_name': BATCH_NAME,
        'target_code': TARGET_CODE,
        'timestamp': datetime.now().isoformat(),
        'service': service_results,
        'apps': app_results,
        'dashboards': dashboard_results,
        'unknown_ops': unknown_results,
        'worklist': worklist,
        'scores': batch_scores
    }
    
    # Save
    OUTPUT_JSON.parent.mkdir(parents=True, exist_ok=True)
    with open(OUTPUT_JSON, 'w', encoding='utf-8') as f:
        json.dump(analysis_results, f, indent=2, ensure_ascii=False, default=str)
    
    print(f"\n✅ Saved: {OUTPUT_JSON.relative_to(REPO_ROOT)}")
    
    # Summary
    print("\n" + "="*80)
    print("BATCH 1.1 FINAL SUMMARY")
    print("="*80)
    print(f"\n🏆 DSH Stack Batch Score: {batch_scores['batch_overall_score']:.1f}/100")
    print(f"\n✅ Components Analyzed:")
    print(f"   Service DSH: {service_results['operations']} ops")
    print(f"   Apps: {len(app_results)} surfaces")
    print(f"   Dashboards: {len(dashboard_results)} dashboards")
    print(f"\n📋 Worklist Tasks: {len(worklist)}")
    
    if batch_scores['batch_overall_score'] >= 95:
        print(f"\n🎉 BATCH 1.1 COMPLETE - DSH STACK READY! 🎉")
    elif batch_scores['batch_overall_score'] >= 90:
        print(f"\n✅ BATCH 1.1 NEARLY COMPLETE - Minor work needed")
    else:
        print(f"\n⚠️  BATCH 1.1 needs more work")
    
    print("="*80)
    
    return analysis_results


if __name__ == "__main__":
    main()

