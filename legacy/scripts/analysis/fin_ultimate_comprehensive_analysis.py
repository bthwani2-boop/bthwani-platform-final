#!/usr/bin/env python3
"""
FIN Ultimate Comprehensive Analysis
===================================
FINAL SERVICE! Universal Template Analysis for FIN.
"""

import pandas as pd
import json
from pathlib import Path
from datetime import datetime
from collections import defaultdict

# Configuration
REPO_ROOT = Path(__file__).resolve().parents[2]
TARGET_TYPE = "service"
TARGET_CODE = "FIN"
TARGET_REF = "SRV-FIN-01"
TARGET_NAME = "Unified Finance Service"
TARGET_DESCRIPTION = "Horizontal finance service (UFS) for platform-wide financial operations"

# SSoT files
MASTER_OPS = REPO_ROOT / "registry/master-ops/Master_OPERATIONS_UNIVERSE_normalized.csv"
MASTER_OAS = REPO_ROOT / "registry/master-ops/Master_OAS_OPERATIONS.csv"
MASTER_SCREENS = REPO_ROOT / "registry/master-ops/Master_SCREENS_CATALOG.csv"
MASTER_TRACE = REPO_ROOT / "registry/master-ops/Master_TRACEABILITY.csv"
MASTER_VARS = REPO_ROOT / "registry/master-ops/Master_RUNTIME_VARS_CATALOG.csv"

# Output
OUTPUT_JSON = REPO_ROOT / "reports/fin_ultimate_comprehensive_analysis.json"


def print_header():
    """Print header"""
    print("="*80)
    print("FIN ULTIMATE COMPREHENSIVE ANALYSIS")
    print("="*80)
    print(f"🎯 FINAL SERVICE - Platform 100% Push!")
    print(f"Template: Universal Target Analysis v1.0")
    print(f"Target: {TARGET_CODE} - {TARGET_NAME}")
    print(f"Timestamp: {datetime.now().isoformat()}")
    print("="*80)


def load_data():
    """Load all SSoT data"""
    print("\n📥 Loading SSoT data...")
    
    ops_df = pd.read_csv(MASTER_OPS, encoding='utf-8-sig', low_memory=False)
    oas_df = pd.read_csv(MASTER_OAS, encoding='utf-8-sig', low_memory=False)
    screens_df = pd.read_csv(MASTER_SCREENS, encoding='utf-8-sig', low_memory=False)
    trace_df = pd.read_csv(MASTER_TRACE, encoding='utf-8-sig', low_memory=False)
    vars_df = pd.read_csv(MASTER_VARS, encoding='utf-8-sig', low_memory=False) if MASTER_VARS.exists() else pd.DataFrame()
    
    print(f"✅ Loaded: {len(ops_df)} ops, {len(oas_df)} OAS, {len(screens_df)} screens, {len(trace_df)} traces")
    
    return ops_df, oas_df, screens_df, trace_df, vars_df


def step1_universe_snapshot(ops_df):
    """Step 1: Universe snapshot"""
    print("\n" + "="*80)
    print("STEP 1: FIN Operations Universe Snapshot")
    print("="*80)
    
    # Filter FIN operations
    fin_ops = ops_df[ops_df['service_code'] == TARGET_CODE].copy()
    
    print(f"\n📊 FIN Operations in Universe: {len(fin_ops)}")
    
    if len(fin_ops) == 0:
        print("⚠️  No operations found with service_code='FIN'")
        print("   Searching for operations with /fin/ in path...")
        fin_ops = ops_df[
            ops_df['path_or_route'].astype(str).str.contains('/fin/', na=False, case=False)
        ].copy()
        print(f"   Found {len(fin_ops)} operations with /fin/ in path")
    
    # Analyze dimensions
    if len(fin_ops) > 0:
        has_oas_key = 'oas_key' in fin_ops.columns
        has_trace_key = 'trace_key' in fin_ops.columns
        
        with_oas = len(fin_ops[fin_ops['oas_key'].notna() & (fin_ops['oas_key'] != '')]) if has_oas_key else 0
        with_trace = len(fin_ops[fin_ops['trace_key'].notna() & (fin_ops['trace_key'] != '')]) if has_trace_key else 0
        with_surface = len(fin_ops[fin_ops['surface_id'].notna() & (fin_ops['surface_id'] != '')])
        
        by_surface = fin_ops['surface_id'].value_counts() if 'surface_id' in fin_ops.columns else pd.Series()
        by_method = fin_ops['http_method'].value_counts() if 'http_method' in fin_ops.columns else pd.Series()
        by_prefix = fin_ops['op_uid'].astype(str).str.startswith('FIN:').sum() if 'op_uid' in fin_ops.columns else 0
    else:
        with_oas = with_trace = with_surface = by_prefix = 0
        by_surface = by_method = pd.Series()
    
    results = {
        'total_operations': len(fin_ops),
        'with_oas_key': with_oas,
        'without_oas_key': len(fin_ops) - with_oas,
        'with_trace_key': with_trace,
        'without_trace_key': len(fin_ops) - with_trace,
        'with_surface_id': with_surface,
        'without_surface_id': len(fin_ops) - with_surface,
        'with_fin_prefix': int(by_prefix),
        'by_surface': by_surface.to_dict() if len(by_surface) > 0 else {},
        'by_method': by_method.to_dict() if len(by_method) > 0 else {}
    }
    
    print(f"\n✅ oas_key: {with_oas}/{len(fin_ops)} ({with_oas/len(fin_ops)*100:.1f}%)" if len(fin_ops) > 0 else "N/A")
    print(f"✅ trace_key: {with_trace}/{len(fin_ops)} ({with_trace/len(fin_ops)*100:.1f}%)" if len(fin_ops) > 0 else "N/A")
    print(f"✅ surface_id: {with_surface}/{len(fin_ops)} ({with_surface/len(fin_ops)*100:.1f}%)" if len(fin_ops) > 0 else "N/A")
    print(f"✅ FIN: prefix: {int(by_prefix)}/{len(fin_ops)} ({by_prefix/len(fin_ops)*100:.1f}%)" if len(fin_ops) > 0 else "N/A")
    
    if len(by_surface) > 0:
        print(f"\n📊 By Surface:")
        for surface, count in list(by_surface.items())[:10]:
            print(f"   {surface}: {count}")
    
    if len(by_method) > 0:
        print(f"\n📊 By Method:")
        for method, count in by_method.items():
            print(f"   {method}: {count}")
    
    return results, fin_ops


def step2_openapi_parity(oas_df, fin_ops):
    """Step 2: OpenAPI parity"""
    print("\n" + "="*80)
    print("STEP 2: OpenAPI Parity Analysis")
    print("="*80)
    
    # Filter FIN OAS
    fin_oas = oas_df[oas_df['service_code'] == TARGET_CODE].copy()
    
    print(f"\n📊 FIN OAS Operations: {len(fin_oas)}")
    
    # Calculate parity
    if len(fin_ops) > 0:
        universe_paths = set(fin_ops['path_or_route'].dropna().astype(str))
        oas_paths = set(fin_oas['path'].dropna().astype(str)) if len(fin_oas) > 0 and 'path' in fin_oas.columns else set()
        
        matched = universe_paths & oas_paths
        universe_only = universe_paths - oas_paths
        oas_only = oas_paths - universe_paths
        
        parity_rate = (len(matched) / len(universe_paths) * 100) if len(universe_paths) > 0 else 0
    else:
        matched = set()
        universe_only = set()
        oas_only = set()
        parity_rate = 0
    
    results = {
        'oas_operations': len(fin_oas),
        'matched': len(matched),
        'universe_only': len(universe_only),
        'oas_only': len(oas_only),
        'parity_rate': round(parity_rate, 1)
    }
    
    print(f"\n✅ Matched: {len(matched)}")
    print(f"⚠️  Universe only: {len(universe_only)}")
    print(f"⚠️  OAS only: {len(oas_only)}")
    print(f"📊 Parity rate: {parity_rate:.1f}%")
    
    return results


def step4_frontend_traceability(fin_ops, screens_df, trace_df):
    """Step 4: Frontend traceability"""
    print("\n" + "="*80)
    print("STEP 4: Frontend Traceability Analysis")
    print("="*80)
    
    # Find FIN screens
    service_col = 'RelatedService' if 'RelatedService' in screens_df.columns else 'service_code'
    fin_screens = screens_df[screens_df[service_col] == TARGET_CODE].copy() if service_col in screens_df.columns else pd.DataFrame()
    
    print(f"\n📊 FIN Screens: {len(fin_screens)}")
    
    # Find FIN traces
    if len(fin_ops) > 0:
        trace_col = 'OperationId' if 'OperationId' in trace_df.columns else 'op_uid'
        all_fin_ops = set(fin_ops['op_uid'].astype(str))
        all_traced = set(trace_df[trace_col].astype(str))
        fin_traced = all_fin_ops & all_traced
        fin_untraced = all_fin_ops - all_traced
        
        trace_coverage = (len(fin_traced) / len(all_fin_ops) * 100) if len(all_fin_ops) > 0 else 0
    else:
        fin_traced = set()
        fin_untraced = set()
        trace_coverage = 0
    
    results = {
        'total_screens': len(fin_screens),
        'traced_operations': len(fin_traced),
        'untraced_operations': len(fin_untraced),
        'trace_coverage': round(trace_coverage, 1)
    }
    
    print(f"📊 Traced operations: {len(fin_traced)}")
    print(f"📊 Untraced operations: {len(fin_untraced)}")
    print(f"📊 Trace coverage: {trace_coverage:.1f}%")
    
    return results


def calculate_scores(step1, step2, step4):
    """Calculate scores"""
    total_ops = step1['total_operations']
    if total_ops == 0:
        return {'surface_coverage': 0, 'openapi_parity': 0, 'trace_coverage': 0, 'overall_score': 0}
    
    surface_coverage = (step1['with_surface_id'] / total_ops * 100)
    openapi_parity = step2['parity_rate']
    trace_coverage = step4['trace_coverage']
    overall_score = (surface_coverage * 0.3 + openapi_parity * 0.4 + trace_coverage * 0.3)
    
    return {
        'surface_coverage': round(surface_coverage, 1),
        'openapi_parity': round(openapi_parity, 1),
        'trace_coverage': round(trace_coverage, 1),
        'overall_score': round(overall_score, 1)
    }


def generate_worklist(step1, step2, step4, scores):
    """Generate worklist"""
    print("\n" + "="*80)
    print("STEP 6: Generating Execution Worklist")
    print("="*80)
    
    if step1['total_operations'] == 0:
        print("⚠️  No FIN operations found!")
        return []
    
    tasks = []
    task_id = 1
    
    # Task 1: Fix prefixes
    if step1['with_fin_prefix'] < step1['total_operations']:
        missing = step1['total_operations'] - step1['with_fin_prefix']
        tasks.append({
            'id': f'T-{TARGET_CODE}-OPS-REFINE-{task_id:03d}',
            'type': 'REFINE',
            'risk': 'Low',
            'description': f'Fix {missing} operations without FIN: prefix',
            'target_file': 'registry/master-ops/Master_OPERATIONS_UNIVERSE_normalized.csv',
            'affected_count': missing,
            'safe_for_auto': True
        })
        task_id += 1
    
    # Task 2: OpenAPI
    if step2['universe_only'] > 0:
        tasks.append({
            'id': f'T-{TARGET_CODE}-OAS-ADD-{task_id:03d}',
            'type': 'ADD',
            'risk': 'Low',
            'description': f'Add {step2["universe_only"]} operations to OpenAPI',
            'target_file': 'oas/services/fin/openapi_generated.yaml',
            'affected_count': step2['universe_only'],
            'safe_for_auto': True
        })
        task_id += 1
    
    # Task 3: Traces
    if step4['untraced_operations'] > 0:
        tasks.append({
            'id': f'T-{TARGET_CODE}-TRACE-ADD-{task_id:03d}',
            'type': 'ADD',
            'risk': 'Low',
            'description': f'Create {step4["untraced_operations"]} traces',
            'target_file': 'registry/master-ops/Master_TRACEABILITY.csv',
            'affected_count': step4['untraced_operations'],
            'safe_for_auto': True
        })
        task_id += 1
    
    print(f"\n✅ Generated {len(tasks)} tasks")
    for task in tasks:
        print(f"   {task['id']}: {task['description']}")
    
    return tasks


def main():
    """Main analysis"""
    print_header()
    
    ops_df, oas_df, screens_df, trace_df, vars_df = load_data()
    
    step1, fin_ops = step1_universe_snapshot(ops_df)
    step2 = step2_openapi_parity(oas_df, fin_ops)
    step4 = step4_frontend_traceability(fin_ops, screens_df, trace_df)
    
    scores = calculate_scores(step1, step2, step4)
    worklist = generate_worklist(step1, step2, step4, scores)
    
    # Summary
    print("\n" + "="*80)
    print("FINAL SUMMARY")
    print("="*80)
    print(f"\n🏆 FIN Overall Score: {scores['overall_score']}/100")
    print(f"   Surface Coverage: {scores['surface_coverage']}%")
    print(f"   OpenAPI Parity: {scores['openapi_parity']}%")
    print(f"   Trace Coverage: {scores['trace_coverage']}%")
    print(f"\n📋 Tasks: {len(worklist)}")
    
    # Save
    analysis_results = {
        'target': {
            'type': TARGET_TYPE,
            'code': TARGET_CODE,
            'ref': TARGET_REF,
            'name': TARGET_NAME,
            'description': TARGET_DESCRIPTION
        },
        'timestamp': datetime.now().isoformat(),
        'step1_universe': step1,
        'step2_openapi': step2,
        'step4_frontend': step4,
        'scores': scores,
        'worklist': worklist
    }
    
    OUTPUT_JSON.parent.mkdir(parents=True, exist_ok=True)
    with open(OUTPUT_JSON, 'w', encoding='utf-8') as f:
        json.dump(analysis_results, f, indent=2, ensure_ascii=False, default=str)
    
    print(f"\n✅ Saved: {OUTPUT_JSON.relative_to(REPO_ROOT)}")
    print("="*80)
    
    return analysis_results


if __name__ == "__main__":
    main()

