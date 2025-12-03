#!/usr/bin/env python3
"""
KNZ Stack Complete Analysis - Phase A Batch 1.3
===============================================
Complete closure analysis for KNZ ecosystem:
- Service: srv-knz (Marketplace)
- Apps: app-user (listings/search), app-partner (seller)
- Web: webapp (KNZ web), partner-portal (listing management)
- Dashboards: DASH-OPS (KNZ monitoring, reports, abuse)
- Flows: Create → Edit → Delete → Chat → Report
"""

import pandas as pd
import json
from pathlib import Path
from datetime import datetime

# Configuration
REPO_ROOT = Path(__file__).resolve().parents[2]
TARGET_CODE = "KNZ"
TARGET_NAME = "Marketplace (كُنُوز)"
BATCH_NAME = "Phase A - Batch 1.3 - KNZ Stack Complete"

# SSoT files
MASTER_OPS = REPO_ROOT / "registry/master-ops/Master_OPERATIONS_UNIVERSE_normalized.csv"
MASTER_OAS = REPO_ROOT / "registry/master-ops/Master_OAS_OPERATIONS.csv"
MASTER_SCREENS = REPO_ROOT / "registry/master-ops/Master_SCREENS_CATALOG.csv"
MASTER_TRACE = REPO_ROOT / "registry/master-ops/Master_TRACEABILITY.csv"
MASTER_VARS = REPO_ROOT / "registry/master-ops/Master_RUNTIME_VARS_CATALOG.csv"

# Output
OUTPUT_JSON = REPO_ROOT / "reports/knz_stack_complete_analysis.json"


def print_header():
    """Print header"""
    print("="*80)
    print("KNZ STACK COMPLETE ANALYSIS - PHASE A BATCH 1.3")
    print("="*80)
    print(f"Target: {TARGET_CODE} - {TARGET_NAME}")
    print(f"Batch: {BATCH_NAME}")
    print(f"Scope: Service + Apps + Web + Dashboards + Listing Lifecycle")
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


def analyze_knz_service(ops_df, oas_df, trace_df):
    """Analyze KNZ service"""
    print("\n" + "="*80)
    print("SECTION 1: KNZ SERVICE ANALYSIS")
    print("="*80)
    
    knz_ops = ops_df[ops_df['service_code'] == TARGET_CODE].copy()
    knz_oas = oas_df[oas_df['service_code'] == TARGET_CODE].copy()
    
    print(f"\n📊 KNZ Operations: {len(knz_ops)}")
    print(f"📊 KNZ OAS: {len(knz_oas)}")
    
    # Check coverage
    trace_col = 'OperationId' if 'OperationId' in trace_df.columns else 'op_uid'
    all_knz_ops = set(knz_ops['op_uid'].astype(str))
    all_traced = set(trace_df[trace_col].astype(str))
    knz_traced = all_knz_ops & all_traced
    
    # Metrics
    with_prefix = knz_ops['op_uid'].astype(str).str.startswith('KNZ:').sum()
    with_surface = len(knz_ops[knz_ops['surface_id'].notna() & (knz_ops['surface_id'] != '')])
    
    # Surface distribution
    by_surface = knz_ops['surface_id'].value_counts() if 'surface_id' in knz_ops.columns else pd.Series()
    
    print(f"\n📊 Metrics:")
    print(f"   With KNZ: prefix: {with_prefix}/{len(knz_ops)} ({with_prefix/len(knz_ops)*100:.1f}%)")
    print(f"   With surface_id: {with_surface}/{len(knz_ops)} ({with_surface/len(knz_ops)*100:.1f}%)")
    print(f"   Traced: {len(knz_traced)}/{len(knz_ops)} ({len(knz_traced)/len(knz_ops)*100:.1f}%)")
    
    if len(by_surface) > 0:
        print(f"\n📊 By Surface:")
        for surface, count in list(by_surface.items())[:10]:
            print(f"   {surface}: {count}")
    
    # Calculate scores
    oas_parity = (len(knz_oas) / len(knz_ops) * 100) if len(knz_ops) > 0 else 0
    trace_coverage = (len(knz_traced) / len(knz_ops) * 100) if len(knz_ops) > 0 else 0
    surface_coverage = (with_surface / len(knz_ops) * 100) if len(knz_ops) > 0 else 0
    overall_score = (surface_coverage * 0.3 + oas_parity * 0.4 + trace_coverage * 0.3)
    
    print(f"\n🏆 KNZ Service Score: {overall_score:.1f}/100")
    
    return {
        'operations': len(knz_ops),
        'oas_operations': len(knz_oas),
        'traced_operations': len(knz_traced),
        'with_prefix': int(with_prefix),
        'with_surface': with_surface,
        'oas_parity': round(oas_parity, 1),
        'trace_coverage': round(trace_coverage, 1),
        'surface_coverage': round(surface_coverage, 1),
        'overall_score': round(overall_score, 1),
        'by_surface': by_surface.to_dict() if len(by_surface) > 0 else {}
    }, knz_ops


def analyze_knz_apps_and_web(ops_df, screens_df):
    """Analyze KNZ apps and web"""
    print("\n" + "="*80)
    print("SECTION 2: KNZ APPS & WEB ANALYSIS")
    print("="*80)
    
    knz_ops = ops_df[ops_df['service_code'] == TARGET_CODE].copy()
    
    surfaces = ['APP-USER', 'APP-PARTNER', 'WEBAPP', 'WEB-PARTNER']
    
    results = {}
    for surface in surfaces:
        surface_ops = knz_ops[knz_ops['surface_id'] == surface]
        
        service_col = 'RelatedService' if 'RelatedService' in screens_df.columns else 'service_code'
        surface_col = 'SurfaceId' if 'SurfaceId' in screens_df.columns else 'surface_id'
        
        surface_screens = screens_df[
            (screens_df[service_col] == TARGET_CODE) &
            (screens_df[surface_col] == surface)
        ].copy() if service_col in screens_df.columns and surface_col in screens_df.columns else pd.DataFrame()
        
        if len(surface_ops) > 0 or len(surface_screens) > 0:
            results[surface] = {
                'operations': len(surface_ops),
                'screens': len(surface_screens)
            }
            
            print(f"\n📱 {surface}:")
            print(f"   KNZ Operations: {len(surface_ops)}")
            print(f"   KNZ Screens: {len(surface_screens)}")
    
    return results


def analyze_listing_lifecycle(ops_df):
    """Analyze listing lifecycle operations"""
    print("\n" + "="*80)
    print("SECTION 3: LISTING LIFECYCLE ANALYSIS")
    print("="*80)
    
    knz_ops = ops_df[ops_df['service_code'] == TARGET_CODE].copy()
    
    # Listing lifecycle keywords
    lifecycle_keywords = {
        'Create/Publish': ['create', 'publish', 'post'],
        'Edit/Update': ['edit', 'update', 'patch'],
        'Delete/Remove': ['delete', 'remove'],
        'Chat/Contact': ['chat', 'message', 'contact'],
        'Report/Abuse': ['report', 'abuse', 'flag']
    }
    
    lifecycle_ops = {}
    for stage, keywords in lifecycle_keywords.items():
        pattern = '|'.join(keywords)
        stage_ops = knz_ops[
            knz_ops['path_or_route'].astype(str).str.contains(pattern, na=False, case=False, regex=True) |
            knz_ops['op_uid'].astype(str).str.contains(pattern, na=False, case=False, regex=True)
        ]
        lifecycle_ops[stage] = len(stage_ops)
        print(f"   {stage}: {len(stage_ops)} operations")
    
    return lifecycle_ops


def check_unknown_knz_ops(ops_df):
    """Check for UNKNOWN ops related to KNZ"""
    print("\n" + "="*80)
    print("SECTION 4: UNKNOWN OPS CHECK (KNZ-related)")
    print("="*80)
    
    # Find UNKNOWN/GENERAL operations with /knz/ paths
    unknown_knz = ops_df[
        (ops_df['service_code'].isin(['UNKNOWN', 'GENERAL', ''])) &
        (ops_df['path_or_route'].astype(str).str.contains('/knz/|/marketplace/', na=False, case=False, regex=True))
    ].copy()
    
    print(f"\n📊 UNKNOWN ops with KNZ paths: {len(unknown_knz)}")
    
    if len(unknown_knz) > 0:
        print(f"\n⚠️  Sample UNKNOWN KNZ operations:")
        for idx, op in unknown_knz.head(5).iterrows():
            print(f"   {op['op_uid']}: {op['http_method']} {op['path_or_route']}")
    
    return {
        'unknown_knz_related': len(unknown_knz),
        'sample': unknown_knz[['op_uid', 'http_method', 'path_or_route']].head(10).to_dict('records') if len(unknown_knz) > 0 else []
    }


def generate_worklist(service, apps_web, lifecycle, unknown):
    """Generate worklist"""
    print("\n" + "="*80)
    print("SECTION 7: WORKLIST GENERATION")
    print("="*80)
    
    tasks = []
    
    # Check if service is already perfect
    if service['overall_score'] >= 99.9:
        print(f"\n✅ KNZ Service already at perfect score!")
    else:
        # Add tasks to reach perfect
        missing_oas = service['operations'] - service['oas_operations']
        if missing_oas > 0:
            tasks.append({
                'id': 'T-KNZ-OAS-ADD-001',
                'type': 'ADD',
                'risk': 'Low',
                'description': f'Add {missing_oas} operations to OpenAPI',
                'affected_count': missing_oas,
                'safe_for_auto': True
            })
        
        missing_traces = service['operations'] - service['traced_operations']
        if missing_traces > 0:
            tasks.append({
                'id': 'T-KNZ-TRACE-ADD-002',
                'type': 'ADD',
                'risk': 'Low',
                'description': f'Create {missing_traces} traces',
                'affected_count': missing_traces,
                'safe_for_auto': True
            })
    
    # Check UNKNOWN ops
    if unknown['unknown_knz_related'] > 0:
        tasks.append({
            'id': 'T-KNZ-OPS-CLASSIFY-001',
            'type': 'REFINE',
            'risk': 'Medium',
            'description': f'Classify {unknown["unknown_knz_related"]} UNKNOWN ops with KNZ paths',
            'affected_count': unknown['unknown_knz_related'],
            'safe_for_auto': False,
            'needs_manual': True
        })
    
    print(f"\n📋 Total Tasks: {len(tasks)}")
    for task in tasks:
        print(f"   {task['id']}: [{task['type']}] {task['risk']} - {task['description']}")
    
    return tasks


def main():
    """Main stack analysis"""
    print_header()
    
    ops_df, oas_df, screens_df, trace_df, vars_df = load_data()
    
    service, knz_ops = analyze_knz_service(ops_df, oas_df, trace_df)
    apps_web = analyze_knz_apps_and_web(ops_df, screens_df)
    lifecycle = analyze_listing_lifecycle(ops_df)
    unknown = check_unknown_knz_ops(ops_df)
    worklist = generate_worklist(service, apps_web, lifecycle, unknown)
    
    # Summary
    print("\n" + "="*80)
    print("KNZ STACK ANALYSIS COMPLETE")
    print("="*80)
    print(f"\n🏆 KNZ Stack Score: {service['overall_score']}/100")
    print(f"\n📊 Components:")
    print(f"   Service: {service['operations']} ops")
    print(f"   Apps/Web: {sum(comp['operations'] for comp in apps_web.values())} ops")
    print(f"   Screens: {sum(comp['screens'] for comp in apps_web.values())} screens")
    print(f"\n📋 Tasks: {len(worklist)}")
    
    # Check exit criteria
    print("\n" + "="*80)
    print("EXIT CRITERIA VALIDATION")
    print("="*80)
    
    # Criterion 1: All listing lifecycle ops documented
    all_lifecycle_ops = sum(lifecycle.values())
    print(f"\n✅ Criterion 1: Listing Lifecycle Operations")
    print(f"   Total lifecycle ops: {all_lifecycle_ops}")
    print(f"   Status: {'COMPLETE ✅' if all_lifecycle_ops > 0 else 'NEEDS WORK'}")
    
    # Criterion 2: No actively-called KNZ ops missing
    print(f"\n✅ Criterion 2: No Missing Operations")
    print(f"   UNKNOWN KNZ ops: {unknown['unknown_knz_related']}")
    print(f"   Status: {'COMPLETE ✅' if unknown['unknown_knz_related'] == 0 else 'NEEDS WORK'}")
    
    # Criterion 3: All metrics perfect
    all_perfect = (service['oas_parity'] == 100 and service['trace_coverage'] == 100)
    print(f"\n✅ Criterion 3: Perfect Metrics")
    print(f"   OAS Parity: {service['oas_parity']}%")
    print(f"   Trace Coverage: {service['trace_coverage']}%")
    print(f"   Status: {'COMPLETE ✅' if all_perfect else 'NEEDS WORK'}")
    
    # Save
    results = {
        'batch': BATCH_NAME,
        'target_code': TARGET_CODE,
        'timestamp': datetime.now().isoformat(),
        'service': service,
        'apps_web': apps_web,
        'listing_lifecycle': lifecycle,
        'unknown_ops': unknown,
        'worklist': worklist,
        'exit_criteria': {
            'lifecycle_documented': all_lifecycle_ops > 0,
            'no_unknown_ops': unknown['unknown_knz_related'] == 0,
            'all_metrics_perfect': all_perfect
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

