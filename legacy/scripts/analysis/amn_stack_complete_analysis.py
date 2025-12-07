#!/usr/bin/env python3
"""
AMN Stack Complete Analysis - Phase A Batch 1.2
===============================================
Complete closure analysis for AMN ecosystem:
- Service: srv-amn (Safe Taxi / Ride-hailing)
- Apps: app-user (rides), app-captain (driver)
- Dashboards: DASH-OPS (AMN monitoring)
- Trip lifecycle: Request → Accept → Pickup → Start → Complete → Cancel
"""

import pandas as pd
import json
from pathlib import Path
from datetime import datetime

# Configuration
REPO_ROOT = Path(__file__).resolve().parents[2]
TARGET_CODE = "AMN"
TARGET_NAME = "Safe Taxi / Ride-hailing"
BATCH_NAME = "Phase A - Batch 1.2 - AMN Stack Complete"

# SSoT files
MASTER_OPS = REPO_ROOT / "registry/master-ops/Master_OPERATIONS_UNIVERSE_normalized.csv"
MASTER_OAS = REPO_ROOT / "registry/master-ops/Master_OAS_OPERATIONS.csv"
MASTER_SCREENS = REPO_ROOT / "registry/master-ops/Master_SCREENS_CATALOG.csv"
MASTER_TRACE = REPO_ROOT / "registry/master-ops/Master_TRACEABILITY.csv"
MASTER_VARS = REPO_ROOT / "registry/master-ops/Master_RUNTIME_VARS_CATALOG.csv"

# Output
OUTPUT_JSON = REPO_ROOT / "reports/amn_stack_complete_analysis.json"


def print_header():
    """Print header"""
    print("="*80)
    print("AMN STACK COMPLETE ANALYSIS - PHASE A BATCH 1.2")
    print("="*80)
    print(f"Target: {TARGET_CODE} - {TARGET_NAME}")
    print(f"Batch: {BATCH_NAME}")
    print(f"Scope: Service + Apps + Dashboards + Trip Lifecycle")
    print(f"Timestamp: {datetime.now().isoformat()}")
    print("="*80)


def load_data():
    """Load data"""
    print("\n📥 Loading SSoT data...")
    
    ops_df = pd.read_csv(MASTER_OPS, encoding='utf-8-sig', low_memory=False)
    oas_df = pd.read_csv(MASTER_OAS, encoding='utf-8-sig', low_memory=False)
    screens_df = pd.read_csv(MASTER_SCREENS, encoding='utf-8-sig', low_memory=False)
    trace_df = pd.read_csv(MASTER_TRACE, encoding='utf-8-sig', low_memory=False)
    vars_df = pd.read_csv(MASTER_VARS, encoding='utf-8-sig', low_memory=False) if MASTER_VARS.exists() else pd.DataFrame()
    
    print(f"✅ Loaded: {len(ops_df)} ops, {len(oas_df)} OAS, {len(screens_df)} screens, {len(trace_df)} traces, {len(vars_df)} vars")
    
    return ops_df, oas_df, screens_df, trace_df, vars_df


def analyze_amn_service(ops_df, oas_df, trace_df):
    """Analyze AMN service"""
    print("\n" + "="*80)
    print("SECTION 1: AMN SERVICE ANALYSIS")
    print("="*80)
    
    amn_ops = ops_df[ops_df['service_code'] == TARGET_CODE].copy()
    amn_oas = oas_df[oas_df['service_code'] == TARGET_CODE].copy()
    
    print(f"\n📊 AMN Operations: {len(amn_ops)}")
    print(f"📊 AMN OAS: {len(amn_oas)}")
    
    # Check coverage
    trace_col = 'OperationId' if 'OperationId' in trace_df.columns else 'op_uid'
    all_amn_ops = set(amn_ops['op_uid'].astype(str))
    all_traced = set(trace_df[trace_col].astype(str))
    amn_traced = all_amn_ops & all_traced
    
    # Metrics
    has_oas_key = 'oas_key' in amn_ops.columns
    has_trace_key = 'trace_key' in amn_ops.columns
    
    with_oas = len(amn_ops[amn_ops['oas_key'].notna() & (amn_ops['oas_key'] != '')]) if has_oas_key else 0
    with_surface = len(amn_ops[amn_ops['surface_id'].notna() & (amn_ops['surface_id'] != '')])
    with_prefix = amn_ops['op_uid'].astype(str).str.startswith('AMN:').sum()
    
    # Surface distribution
    by_surface = amn_ops['surface_id'].value_counts() if 'surface_id' in amn_ops.columns else pd.Series()
    
    print(f"\n📊 Metrics:")
    print(f"   With AMN: prefix: {with_prefix}/{len(amn_ops)} ({with_prefix/len(amn_ops)*100:.1f}%)")
    print(f"   With surface_id: {with_surface}/{len(amn_ops)} ({with_surface/len(amn_ops)*100:.1f}%)")
    print(f"   With oas_key: {with_oas}/{len(amn_ops)} ({with_oas/len(amn_ops)*100:.1f}%)")
    print(f"   Traced: {len(amn_traced)}/{len(amn_ops)} ({len(amn_traced)/len(amn_ops)*100:.1f}%)")
    
    if len(by_surface) > 0:
        print(f"\n📊 By Surface:")
        for surface, count in by_surface.items():
            print(f"   {surface}: {count}")
    
    # OAS parity
    oas_parity = (len(amn_oas) / len(amn_ops) * 100) if len(amn_ops) > 0 else 0
    trace_coverage = (len(amn_traced) / len(amn_ops) * 100) if len(amn_ops) > 0 else 0
    surface_coverage = (with_surface / len(amn_ops) * 100) if len(amn_ops) > 0 else 0
    
    overall_score = (surface_coverage * 0.3 + oas_parity * 0.4 + trace_coverage * 0.3)
    
    print(f"\n🏆 AMN Service Score: {overall_score:.1f}/100")
    
    return {
        'operations': len(amn_ops),
        'oas_operations': len(amn_oas),
        'traced_operations': len(amn_traced),
        'with_prefix': int(with_prefix),
        'without_prefix': len(amn_ops) - with_prefix,
        'with_surface': with_surface,
        'with_oas_key': with_oas,
        'oas_parity': round(oas_parity, 1),
        'trace_coverage': round(trace_coverage, 1),
        'surface_coverage': round(surface_coverage, 1),
        'overall_score': round(overall_score, 1),
        'by_surface': by_surface.to_dict() if len(by_surface) > 0 else {}
    }, amn_ops


def analyze_amn_apps(ops_df, screens_df):
    """Analyze AMN apps"""
    print("\n" + "="*80)
    print("SECTION 2: AMN APPS ANALYSIS")
    print("="*80)
    
    amn_ops = ops_df[ops_df['service_code'] == TARGET_CODE].copy()
    
    app_surfaces = ['APP-USER', 'APP-CAPTAIN']
    
    results = {}
    for surface in app_surfaces:
        surface_ops = amn_ops[amn_ops['surface_id'] == surface]
        
        service_col = 'RelatedService' if 'RelatedService' in screens_df.columns else 'service_code'
        surface_col = 'SurfaceId' if 'SurfaceId' in screens_df.columns else 'surface_id'
        
        surface_screens = screens_df[
            (screens_df[service_col] == TARGET_CODE) &
            (screens_df[surface_col] == surface)
        ].copy() if service_col in screens_df.columns and surface_col in screens_df.columns else pd.DataFrame()
        
        results[surface] = {
            'operations': len(surface_ops),
            'screens': len(surface_screens)
        }
        
        print(f"\n📱 {surface}:")
        print(f"   AMN Operations: {len(surface_ops)}")
        print(f"   AMN Screens: {len(surface_screens)}")
    
    return results


def analyze_trip_lifecycle(ops_df):
    """Analyze trip lifecycle operations"""
    print("\n" + "="*80)
    print("SECTION 3: TRIP LIFECYCLE ANALYSIS")
    print("="*80)
    
    amn_ops = ops_df[ops_df['service_code'] == TARGET_CODE].copy()
    
    # Trip lifecycle keywords
    lifecycle_keywords = {
        'Request': ['request', 'create', 'book'],
        'Accept': ['accept', 'assign'],
        'Start': ['start', 'pickup', 'begin'],
        'Complete': ['complete', 'finish', 'end'],
        'Cancel': ['cancel', 'reject'],
        'No-Show': ['no-show', 'noshow']
    }
    
    lifecycle_ops = {}
    for stage, keywords in lifecycle_keywords.items():
        pattern = '|'.join(keywords)
        stage_ops = amn_ops[
            amn_ops['path_or_route'].astype(str).str.contains(pattern, na=False, case=False, regex=True) |
            amn_ops['op_uid'].astype(str).str.contains(pattern, na=False, case=False, regex=True)
        ]
        lifecycle_ops[stage] = len(stage_ops)
        print(f"   {stage}: {len(stage_ops)} operations")
    
    return lifecycle_ops


def generate_worklist(service, apps):
    """Generate worklist"""
    print("\n" + "="*80)
    print("SECTION 7: WORKLIST GENERATION")
    print("="*80)
    
    tasks = []
    
    # Task 1: Fix prefixes
    if service['without_prefix'] > 0:
        tasks.append({
            'id': 'T-AMN-OPS-REFINE-001',
            'type': 'REFINE',
            'risk': 'Low',
            'description': f'Fix {service["without_prefix"]} operations without AMN: prefix',
            'target_file': 'registry/master-ops/Master_OPERATIONS_UNIVERSE_normalized.csv',
            'affected_count': service['without_prefix'],
            'safe_for_auto': True
        })
    
    # Task 2: Improve OAS parity
    missing_oas = service['operations'] - service['oas_operations']
    if missing_oas > 0:
        tasks.append({
            'id': 'T-AMN-OAS-ADD-002',
            'type': 'ADD',
            'risk': 'Low',
            'description': f'Add {missing_oas} operations to improve OpenAPI parity',
            'target_file': 'oas/services/amn/openapi_generated.yaml',
            'affected_count': missing_oas,
            'safe_for_auto': True
        })
    
    # Task 3: Improve trace coverage
    missing_traces = service['operations'] - service['traced_operations']
    if missing_traces > 0:
        tasks.append({
            'id': 'T-AMN-TRACE-ADD-003',
            'type': 'ADD',
            'risk': 'Low',
            'description': f'Create {missing_traces} missing traces',
            'target_file': 'registry/master-ops/Master_TRACEABILITY.csv',
            'affected_count': missing_traces,
            'safe_for_auto': True
        })
    
    print(f"\n📋 Total Tasks: {len(tasks)}")
    for task in tasks:
        print(f"   {task['id']}: [{task['type']}] {task['risk']} - {task['description']}")
    
    return tasks


def main():
    """Main analysis"""
    print_header()
    
    ops_df, oas_df, screens_df, trace_df, vars_df = load_data()
    
    service, amn_ops = analyze_amn_service(ops_df, oas_df, trace_df)
    apps = analyze_amn_apps(ops_df, screens_df)
    lifecycle = analyze_trip_lifecycle(ops_df)
    worklist = generate_worklist(service, apps)
    
    # Summary
    print("\n" + "="*80)
    print("AMN STACK ANALYSIS COMPLETE")
    print("="*80)
    print(f"\n🏆 AMN Stack Score: {service['overall_score']}/100")
    print(f"\n📊 Components:")
    print(f"   Service: {service['operations']} ops")
    print(f"   Apps: {sum(app['operations'] for app in apps.values())} ops, {sum(app['screens'] for app in apps.values())} screens")
    print(f"\n📋 Tasks: {len(worklist)}")
    
    # Save
    results = {
        'batch': BATCH_NAME,
        'target_code': TARGET_CODE,
        'timestamp': datetime.now().isoformat(),
        'service': service,
        'apps': apps,
        'trip_lifecycle': lifecycle,
        'worklist': worklist
    }
    
    OUTPUT_JSON.parent.mkdir(parents=True, exist_ok=True)
    with open(OUTPUT_JSON, 'w', encoding='utf-8') as f:
        json.dump(results, f, indent=2, ensure_ascii=False, default=str)
    
    print(f"\n✅ Saved: {OUTPUT_JSON.relative_to(REPO_ROOT)}")
    print("="*80)
    
    return results


if __name__ == "__main__":
    main()

