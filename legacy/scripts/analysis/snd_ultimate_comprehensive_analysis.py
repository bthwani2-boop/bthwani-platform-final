#!/usr/bin/env python3
"""
SND Ultimate Comprehensive Analysis
===================================
Deep, multi-dimensional analysis for SND service following proven methodology.
Analysis-first, Execution-only-after-explicit-approval protocol.
"""

import pandas as pd
import json
from pathlib import Path
from datetime import datetime
from collections import defaultdict, Counter

# Configuration
REPO_ROOT = Path(__file__).resolve().parents[2]
SERVICE_CODE = "SND"
SERVICE_NAME = "On-demand Services"

# Master tables
MASTER_OPS = REPO_ROOT / "registry/master-ops/Master_OPERATIONS_UNIVERSE_normalized.csv"
MASTER_OAS = REPO_ROOT / "registry/master-ops/Master_OAS_OPERATIONS.csv"
MASTER_SCREENS = REPO_ROOT / "registry/master-ops/Master_SCREENS_CATALOG.csv"
MASTER_TRACE = REPO_ROOT / "registry/master-ops/Master_TRACEABILITY.csv"
MASTER_VARS = REPO_ROOT / "registry/master-ops/Master_RUNTIME_VARS_CATALOG.csv"

# Output files
OUTPUT_JSON = REPO_ROOT / "reports/snd_ultimate_comprehensive_analysis.json"


def load_data():
    """Load all master tables"""
    print("="*80)
    print(f"SND ULTIMATE COMPREHENSIVE ANALYSIS")
    print(f"Service: {SERVICE_CODE} - {SERVICE_NAME}")
    print("="*80)
    print(f"Mode: ANALYSIS-ONLY (Execution requires explicit approval)")
    print(f"Timestamp: {datetime.now().isoformat()}")
    print("="*80)
    
    print("\n📥 Loading master tables...")
    
    ops_df = pd.read_csv(MASTER_OPS, encoding='utf-8-sig', low_memory=False)
    oas_df = pd.read_csv(MASTER_OAS, encoding='utf-8-sig', low_memory=False)
    screens_df = pd.read_csv(MASTER_SCREENS, encoding='utf-8-sig', low_memory=False)
    trace_df = pd.read_csv(MASTER_TRACE, encoding='utf-8-sig', low_memory=False)
    vars_df = pd.read_csv(MASTER_VARS, encoding='utf-8-sig', low_memory=False) if MASTER_VARS.exists() else pd.DataFrame()
    
    print(f"✅ Loaded: {len(ops_df)} ops, {len(oas_df)} OAS, {len(screens_df)} screens, {len(trace_df)} traces")
    
    return ops_df, oas_df, screens_df, trace_df, vars_df


def step1_universe_snapshot(ops_df):
    """Step 1: Collect complete picture of SND operations"""
    print("\n" + "="*80)
    print("STEP 1: SND Operations Universe Snapshot")
    print("="*80)
    
    # Filter SND operations
    snd_ops = ops_df[ops_df['service_code'] == SERVICE_CODE].copy()
    
    print(f"\n📊 SND Operations in Universe: {len(snd_ops)}")
    
    if len(snd_ops) == 0:
        print("⚠️  No operations found with service_code='SND'")
        print("   Searching for operations with /snd/ in path...")
        snd_ops = ops_df[ops_df['path_or_route'].astype(str).str.contains('/snd/', na=False, case=False)].copy()
        print(f"   Found {len(snd_ops)} operations with /snd/ in path")
    
    # Analyze by dimensions
    by_method = snd_ops['http_method'].value_counts() if 'http_method' in snd_ops.columns and len(snd_ops) > 0 else pd.Series()
    by_surface = snd_ops['surface_id'].value_counts() if 'surface_id' in snd_ops.columns and len(snd_ops) > 0 else pd.Series()
    by_prefix = snd_ops['op_uid'].astype(str).str.startswith('SND:').sum() if 'op_uid' in snd_ops.columns and len(snd_ops) > 0 else 0
    
    # Operations with complete data
    complete = snd_ops[
        snd_ops['http_method'].notna() &
        (snd_ops['http_method'] != '') &
        snd_ops['path_or_route'].notna() &
        (snd_ops['path_or_route'] != '')
    ] if len(snd_ops) > 0 and 'http_method' in snd_ops.columns and 'path_or_route' in snd_ops.columns else pd.DataFrame()
    
    incomplete = len(snd_ops) - len(complete)
    
    # Check for SND path pattern
    snd_paths = snd_ops[snd_ops['path_or_route'].astype(str).str.contains('/snd/', na=False, case=False)] if len(snd_ops) > 0 and 'path_or_route' in snd_ops.columns else pd.DataFrame()
    
    results = {
        'total_operations': len(snd_ops),
        'complete_operations': len(complete),
        'incomplete_operations': incomplete,
        'with_snd_prefix': int(by_prefix),
        'with_snd_path': len(snd_paths),
        'by_method': by_method.to_dict() if len(by_method) > 0 else {},
        'by_surface': by_surface.to_dict() if len(by_surface) > 0 else {},
        'operations_list': snd_ops[['op_uid', 'http_method', 'path_or_route', 'surface_id']].to_dict('records') if len(snd_ops) > 0 else []
    }
    
    print(f"\n✅ Complete (method+path): {len(complete)}")
    print(f"⚠️  Incomplete: {incomplete}")
    print(f"✅ With SND: prefix: {int(by_prefix)}")
    print(f"✅ With /snd/ path: {len(snd_paths)}")
    
    if len(by_method) > 0:
        print(f"\n📊 By HTTP Method:")
        for method, count in by_method.items():
            print(f"   {method}: {count}")
    
    if len(by_surface) > 0:
        print(f"\n📊 By Surface:")
        for surface, count in by_surface.items():
            print(f"   {surface}: {count}")
    
    return results, snd_ops


def step2_openapi_parity(ops_df, oas_df, snd_ops):
    """Step 2: Compare Universe with OpenAPI"""
    print("\n" + "="*80)
    print("STEP 2: OpenAPI Parity Analysis")
    print("="*80)
    
    # Filter SND OAS operations
    service_col = 'service_code' if 'service_code' in oas_df.columns else 'service'
    snd_oas = oas_df[oas_df[service_col] == SERVICE_CODE].copy() if service_col in oas_df.columns else pd.DataFrame()
    
    print(f"\n📊 SND OAS Operations: {len(snd_oas)}")
    
    # Extract paths
    if len(snd_ops) > 0 and 'path_or_route' in snd_ops.columns:
        universe_paths = set(snd_ops['path_or_route'].dropna().astype(str))
    else:
        universe_paths = set()
    
    if len(snd_oas) > 0 and 'path' in snd_oas.columns:
        oas_paths = set(snd_oas['path'].dropna().astype(str))
    else:
        oas_paths = set()
    
    universe_only = universe_paths - oas_paths
    oas_only = oas_paths - universe_paths
    matched = universe_paths & oas_paths
    
    # Check for duplicates
    if len(snd_ops) > 0 and 'http_method' in snd_ops.columns and 'path_or_route' in snd_ops.columns:
        ops_path_method = snd_ops.apply(
            lambda x: f"{x['http_method']} {x['path_or_route']}" if pd.notna(x['http_method']) and pd.notna(x['path_or_route']) else None,
            axis=1
        )
        dup_path_method = ops_path_method.value_counts()
        dup_path_method = dup_path_method[dup_path_method > 1].to_dict()
    else:
        dup_path_method = {}
    
    results = {
        'oas_operations': len(snd_oas),
        'universe_only': len(universe_only),
        'oas_only': len(oas_only),
        'matched': len(matched),
        'parity_rate': (len(matched) / len(universe_paths) * 100) if len(universe_paths) > 0 else 0,
        'dup_path_method': len(dup_path_method),
        'universe_only_list': list(universe_only)[:20],
        'oas_only_list': list(oas_only)[:20]
    }
    
    print(f"\n✅ Matched: {len(matched)}")
    print(f"⚠️  Universe only: {len(universe_only)}")
    print(f"⚠️  OAS only: {len(oas_only)}")
    print(f"📊 Parity rate: {results['parity_rate']:.1f}%")
    
    return results, snd_oas


def step4_frontend_traceability(snd_ops, screens_df, trace_df):
    """Step 4: Frontend traceability"""
    print("\n" + "="*80)
    print("STEP 4: Frontend Traceability Analysis")
    print("="*80)
    
    service_col = 'RelatedService' if 'RelatedService' in screens_df.columns else 'service_code'
    snd_screens = screens_df[screens_df[service_col] == SERVICE_CODE].copy() if service_col in screens_df.columns else pd.DataFrame()
    
    trace_ops_col = 'OperationId' if 'OperationId' in trace_df.columns else 'op_uid'
    snd_traces = trace_df[trace_df[trace_ops_col].astype(str).str.startswith('SND:')].copy() if trace_ops_col in trace_df.columns else pd.DataFrame()
    
    print(f"\n📊 SND Screens: {len(snd_screens)}")
    print(f"📊 SND Traces: {len(snd_traces)}")
    
    traced_ops = set(snd_traces[trace_ops_col].dropna().astype(str)) if len(snd_traces) > 0 else set()
    all_ops = set(snd_ops['op_uid'].dropna().astype(str)) if len(snd_ops) > 0 else set()
    untraced_ops = all_ops - traced_ops
    
    results = {
        'total_screens': len(snd_screens),
        'total_traces': len(snd_traces),
        'traced_operations': len(traced_ops),
        'untraced_operations': len(untraced_ops),
        'trace_coverage': (len(traced_ops) / len(all_ops) * 100) if len(all_ops) > 0 else 0
    }
    
    print(f"\n✅ Traced operations: {len(traced_ops)}")
    print(f"⚠️  Untraced operations: {len(untraced_ops)}")
    print(f"📊 Trace coverage: {results['trace_coverage']:.1f}%")
    
    return results


def calculate_scores(step1_results, step2_results, step4_results):
    """Calculate scores"""
    total_ops = step1_results['total_operations']
    if total_ops == 0:
        return {'surface_coverage': 0, 'openapi_parity': 0, 'trace_coverage': 0, 'overall_score': 0}
    
    ops_with_surface = len([op for op in step1_results['operations_list'] if op.get('surface_id') and op['surface_id'] != ''])
    surface_coverage = (ops_with_surface / total_ops * 100) if total_ops > 0 else 0
    openapi_parity = step2_results['parity_rate']
    trace_coverage = step4_results['trace_coverage']
    overall_score = (surface_coverage * 0.3 + openapi_parity * 0.4 + trace_coverage * 0.3)
    
    return {
        'surface_coverage': round(surface_coverage, 1),
        'openapi_parity': round(openapi_parity, 1),
        'trace_coverage': round(trace_coverage, 1),
        'overall_score': round(overall_score, 1)
    }


def generate_worklist(step1_results, step2_results, step4_results, scores):
    """Generate worklist"""
    print("\n" + "="*80)
    print("STEP 6: Generating Execution Worklist")
    print("="*80)
    
    tasks = []
    task_id = 1
    
    if step1_results['total_operations'] == 0:
        print("⚠️  No SND operations found!")
        return tasks
    
    misclassified_count = step1_results['total_operations'] - step1_results['with_snd_prefix']
    if misclassified_count > 0:
        tasks.append({
            'id': f'{SERVICE_CODE}-OPS-REFINE-{task_id:03d}',
            'type': 'REFINE',
            'risk': 'Low',
            'description': 'Fix misclassified operations: Change prefix to SND:',
            'target_file': 'registry/master-ops/Master_OPERATIONS_UNIVERSE_normalized.csv',
            'affected_count': misclassified_count,
            'safe_for_auto': True
        })
        task_id += 1
    
    if step2_results['universe_only'] > 0:
        tasks.append({
            'id': f'{SERVICE_CODE}-OAS-ADD-{task_id:03d}',
            'type': 'ADD',
            'risk': 'Low',
            'description': 'Add Universe operations to OpenAPI',
            'target_file': 'oas/services/snd/openapi_generated.yaml',
            'affected_count': step2_results['universe_only'],
            'safe_for_auto': True
        })
        task_id += 1
    
    if step4_results['untraced_operations'] > 0:
        tasks.append({
            'id': f'{SERVICE_CODE}-TRACE-ADD-{task_id:03d}',
            'type': 'ADD',
            'risk': 'Low',
            'description': 'Create traces for untraced operations',
            'target_file': 'registry/master-ops/Master_TRACEABILITY.csv',
            'affected_count': step4_results['untraced_operations'],
            'safe_for_auto': True
        })
        task_id += 1
    
    print(f"\n✅ Generated {len(tasks)} tasks")
    return tasks


def main():
    """Main analysis"""
    ops_df, oas_df, screens_df, trace_df, vars_df = load_data()
    
    step1_results, snd_ops = step1_universe_snapshot(ops_df)
    step2_results, snd_oas = step2_openapi_parity(ops_df, oas_df, snd_ops)
    step4_results = step4_frontend_traceability(snd_ops, screens_df, trace_df)
    
    scores = calculate_scores(step1_results, step2_results, step4_results)
    worklist = generate_worklist(step1_results, step2_results, step4_results, scores)
    
    analysis_results = {
        'service_code': SERVICE_CODE,
        'service_name': SERVICE_NAME,
        'analysis_timestamp': datetime.now().isoformat(),
        'step1_universe': step1_results,
        'step2_openapi': step2_results,
        'step4_frontend': step4_results,
        'scores': scores,
        'worklist': worklist
    }
    
    OUTPUT_JSON.parent.mkdir(parents=True, exist_ok=True)
    with open(OUTPUT_JSON, 'w', encoding='utf-8') as f:
        json.dump(analysis_results, f, indent=2, ensure_ascii=False, default=str)
    
    print(f"\n✅ Analysis complete!")
    print(f"📄 JSON output: {OUTPUT_JSON}")
    print(f"📊 Scores: {scores['overall_score']}/100")
    print(f"📋 Tasks: {len(worklist)}")
    
    return analysis_results


if __name__ == "__main__":
    main()

