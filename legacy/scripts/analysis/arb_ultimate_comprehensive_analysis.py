#!/usr/bin/env python3
"""
ARB Ultimate Comprehensive Analysis
===================================
Deep, multi-dimensional analysis for ARB service following proven methodology.
Analysis-first, Execution-only-after-explicit-approval protocol.
"""

import pandas as pd
import json
from pathlib import Path
from datetime import datetime
from collections import defaultdict, Counter

# Configuration
REPO_ROOT = Path(__file__).resolve().parents[2]
SERVICE_CODE = "ARB"
SERVICE_NAME = "Escrow & Bookings (عربون)"

# Master tables
MASTER_OPS = REPO_ROOT / "registry/master-ops/Master_OPERATIONS_UNIVERSE_normalized.csv"
MASTER_OAS = REPO_ROOT / "registry/master-ops/Master_OAS_OPERATIONS.csv"
MASTER_SCREENS = REPO_ROOT / "registry/master-ops/Master_SCREENS_CATALOG.csv"
MASTER_TRACE = REPO_ROOT / "registry/master-ops/Master_TRACEABILITY.csv"
MASTER_VARS = REPO_ROOT / "registry/master-ops/Master_RUNTIME_VARS_CATALOG.csv"

# OpenAPI files
MASTER_OPENAPI = REPO_ROOT / "oas/Master_OpenAPI.yaml"
ARB_OPENAPI = REPO_ROOT / "oas/services/arb/openapi.yaml"

# Backend paths
BACKEND_SERVICE = REPO_ROOT / "services/srv-arb"

# Output files
OUTPUT_JSON = REPO_ROOT / "reports/arb_ultimate_comprehensive_analysis.json"
OUTPUT_REPORT = REPO_ROOT / "📊_ARB_ANALYSIS_COMPLETE_20251203.md"
WORKLIST = REPO_ROOT / "registry/worklists/ARB_COMPREHENSIVE_EXECUTION_PLAN_20251203.md"


def load_data():
    """Load all master tables"""
    print("="*80)
    print(f"ARB ULTIMATE COMPREHENSIVE ANALYSIS")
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
    """Step 1: Collect complete picture of ARB operations"""
    print("\n" + "="*80)
    print("STEP 1: ARB Operations Universe Snapshot")
    print("="*80)
    
    # Filter ARB operations
    arb_ops = ops_df[ops_df['service_code'] == SERVICE_CODE].copy()
    
    print(f"\n📊 ARB Operations in Universe: {len(arb_ops)}")
    
    # Analyze by dimensions
    by_method = arb_ops['http_method'].value_counts() if 'http_method' in arb_ops.columns and len(arb_ops) > 0 else pd.Series()
    by_surface = arb_ops['surface_id'].value_counts() if 'surface_id' in arb_ops.columns and len(arb_ops) > 0 else pd.Series()
    by_prefix = arb_ops['op_uid'].astype(str).str.startswith('ARB:').sum() if 'op_uid' in arb_ops.columns and len(arb_ops) > 0 else 0
    
    # Operations with complete data
    complete = arb_ops[
        arb_ops['http_method'].notna() &
        (arb_ops['http_method'] != '') &
        arb_ops['path_or_route'].notna() &
        (arb_ops['path_or_route'] != '')
    ] if len(arb_ops) > 0 and 'http_method' in arb_ops.columns and 'path_or_route' in arb_ops.columns else pd.DataFrame()
    
    incomplete = len(arb_ops) - len(complete)
    
    # Check for ARB path pattern
    arb_paths = arb_ops[arb_ops['path_or_route'].astype(str).str.contains('/arb/', na=False, case=False)] if len(arb_ops) > 0 and 'path_or_route' in arb_ops.columns else pd.DataFrame()
    
    results = {
        'total_operations': len(arb_ops),
        'complete_operations': len(complete),
        'incomplete_operations': incomplete,
        'with_arb_prefix': int(by_prefix),
        'with_arb_path': len(arb_paths),
        'by_method': by_method.to_dict() if len(by_method) > 0 else {},
        'by_surface': by_surface.to_dict() if len(by_surface) > 0 else {},
        'operations_list': arb_ops[['op_uid', 'http_method', 'path_or_route', 'surface_id']].to_dict('records') if len(arb_ops) > 0 else []
    }
    
    print(f"\n✅ Complete (method+path): {len(complete)}")
    print(f"⚠️  Incomplete: {incomplete}")
    print(f"✅ With ARB: prefix: {int(by_prefix)}")
    print(f"✅ With /arb/ path: {len(arb_paths)}")
    
    if len(by_method) > 0:
        print(f"\n📊 By HTTP Method:")
        for method, count in by_method.items():
            print(f"   {method}: {count}")
    
    if len(by_surface) > 0:
        print(f"\n📊 By Surface:")
        for surface, count in by_surface.items():
            print(f"   {surface}: {count}")
    
    return results, arb_ops


def step2_openapi_parity(ops_df, oas_df, arb_ops):
    """Step 2: Compare Universe with OpenAPI"""
    print("\n" + "="*80)
    print("STEP 2: OpenAPI Parity Analysis")
    print("="*80)
    
    # Filter ARB OAS operations
    service_col = 'service_code' if 'service_code' in oas_df.columns else 'service'
    arb_oas = oas_df[oas_df[service_col] == SERVICE_CODE].copy() if service_col in oas_df.columns else pd.DataFrame()
    
    # Also check for arb operations (case-insensitive in operation_id)
    if 'operation_id' in oas_df.columns:
        arb_oas_by_opid = oas_df[oas_df['operation_id'].astype(str).str.contains('arb_', na=False, case=False)]
        print(f"\n📊 ARB OAS Operations (by operation_id): {len(arb_oas_by_opid)}")
    else:
        arb_oas_by_opid = pd.DataFrame()
    
    print(f"📊 ARB OAS Operations (by service_code): {len(arb_oas)}")
    
    # Extract paths from both
    if len(arb_ops) > 0 and 'path_or_route' in arb_ops.columns:
        universe_paths = set(arb_ops['path_or_route'].dropna().astype(str))
    else:
        universe_paths = set()
    
    if len(arb_oas) > 0 and 'path' in arb_oas.columns:
        oas_paths = set(arb_oas['path'].dropna().astype(str))
    else:
        oas_paths = set()
    
    # Categorize operations
    universe_only = universe_paths - oas_paths
    oas_only = oas_paths - universe_paths
    matched = universe_paths & oas_paths
    
    # Check for duplicates (same path+method)
    if len(arb_ops) > 0 and 'http_method' in arb_ops.columns and 'path_or_route' in arb_ops.columns:
        ops_path_method = arb_ops.apply(
            lambda x: f"{x['http_method']} {x['path_or_route']}" if pd.notna(x['http_method']) and pd.notna(x['path_or_route']) else None,
            axis=1
        )
        dup_path_method = ops_path_method.value_counts()
        dup_path_method = dup_path_method[dup_path_method > 1].to_dict()
    else:
        dup_path_method = {}
    
    # Check for conflicting keys (same op_uid with different paths)
    if len(arb_ops) > 0 and 'op_uid' in arb_ops.columns:
        op_uid_counts = arb_ops['op_uid'].value_counts()
        conflict_keys = op_uid_counts[op_uid_counts > 1].to_dict()
    else:
        conflict_keys = {}
    
    results = {
        'oas_operations': len(arb_oas),
        'oas_operations_by_opid': len(arb_oas_by_opid),
        'universe_only': len(universe_only),
        'oas_only': len(oas_only),
        'matched': len(matched),
        'parity_rate': (len(matched) / len(universe_paths) * 100) if len(universe_paths) > 0 else 0,
        'dup_path_method': len(dup_path_method),
        'conflict_keys': len(conflict_keys),
        'universe_only_list': list(universe_only)[:20],
        'oas_only_list': list(oas_only)[:20],
        'matched_list': list(matched)[:20]
    }
    
    print(f"\n✅ Matched: {len(matched)}")
    print(f"⚠️  Universe only: {len(universe_only)}")
    print(f"⚠️  OAS only: {len(oas_only)}")
    print(f"📊 Parity rate: {results['parity_rate']:.1f}%")
    print(f"⚠️  Duplicate path+method: {len(dup_path_method)}")
    print(f"⚠️  Conflict keys: {len(conflict_keys)}")
    
    return results, arb_oas


def step3_backend_coverage(arb_ops, arb_oas):
    """Step 3: Link operations with Backend Controllers"""
    print("\n" + "="*80)
    print("STEP 3: Backend Controllers Coverage")
    print("="*80)
    
    backend_endpoints = []
    
    # Search for controller files
    if BACKEND_SERVICE.exists():
        controller_files = list(BACKEND_SERVICE.rglob("*controller.ts"))
        print(f"\n📁 Found {len(controller_files)} controller files")
        
        for cf in controller_files:
            try:
                content = cf.read_text(encoding='utf-8')
                # Extract endpoints (simplified - real extraction would need AST parsing)
                if '@Get' in content or '@Post' in content or '@Patch' in content or '@Put' in content or '@Delete' in content:
                    backend_endpoints.append({
                        'file': str(cf.relative_to(REPO_ROOT)),
                        'has_endpoints': True
                    })
            except Exception as e:
                print(f"⚠️  Error reading {cf}: {e}")
    else:
        print(f"⚠️  Backend service directory not found: {BACKEND_SERVICE}")
    
    results = {
        'controller_files': len(controller_files) if BACKEND_SERVICE.exists() else 0,
        'backend_endpoints_found': len(backend_endpoints),
        'coverage_note': 'Full AST parsing needed for complete backend analysis'
    }
    
    print(f"\n✅ Controller files: {len(controller_files) if BACKEND_SERVICE.exists() else 0}")
    print(f"📝 Note: Complete backend analysis requires AST parsing")
    
    return results


def step4_frontend_traceability(arb_ops, screens_df, trace_df):
    """Step 4: Link operations with Frontend"""
    print("\n" + "="*80)
    print("STEP 4: Frontend Traceability Analysis")
    print("="*80)
    
    # Filter ARB screens
    service_col = 'RelatedService' if 'RelatedService' in screens_df.columns else 'service_code'
    arb_screens = screens_df[screens_df[service_col] == SERVICE_CODE].copy() if service_col in screens_df.columns else pd.DataFrame()
    
    # Filter ARB traces
    trace_ops_col = 'OperationId' if 'OperationId' in trace_df.columns else 'op_uid'
    arb_traces = trace_df[
        trace_df[trace_ops_col].astype(str).str.startswith('ARB:')
    ].copy() if trace_ops_col in trace_df.columns else pd.DataFrame()
    
    print(f"\n📊 ARB Screens: {len(arb_screens)}")
    print(f"📊 ARB Traces: {len(arb_traces)}")
    
    # Get traced operations
    if len(arb_traces) > 0 and trace_ops_col in arb_traces.columns:
        traced_ops = set(arb_traces[trace_ops_col].dropna().astype(str))
    else:
        traced_ops = set()
    
    if len(arb_ops) > 0 and 'op_uid' in arb_ops.columns:
        all_ops = set(arb_ops['op_uid'].dropna().astype(str))
        untraced_ops = all_ops - traced_ops
    else:
        all_ops = set()
        untraced_ops = set()
    
    # Count by surface
    surface_counts = {}
    if len(arb_traces) > 0:
        surface_col = 'SurfaceId' if 'SurfaceId' in arb_traces.columns else 'surface_id'
        if surface_col in arb_traces.columns:
            surface_counts = arb_traces[surface_col].value_counts().to_dict()
    
    # Classify operations
    full_trace = len([op for op in traced_ops if op in all_ops])
    back_only = len(untraced_ops)
    
    # Screens by surface
    screens_by_surface = {}
    if len(arb_screens) > 0:
        screen_surface_col = 'SurfaceId' if 'SurfaceId' in arb_screens.columns else 'surface_id'
        if screen_surface_col in arb_screens.columns:
            screens_by_surface = arb_screens[screen_surface_col].value_counts().to_dict()
    
    results = {
        'total_screens': len(arb_screens),
        'total_traces': len(arb_traces),
        'traced_operations': len(traced_ops),
        'untraced_operations': len(untraced_ops),
        'trace_coverage': (len(traced_ops) / len(all_ops) * 100) if len(all_ops) > 0 else 0,
        'full_trace': full_trace,
        'back_only': back_only,
        'screens_by_surface': screens_by_surface,
        'traces_by_surface': surface_counts
    }
    
    print(f"\n✅ Traced operations: {len(traced_ops)}")
    print(f"⚠️  Untraced operations: {len(untraced_ops)}")
    print(f"📊 Trace coverage: {results['trace_coverage']:.1f}%")
    
    return results


def step5_duplicates_conflicts(arb_ops, arb_oas, arb_traces):
    """Step 5: Analyze duplicates and conflicts"""
    print("\n" + "="*80)
    print("STEP 5: Duplicates and Conflicts Analysis")
    print("="*80)
    
    duplicates = {}
    conflicts = {}
    gaps = {}
    
    # DUP_OPERATION_KEY: same op_uid used for different paths
    if len(arb_ops) > 0 and 'op_uid' in arb_ops.columns:
        op_uid_counts = arb_ops['op_uid'].value_counts()
        dup_op_keys = op_uid_counts[op_uid_counts > 1].to_dict()
        duplicates['operation_key'] = len(dup_op_keys)
    else:
        duplicates['operation_key'] = 0
        dup_op_keys = {}
    
    # DUP_PATH_METHOD: same path+method in multiple places
    if len(arb_ops) > 0 and 'http_method' in arb_ops.columns and 'path_or_route' in arb_ops.columns:
        ops_path_method = arb_ops.apply(
            lambda x: f"{x['http_method']} {x['path_or_route']}" if pd.notna(x['http_method']) and pd.notna(x['path_or_route']) else None,
            axis=1
        )
        dup_path_method = ops_path_method.value_counts()
        dup_path_method = dup_path_method[dup_path_method > 1].to_dict()
        duplicates['path_method'] = len(dup_path_method)
    else:
        duplicates['path_method'] = 0
        dup_path_method = {}
    
    # DUP_TRACE: same relationship repeated
    if len(arb_traces) > 0:
        trace_ops_col = 'OperationId' if 'OperationId' in arb_traces.columns else 'op_uid'
        trace_screen_col = 'ScreenId' if 'ScreenId' in arb_traces.columns else 'screen_id'
        if trace_ops_col in arb_traces.columns and trace_screen_col in arb_traces.columns:
            trace_key = (
                arb_traces[trace_ops_col].astype(str) + '::' +
                arb_traces[trace_screen_col].astype(str)
            )
            dup_traces = trace_key.value_counts()
            dup_traces = dup_traces[dup_traces > 1].to_dict()
            duplicates['trace'] = len(dup_traces)
        else:
            duplicates['trace'] = 0
    else:
        duplicates['trace'] = 0
    
    # Gaps
    if len(arb_ops) > 0:
        ops_without_oas = len([op for op in arb_ops['op_uid'].dropna() if op not in arb_oas.index] if len(arb_oas) > 0 else arb_ops['op_uid'].dropna())
        gaps['universe_not_in_oas'] = ops_without_oas
    
    results = {
        'duplicates': duplicates,
        'conflicts': conflicts,
        'gaps': gaps,
        'dup_op_keys_detail': list(dup_op_keys.keys())[:10],
        'dup_path_method_detail': list(dup_path_method.keys())[:10]
    }
    
    print(f"\n⚠️  Duplicate operation keys: {duplicates['operation_key']}")
    print(f"⚠️  Duplicate path+method: {duplicates['path_method']}")
    print(f"⚠️  Duplicate traces: {duplicates['trace']}")
    
    return results


def calculate_scores(step1_results, step2_results, step4_results):
    """Calculate quality scores"""
    
    total_ops = step1_results['total_operations']
    if total_ops == 0:
        return {
            'surface_coverage': 0,
            'openapi_parity': 0,
            'trace_coverage': 0,
            'overall_score': 0
        }
    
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


def generate_worklist(step1_results, step2_results, step3_results, step4_results, step5_results, scores):
    """Step 6: Generate execution worklist"""
    print("\n" + "="*80)
    print("STEP 6: Generating Execution Worklist")
    print("="*80)
    
    tasks = []
    task_id = 1
    
    if step1_results['total_operations'] == 0:
        print("⚠️  No ARB operations found in Universe!")
        return tasks
    
    # REFINE tasks (fix misclassified operations)
    misclassified_count = step1_results['total_operations'] - step1_results['with_arb_prefix']
    if misclassified_count > 0:
        tasks.append({
            'id': f'{SERVICE_CODE}-OPS-REFINE-{task_id:03d}',
            'type': 'REFINE',
            'risk': 'Low',
            'description': 'Fix misclassified operations: Change prefix to ARB:',
            'target_file': str(MASTER_OPS.relative_to(REPO_ROOT)),
            'affected_count': misclassified_count,
            'safe_for_auto': True
        })
        task_id += 1
    
    # ADD tasks for OpenAPI
    if step2_results['universe_only'] > 0:
        tasks.append({
            'id': f'{SERVICE_CODE}-OAS-ADD-{task_id:03d}',
            'type': 'ADD',
            'risk': 'Low',
            'description': 'Add Universe operations to OpenAPI',
            'target_file': 'oas/services/arb/openapi_generated.yaml',
            'affected_count': step2_results['universe_only'],
            'safe_for_auto': True
        })
        task_id += 1
    
    # ADD trace tasks
    if step4_results['untraced_operations'] > 0:
        tasks.append({
            'id': f'{SERVICE_CODE}-TRACE-ADD-{task_id:03d}',
            'type': 'ADD',
            'risk': 'Low',
            'description': 'Create traces for untraced operations',
            'target_file': str(MASTER_TRACE.relative_to(REPO_ROOT)),
            'affected_count': step4_results['untraced_operations'],
            'safe_for_auto': True
        })
        task_id += 1
    
    # CLEANUP tasks
    if step5_results['duplicates']['path_method'] > 0:
        tasks.append({
            'id': f'{SERVICE_CODE}-OPS-CLEANUP-{task_id:03d}',
            'type': 'CLEANUP',
            'risk': 'Medium',
            'description': 'Clean up duplicate path+method combinations',
            'target_file': str(MASTER_OPS.relative_to(REPO_ROOT)),
            'affected_count': step5_results['duplicates']['path_method'],
            'safe_for_auto': False
        })
        task_id += 1
    
    print(f"\n✅ Generated {len(tasks)} tasks")
    
    return tasks


def main():
    """Main analysis function"""
    # Load data
    ops_df, oas_df, screens_df, trace_df, vars_df = load_data()
    
    # Step 1: Universe snapshot
    step1_results, arb_ops = step1_universe_snapshot(ops_df)
    
    # Step 2: OpenAPI parity
    step2_results, arb_oas = step2_openapi_parity(ops_df, oas_df, arb_ops)
    
    # Step 3: Backend coverage
    step3_results = step3_backend_coverage(arb_ops, arb_oas)
    
    # Step 4: Frontend traceability
    step4_results = step4_frontend_traceability(arb_ops, screens_df, trace_df)
    
    # Step 5: Duplicates and conflicts
    arb_traces = trace_df[trace_df['OperationId'].astype(str).str.startswith('ARB:')].copy() if 'OperationId' in trace_df.columns else pd.DataFrame()
    step5_results = step5_duplicates_conflicts(arb_ops, arb_oas, arb_traces)
    
    # Calculate scores
    scores = calculate_scores(step1_results, step2_results, step4_results)
    
    # Generate worklist
    worklist = generate_worklist(step1_results, step2_results, step3_results, step4_results, step5_results, scores)
    
    # Compile results
    analysis_results = {
        'service_code': SERVICE_CODE,
        'service_name': SERVICE_NAME,
        'analysis_timestamp': datetime.now().isoformat(),
        'step1_universe': step1_results,
        'step2_openapi': step2_results,
        'step3_backend': step3_results,
        'step4_frontend': step4_results,
        'step5_duplicates': step5_results,
        'scores': scores,
        'worklist': worklist
    }
    
    # Save JSON output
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

