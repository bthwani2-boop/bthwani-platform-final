#!/usr/bin/env python3
"""
ESF Ultimate Comprehensive Analysis
===================================
Deep, multi-dimensional analysis for ESF service following proven methodology.
Analysis-first, Execution-only-after-explicit-approval protocol.
"""

import pandas as pd
import json
from pathlib import Path
from datetime import datetime
from collections import defaultdict, Counter

# Configuration
REPO_ROOT = Path(__file__).resolve().parents[2]
SERVICE_CODE = "ESF"
SERVICE_NAME = "Blood Donation (اسعِفني)"

# Master tables
MASTER_OPS = REPO_ROOT / "registry/master-ops/Master_OPERATIONS_UNIVERSE_normalized.csv"
MASTER_OAS = REPO_ROOT / "registry/master-ops/Master_OAS_OPERATIONS.csv"
MASTER_SCREENS = REPO_ROOT / "registry/master-ops/Master_SCREENS_CATALOG.csv"
MASTER_TRACE = REPO_ROOT / "registry/master-ops/Master_TRACEABILITY.csv"
MASTER_VARS = REPO_ROOT / "registry/master-ops/Master_RUNTIME_VARS_CATALOG.csv"

# OpenAPI files
MASTER_OPENAPI = REPO_ROOT / "oas/Master_OpenAPI.yaml"
ESF_OPENAPI = REPO_ROOT / "oas/services/esf/openapi.yaml"

# Backend paths
BACKEND_SERVICE = REPO_ROOT / "services/srv-esf"

# Output files
OUTPUT_JSON = REPO_ROOT / "reports/esf_ultimate_comprehensive_analysis.json"
OUTPUT_REPORT = REPO_ROOT / "📊_ESF_ANALYSIS_COMPLETE_20251203.md"
WORKLIST = REPO_ROOT / "registry/worklists/ESF_COMPREHENSIVE_EXECUTION_PLAN_20251203.md"


def load_data():
    """Load all master tables"""
    print("📥 Loading master tables...")
    
    ops_df = pd.read_csv(MASTER_OPS, encoding='utf-8-sig', low_memory=False)
    oas_df = pd.read_csv(MASTER_OAS, encoding='utf-8-sig', low_memory=False)
    screens_df = pd.read_csv(MASTER_SCREENS, encoding='utf-8-sig', low_memory=False)
    trace_df = pd.read_csv(MASTER_TRACE, encoding='utf-8-sig', low_memory=False)
    vars_df = pd.read_csv(MASTER_VARS, encoding='utf-8-sig', low_memory=False) if MASTER_VARS.exists() else pd.DataFrame()
    
    print(f"✅ Loaded: {len(ops_df)} ops, {len(oas_df)} OAS, {len(screens_df)} screens, {len(trace_df)} traces")
    
    return ops_df, oas_df, screens_df, trace_df, vars_df


def step1_universe_snapshot(ops_df):
    """Step 1: Collect complete picture of ESF operations"""
    print("\n" + "="*80)
    print("STEP 1: ESF Operations Universe Snapshot")
    print("="*80)
    
    # Filter ESF operations
    esf_ops = ops_df[ops_df['service_code'] == SERVICE_CODE].copy()
    
    print(f"\n📊 ESF Operations in Universe: {len(esf_ops)}")
    
    # Analyze by dimensions
    by_method = esf_ops['http_method'].value_counts() if 'http_method' in esf_ops.columns else pd.Series()
    by_surface = esf_ops['surface_id'].value_counts() if 'surface_id' in esf_ops.columns else pd.Series()
    by_prefix = esf_ops['op_uid'].astype(str).str.startswith('ESF:').sum() if 'op_uid' in esf_ops.columns else 0
    
    # Operations with complete data
    complete = esf_ops[
        esf_ops['http_method'].notna() &
        (esf_ops['http_method'] != '') &
        esf_ops['path_or_route'].notna() &
        (esf_ops['path_or_route'] != '')
    ] if 'http_method' in esf_ops.columns and 'path_or_route' in esf_ops.columns else pd.DataFrame()
    
    incomplete = len(esf_ops) - len(complete)
    
    # Check for ESF path pattern
    esf_paths = esf_ops[esf_ops['path_or_route'].astype(str).str.contains('/esf/', na=False)] if 'path_or_route' in esf_ops.columns else pd.DataFrame()
    
    results = {
        'total_operations': len(esf_ops),
        'complete_operations': len(complete),
        'incomplete_operations': incomplete,
        'with_esf_prefix': int(by_prefix),
        'with_esf_path': len(esf_paths),
        'by_method': by_method.to_dict() if len(by_method) > 0 else {},
        'by_surface': by_surface.to_dict() if len(by_surface) > 0 else {},
        'operations_list': esf_ops[['op_uid', 'http_method', 'path_or_route', 'surface_id']].to_dict('records') if len(esf_ops) > 0 else []
    }
    
    print(f"\n✅ Complete (method+path): {len(complete)}")
    print(f"⚠️  Incomplete: {incomplete}")
    print(f"✅ With ESF: prefix: {int(by_prefix)}")
    print(f"✅ With /esf/ path: {len(esf_paths)}")
    
    return results, esf_ops


def step2_openapi_parity(ops_df, oas_df, esf_ops):
    """Step 2: Compare Universe with OpenAPI"""
    print("\n" + "="*80)
    print("STEP 2: OpenAPI Parity Analysis")
    print("="*80)
    
    # Filter ESF OAS operations
    service_col = 'service_code' if 'service_code' in oas_df.columns else 'service'
    esf_oas = oas_df[oas_df[service_col] == SERVICE_CODE].copy() if service_col in oas_df.columns else pd.DataFrame()
    
    print(f"\n📊 ESF OAS Operations: {len(esf_oas)}")
    
    # Extract paths from both
    if len(esf_ops) > 0 and 'path_or_route' in esf_ops.columns:
        universe_paths = set(esf_ops['path_or_route'].dropna().astype(str))
    else:
        universe_paths = set()
    
    if len(esf_oas) > 0 and 'path' in esf_oas.columns:
        oas_paths = set(esf_oas['path'].dropna().astype(str))
    else:
        oas_paths = set()
    
    # Categorize operations
    universe_only = universe_paths - oas_paths
    oas_only = oas_paths - universe_paths
    matched = universe_paths & oas_paths
    
    # Check for duplicates (same path+method)
    if len(esf_ops) > 0 and 'http_method' in esf_ops.columns and 'path_or_route' in esf_ops.columns:
        ops_path_method = esf_ops.apply(
            lambda x: f"{x['http_method']} {x['path_or_route']}" if pd.notna(x['http_method']) and pd.notna(x['path_or_route']) else None,
            axis=1
        )
        dup_path_method = ops_path_method.value_counts()
        dup_path_method = dup_path_method[dup_path_method > 1].to_dict()
    else:
        dup_path_method = {}
    
    # Check for conflicting keys (same op_uid with different paths)
    if len(esf_ops) > 0 and 'op_uid' in esf_ops.columns:
        op_uid_counts = esf_ops['op_uid'].value_counts()
        conflict_keys = op_uid_counts[op_uid_counts > 1].to_dict()
    else:
        conflict_keys = {}
    
    results = {
        'oas_operations': len(esf_oas),
        'universe_only': len(universe_only),
        'oas_only': len(oas_only),
        'matched': len(matched),
        'parity_rate': (len(matched) / len(universe_paths) * 100) if len(universe_paths) > 0 else 0,
        'dup_path_method': len(dup_path_method),
        'conflict_keys': len(conflict_keys),
        'universe_only_list': list(universe_only),
        'oas_only_list': list(oas_only),
        'matched_list': list(matched)
    }
    
    print(f"\n✅ Matched: {len(matched)}")
    print(f"⚠️  Universe only: {len(universe_only)}")
    print(f"⚠️  OAS only: {len(oas_only)}")
    print(f"📊 Parity rate: {results['parity_rate']:.1f}%")
    print(f"⚠️  Duplicate path+method: {len(dup_path_method)}")
    print(f"⚠️  Conflict keys: {len(conflict_keys)}")
    
    return results, esf_oas


def step3_backend_coverage(esf_ops, esf_oas):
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
    
    # Classify backend endpoints
    backend_paths = set()  # Would need to extract from actual code
    
    results = {
        'controller_files': len(controller_files) if BACKEND_SERVICE.exists() else 0,
        'backend_endpoints_found': len(backend_endpoints),
        'backend_paths': len(backend_paths),
        'coverage_note': 'Full AST parsing needed for complete backend analysis'
    }
    
    print(f"\n✅ Controller files: {len(controller_files) if BACKEND_SERVICE.exists() else 0}")
    print(f"📝 Note: Complete backend analysis requires AST parsing")
    
    return results


def step4_frontend_traceability(esf_ops, screens_df, trace_df):
    """Step 4: Link operations with Frontend"""
    print("\n" + "="*80)
    print("STEP 4: Frontend Traceability Analysis")
    print("="*80)
    
    # Filter ESF screens
    service_col = 'RelatedService' if 'RelatedService' in screens_df.columns else 'service_code'
    esf_screens = screens_df[screens_df[service_col] == SERVICE_CODE].copy() if service_col in screens_df.columns else pd.DataFrame()
    
    # Filter ESF traces
    trace_ops_col = 'OperationId' if 'OperationId' in trace_df.columns else 'op_uid'
    esf_traces = trace_df[
        trace_df[trace_ops_col].astype(str).str.startswith('ESF:')
    ].copy() if trace_ops_col in trace_df.columns else pd.DataFrame()
    
    print(f"\n📊 ESF Screens: {len(esf_screens)}")
    print(f"📊 ESF Traces: {len(esf_traces)}")
    
    # Get traced operations
    if len(esf_traces) > 0 and trace_ops_col in esf_traces.columns:
        traced_ops = set(esf_traces[trace_ops_col].dropna().astype(str))
    else:
        traced_ops = set()
    
    if len(esf_ops) > 0 and 'op_uid' in esf_ops.columns:
        all_ops = set(esf_ops['op_uid'].dropna().astype(str))
        untraced_ops = all_ops - traced_ops
    else:
        all_ops = set()
        untraced_ops = set()
    
    # Count by surface
    surface_counts = {}
    if len(esf_traces) > 0:
        surface_col = 'SurfaceId' if 'SurfaceId' in esf_traces.columns else 'surface_id'
        if surface_col in esf_traces.columns:
            surface_counts = esf_traces[surface_col].value_counts().to_dict()
    
    # Classify operations
    full_trace = len([op for op in traced_ops if op in all_ops])
    partial_trace = 0  # Would need more detailed analysis
    back_only = len(untraced_ops)
    
    # Screens by surface
    screens_by_surface = {}
    if len(esf_screens) > 0:
        screen_surface_col = 'SurfaceId' if 'SurfaceId' in esf_screens.columns else 'surface_id'
        if screen_surface_col in esf_screens.columns:
            screens_by_surface = esf_screens[screen_surface_col].value_counts().to_dict()
    
    results = {
        'total_screens': len(esf_screens),
        'total_traces': len(esf_traces),
        'traced_operations': len(traced_ops),
        'untraced_operations': len(untraced_ops),
        'trace_coverage': (len(traced_ops) / len(all_ops) * 100) if len(all_ops) > 0 else 0,
        'full_trace': full_trace,
        'partial_trace': partial_trace,
        'back_only': back_only,
        'screens_by_surface': screens_by_surface,
        'traces_by_surface': surface_counts
    }
    
    print(f"\n✅ Traced operations: {len(traced_ops)}")
    print(f"⚠️  Untraced operations: {len(untraced_ops)}")
    print(f"📊 Trace coverage: {results['trace_coverage']:.1f}%")
    
    return results


def step5_duplicates_conflicts(esf_ops, esf_oas, esf_traces):
    """Step 5: Analyze duplicates and conflicts"""
    print("\n" + "="*80)
    print("STEP 5: Duplicates and Conflicts Analysis")
    print("="*80)
    
    duplicates = {}
    conflicts = {}
    gaps = {}
    
    # DUP_OPERATION_KEY: same op_uid used for different paths
    if len(esf_ops) > 0 and 'op_uid' in esf_ops.columns:
        op_uid_counts = esf_ops['op_uid'].value_counts()
        dup_op_keys = op_uid_counts[op_uid_counts > 1].to_dict()
        duplicates['operation_key'] = len(dup_op_keys)
    else:
        duplicates['operation_key'] = 0
        dup_op_keys = {}
    
    # DUP_PATH_METHOD: same path+method in multiple places
    if len(esf_ops) > 0 and 'http_method' in esf_ops.columns and 'path_or_route' in esf_ops.columns:
        ops_path_method = esf_ops.apply(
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
    if len(esf_traces) > 0:
        trace_ops_col = 'OperationId' if 'OperationId' in esf_traces.columns else 'op_uid'
        trace_screen_col = 'ScreenId' if 'ScreenId' in esf_traces.columns else 'screen_id'
        if trace_ops_col in esf_traces.columns and trace_screen_col in esf_traces.columns:
            trace_key = (
                esf_traces[trace_ops_col].astype(str) + '::' +
                esf_traces[trace_screen_col].astype(str)
            )
            dup_traces = trace_key.value_counts()
            dup_traces = dup_traces[dup_traces > 1].to_dict()
            duplicates['trace'] = len(dup_traces)
        else:
            duplicates['trace'] = 0
    else:
        duplicates['trace'] = 0
    
    # Gaps: operations missing in different dimensions
    if len(esf_ops) > 0:
        ops_without_oas = len([op for op in esf_ops['op_uid'].dropna() if op not in esf_oas.index] if len(esf_oas) > 0 else esf_ops['op_uid'].dropna())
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
    
    # Surface coverage
    total_ops = step1_results['total_operations']
    ops_with_surface = len([op for op in step1_results['operations_list'] if op.get('surface_id') and op['surface_id'] != ''])
    surface_coverage = (ops_with_surface / total_ops * 100) if total_ops > 0 else 0
    
    # OpenAPI parity
    openapi_parity = step2_results['parity_rate']
    
    # Trace coverage
    trace_coverage = step4_results['trace_coverage']
    
    # Overall score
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
    
    # ENRICH tasks
    if step1_results['incomplete_operations'] > 0:
        tasks.append({
            'id': f'{SERVICE_CODE}-OPS-ENRICH-{task_id:03d}',
            'type': 'ENRICH',
            'risk': 'Low',
            'description': 'Enrich incomplete operations with missing method/path',
            'target_file': str(MASTER_OPS.relative_to(REPO_ROOT)),
            'affected_count': step1_results['incomplete_operations'],
            'safe_for_auto': True
        })
        task_id += 1
    
    # ADD tasks
    if step2_results['universe_only'] > 0:
        tasks.append({
            'id': f'{SERVICE_CODE}-OAS-ADD-{task_id:03d}',
            'type': 'ADD',
            'risk': 'Low',
            'description': 'Add Universe operations to OpenAPI',
            'target_file': str(ESF_OPENAPI.relative_to(REPO_ROOT)),
            'affected_count': step2_results['universe_only'],
            'safe_for_auto': True
        })
        task_id += 1
    
    if step2_results['oas_only'] > 0:
        tasks.append({
            'id': f'{SERVICE_CODE}-OPS-ADD-{task_id:03d}',
            'type': 'ADD',
            'risk': 'Low',
            'description': 'Add OAS operations to Universe',
            'target_file': str(MASTER_OPS.relative_to(REPO_ROOT)),
            'affected_count': step2_results['oas_only'],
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
    
    # REFINE tasks (fix misclassified operations)
    misclassified_count = step1_results['total_operations'] - step1_results['with_esf_prefix']
    if misclassified_count > 0:
        tasks.append({
            'id': f'{SERVICE_CODE}-OPS-REFINE-{task_id:03d}',
            'type': 'REFINE',
            'risk': 'Low',
            'description': 'Fix misclassified operations: Change GENERAL: prefix to ESF:',
            'target_file': str(MASTER_OPS.relative_to(REPO_ROOT)),
            'affected_count': misclassified_count,
            'safe_for_auto': True
        })
        task_id += 1
    
    # CLEANUP tasks
    if step5_results['duplicates']['operation_key'] > 0:
        tasks.append({
            'id': f'{SERVICE_CODE}-OPS-CLEANUP-{task_id:03d}',
            'type': 'CLEANUP',
            'risk': 'Medium',
            'description': 'Clean up duplicate operation keys',
            'target_file': str(MASTER_OPS.relative_to(REPO_ROOT)),
            'affected_count': step5_results['duplicates']['operation_key'],
            'safe_for_auto': False
        })
        task_id += 1
    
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
    print("="*80)
    print(f"ESF ULTIMATE COMPREHENSIVE ANALYSIS")
    print(f"Service: {SERVICE_CODE} - {SERVICE_NAME}")
    print("="*80)
    print(f"Mode: ANALYSIS-ONLY (Execution requires explicit approval)")
    print(f"Timestamp: {datetime.now().isoformat()}")
    print("="*80)
    
    # Load data
    ops_df, oas_df, screens_df, trace_df, vars_df = load_data()
    
    # Step 1: Universe snapshot
    step1_results, esf_ops = step1_universe_snapshot(ops_df)
    
    # Step 2: OpenAPI parity
    step2_results, esf_oas = step2_openapi_parity(ops_df, oas_df, esf_ops)
    
    # Step 3: Backend coverage
    step3_results = step3_backend_coverage(esf_ops, esf_oas)
    
    # Step 4: Frontend traceability
    step4_results = step4_frontend_traceability(esf_ops, screens_df, trace_df)
    
    # Step 5: Duplicates and conflicts
    esf_traces = trace_df[trace_df['OperationId'].astype(str).str.startswith('ESF:')].copy() if 'OperationId' in trace_df.columns else pd.DataFrame()
    step5_results = step5_duplicates_conflicts(esf_ops, esf_oas, esf_traces)
    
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

