#!/usr/bin/env python3
"""
DSH Universal Deep Analysis
===========================
Following Universal Target Analysis Template
Complete multi-dimensional analysis for DSH service.
"""

import pandas as pd
import json
from pathlib import Path
from datetime import datetime
from collections import defaultdict

# Configuration
REPO_ROOT = Path(__file__).resolve().parents[2]
TARGET_TYPE = "service"
TARGET_CODE = "DSH"
TARGET_REF = "SRV-DSH-01"
TARGET_NAME = "Delivery & Shopping"

# Master tables (SSoT)
MASTER_OPS = REPO_ROOT / "registry/master-ops/Master_OPERATIONS_UNIVERSE_normalized.csv"
MASTER_OAS = REPO_ROOT / "registry/master-ops/Master_OAS_OPERATIONS.csv"
MASTER_SCREENS = REPO_ROOT / "registry/master-ops/Master_SCREENS_CATALOG.csv"
MASTER_TRACE = REPO_ROOT / "registry/master-ops/Master_TRACEABILITY.csv"
MASTER_VARS = REPO_ROOT / "registry/master-ops/Master_RUNTIME_VARS_CATALOG.csv"

# Output
OUTPUT_JSON = REPO_ROOT / "reports/dsh_universal_deep_analysis.json"


def load_data():
    """Load all master tables"""
    print("="*80)
    print(f"DSH UNIVERSAL DEEP ANALYSIS")
    print(f"Target: {TARGET_CODE} - {TARGET_NAME}")
    print("="*80)
    print(f"Template: Universal Target Analysis v1.0")
    print(f"Timestamp: {datetime.now().isoformat()}")
    print("="*80)
    
    print("\n📥 Loading SSoT master tables...")
    
    ops_df = pd.read_csv(MASTER_OPS, encoding='utf-8-sig', low_memory=False)
    oas_df = pd.read_csv(MASTER_OAS, encoding='utf-8-sig', low_memory=False)
    screens_df = pd.read_csv(MASTER_SCREENS, encoding='utf-8-sig', low_memory=False)
    trace_df = pd.read_csv(MASTER_TRACE, encoding='utf-8-sig', low_memory=False)
    vars_df = pd.read_csv(MASTER_VARS, encoding='utf-8-sig', low_memory=False) if MASTER_VARS.exists() else pd.DataFrame()
    
    print(f"✅ Loaded: {len(ops_df)} ops, {len(oas_df)} OAS, {len(screens_df)} screens, {len(trace_df)} traces, {len(vars_df)} vars")
    
    return ops_df, oas_df, screens_df, trace_df, vars_df


def step1_universe_slice(ops_df):
    """Step 1: Universe slice for DSH"""
    print("\n" + "="*80)
    print("STEP 1: Universe Slice Analysis")
    print("="*80)
    
    # Filter DSH operations
    dsh_ops = ops_df[ops_df['service_code'] == TARGET_CODE].copy()
    
    print(f"\n📊 DSH Operations in Universe: {len(dsh_ops)}")
    
    # Check oas_key column
    has_oas_key = 'oas_key' in dsh_ops.columns
    has_trace_key = 'trace_key' in dsh_ops.columns
    
    # Calculate metrics
    if has_oas_key:
        with_oas = len(dsh_ops[dsh_ops['oas_key'].notna() & (dsh_ops['oas_key'] != '')])
        without_oas = len(dsh_ops) - with_oas
    else:
        with_oas = 0
        without_oas = len(dsh_ops)
        print("   ⚠️  Column 'oas_key' not found")
    
    if has_trace_key:
        with_trace = len(dsh_ops[dsh_ops['trace_key'].notna() & (dsh_ops['trace_key'] != '')])
        without_trace = len(dsh_ops) - with_trace
    else:
        with_trace = 0
        without_trace = len(dsh_ops)
        print("   ⚠️  Column 'trace_key' not found")
    
    # Surface distribution
    if 'surface_id' in dsh_ops.columns:
        by_surface = dsh_ops['surface_id'].value_counts()
        without_surface = len(dsh_ops[dsh_ops['surface_id'].isna() | (dsh_ops['surface_id'] == '')])
    else:
        by_surface = pd.Series()
        without_surface = 0
    
    # Method distribution
    if 'http_method' in dsh_ops.columns:
        by_method = dsh_ops['http_method'].value_counts()
    else:
        by_method = pd.Series()
    
    results = {
        'total_operations': len(dsh_ops),
        'with_oas_key': with_oas,
        'without_oas_key': without_oas,
        'with_trace_key': with_trace,
        'without_trace_key': without_trace,
        'without_surface': without_surface,
        'by_surface': by_surface.to_dict() if len(by_surface) > 0 else {},
        'by_method': by_method.to_dict() if len(by_method) > 0 else {}
    }
    
    print(f"\n✅ OAS Key: {with_oas} have, {without_oas} missing")
    print(f"✅ Trace Key: {with_trace} have, {without_trace} missing")
    print(f"✅ Surface ID: {len(dsh_ops) - without_surface} have, {without_surface} missing")
    
    if len(by_surface) > 0:
        print(f"\n📊 By Surface (top 5):")
        for surface, count in list(by_surface.items())[:5]:
            print(f"   {surface}: {count}")
    
    if len(by_method) > 0:
        print(f"\n📊 By HTTP Method:")
        for method, count in by_method.items():
            print(f"   {method}: {count}")
    
    return results, dsh_ops


def step2_openapi_alignment(oas_df, dsh_ops):
    """Step 2: OpenAPI alignment"""
    print("\n" + "="*80)
    print("STEP 2: OpenAPI Alignment Analysis")
    print("="*80)
    
    # Filter DSH OAS operations
    service_col = 'service_code' if 'service_code' in oas_df.columns else 'service'
    dsh_oas = oas_df[oas_df[service_col] == TARGET_CODE].copy() if service_col in oas_df.columns else pd.DataFrame()
    
    print(f"\n📊 DSH OAS Operations: {len(dsh_oas)}")
    
    # Extract path+method sets
    if len(dsh_ops) > 0 and 'path_or_route' in dsh_ops.columns and 'http_method' in dsh_ops.columns:
        universe_paths = set()
        for _, row in dsh_ops.iterrows():
            if pd.notna(row['path_or_route']) and pd.notna(row['http_method']):
                universe_paths.add(f"{row['http_method']}:{row['path_or_route']}")
    else:
        universe_paths = set()
    
    if len(dsh_oas) > 0 and 'path' in dsh_oas.columns and 'method' in dsh_oas.columns:
        oas_paths = set()
        for _, row in dsh_oas.iterrows():
            if pd.notna(row['path']) and pd.notna(row['method']):
                oas_paths.add(f"{row['method']}:{row['path']}")
    else:
        oas_paths = set()
    
    universe_only = universe_paths - oas_paths
    oas_only = oas_paths - universe_paths
    matched = universe_paths & oas_paths
    
    parity_rate = (len(matched) / len(universe_paths) * 100) if len(universe_paths) > 0 else 0
    
    results = {
        'oas_operations': len(dsh_oas),
        'universe_paths': len(universe_paths),
        'matched': len(matched),
        'universe_only': len(universe_only),
        'oas_only': len(oas_only),
        'parity_rate': round(parity_rate, 1)
    }
    
    print(f"\n✅ Matched: {len(matched)}")
    print(f"⚠️  Universe only: {len(universe_only)}")
    print(f"⚠️  OAS only: {len(oas_only)}")
    print(f"📊 Parity rate: {parity_rate:.1f}%")
    
    return results, dsh_oas


def step4_frontend_traceability(dsh_ops, screens_df, trace_df):
    """Step 4: Frontend traceability"""
    print("\n" + "="*80)
    print("STEP 4: Frontend Traceability Analysis")
    print("="*80)
    
    # Find DSH screens
    service_col = 'RelatedService' if 'RelatedService' in screens_df.columns else 'service_code'
    dsh_screens = screens_df[screens_df[service_col] == TARGET_CODE].copy() if service_col in screens_df.columns else pd.DataFrame()
    
    print(f"\n📊 DSH Screens: {len(dsh_screens)}")
    
    # Find DSH traces
    trace_ops_col = 'OperationId' if 'OperationId' in trace_df.columns else 'op_uid'
    dsh_traces = trace_df[trace_df[trace_ops_col].astype(str).str.startswith('DSH:')].copy() if trace_ops_col in trace_df.columns else pd.DataFrame()
    
    print(f"📊 DSH Traces: {len(dsh_traces)}")
    
    # Calculate trace coverage
    traced_ops = set(dsh_traces[trace_ops_col].dropna().astype(str)) if len(dsh_traces) > 0 else set()
    all_ops = set(dsh_ops['op_uid'].dropna().astype(str)) if len(dsh_ops) > 0 and 'op_uid' in dsh_ops.columns else set()
    untraced_ops = all_ops - traced_ops
    
    trace_coverage = (len(traced_ops) / len(all_ops) * 100) if len(all_ops) > 0 else 0
    
    results = {
        'total_screens': len(dsh_screens),
        'total_traces': len(dsh_traces),
        'traced_operations': len(traced_ops),
        'untraced_operations': len(untraced_ops),
        'trace_coverage': round(trace_coverage, 1)
    }
    
    print(f"\n✅ Traced operations: {len(traced_ops)}")
    print(f"⚠️  Untraced operations: {len(untraced_ops)}")
    print(f"📊 Trace coverage: {trace_coverage:.1f}%")
    
    return results, dsh_screens, dsh_traces


def step5_runtime_vars(vars_df):
    """Step 5: Runtime vars analysis"""
    print("\n" + "="*80)
    print("STEP 5: Runtime Variables Analysis")
    print("="*80)
    
    if len(vars_df) == 0:
        print("⚠️  Master_RUNTIME_VARS_CATALOG not available")
        return {'total_vars': 0, 'dsh_vars': 0}
    
    # Find DSH vars (check multiple possible column names)
    dsh_vars = pd.DataFrame()
    if 'service' in vars_df.columns:
        dsh_vars = vars_df[vars_df['service'].astype(str).str.contains('DSH', na=False, case=False)].copy()
    elif 'domain' in vars_df.columns:
        dsh_vars = vars_df[vars_df['domain'].astype(str).str.contains('DSH', na=False, case=False)].copy()
    elif 'var_key' in vars_df.columns:
        dsh_vars = vars_df[vars_df['var_key'].astype(str).str.contains('DSH', na=False, case=False)].copy()
    
    print(f"\n📊 DSH Runtime Vars: {len(dsh_vars)}")
    
    # Check for missing fields
    missing_default = 0
    missing_service = 0
    
    if len(dsh_vars) > 0:
        if 'default_value' in dsh_vars.columns:
            missing_default = len(dsh_vars[dsh_vars['default_value'].isna() | (dsh_vars['default_value'] == '')])
        if 'service' in dsh_vars.columns:
            missing_service = len(dsh_vars[dsh_vars['service'].isna() | (dsh_vars['service'] == '')])
    
    results = {
        'total_vars': len(dsh_vars),
        'missing_default_value': missing_default,
        'missing_service': missing_service
    }
    
    if len(dsh_vars) > 0:
        print(f"⚠️  Missing default_value: {missing_default}")
        print(f"⚠️  Missing service: {missing_service}")
    
    return results


def calculate_scores(step1, step2, step4):
    """Calculate quality scores"""
    total_ops = step1['total_operations']
    if total_ops == 0:
        return {'surface_coverage': 0, 'openapi_parity': 0, 'trace_coverage': 0, 'overall_score': 0}
    
    # Surface coverage
    ops_with_surface = total_ops - step1['without_surface']
    surface_coverage = (ops_with_surface / total_ops * 100) if total_ops > 0 else 0
    
    # OpenAPI parity
    openapi_parity = step2['parity_rate']
    
    # Trace coverage
    trace_coverage = step4['trace_coverage']
    
    # Overall score (weighted)
    overall_score = (surface_coverage * 0.3 + openapi_parity * 0.4 + trace_coverage * 0.3)
    
    return {
        'surface_coverage': round(surface_coverage, 1),
        'openapi_parity': round(openapi_parity, 1),
        'trace_coverage': round(trace_coverage, 1),
        'overall_score': round(overall_score, 1)
    }


def generate_worklist(step1, step2, step4, step5, scores):
    """Generate execution worklist"""
    print("\n" + "="*80)
    print("STEP 6: Generating Execution Worklist")
    print("="*80)
    
    tasks = []
    task_id = 1
    
    # Task 1: Fill missing OAS keys
    if step1['without_oas_key'] > 0:
        tasks.append({
            'id': f'T-{TARGET_CODE}-OPS-ENRICH-{task_id:03d}',
            'type': 'ENRICH',
            'risk': 'Low',
            'description': f'Fill {step1["without_oas_key"]} missing oas_key values',
            'target_file': 'registry/master-ops/Master_OPERATIONS_UNIVERSE_normalized.csv',
            'affected_count': step1['without_oas_key'],
            'safe_for_auto': True,
            'needs_manual': False
        })
        task_id += 1
    
    # Task 2: Add Universe-only ops to OAS
    if step2['universe_only'] > 0:
        tasks.append({
            'id': f'T-{TARGET_CODE}-OAS-ADD-{task_id:03d}',
            'type': 'ADD',
            'risk': 'Low',
            'description': f'Add {step2["universe_only"]} Universe operations to OpenAPI',
            'target_file': 'registry/master-ops/Master_OAS_OPERATIONS.csv',
            'affected_count': step2['universe_only'],
            'safe_for_auto': True,
            'needs_manual': False
        })
        task_id += 1
    
    # Task 3: Create missing traces
    if step4['untraced_operations'] > 0:
        tasks.append({
            'id': f'T-{TARGET_CODE}-TRACE-ADD-{task_id:03d}',
            'type': 'ADD',
            'risk': 'Low',
            'description': f'Create {step4["untraced_operations"]} missing traces',
            'target_file': 'registry/master-ops/Master_TRACEABILITY.csv',
            'affected_count': step4['untraced_operations'],
            'safe_for_auto': True,
            'needs_manual': False
        })
        task_id += 1
    
    # Task 4: Fill missing surface_id
    if step1['without_surface'] > 0:
        tasks.append({
            'id': f'T-{TARGET_CODE}-OPS-ENRICH-{task_id:03d}',
            'type': 'ENRICH',
            'risk': 'Low',
            'description': f'Fill {step1["without_surface"]} missing surface_id values',
            'target_file': 'registry/master-ops/Master_OPERATIONS_UNIVERSE_normalized.csv',
            'affected_count': step1['without_surface'],
            'safe_for_auto': True,
            'needs_manual': False
        })
        task_id += 1
    
    # Task 5: Runtime vars enrichment
    if step5['missing_default_value'] > 0 or step5['missing_service'] > 0:
        tasks.append({
            'id': f'T-{TARGET_CODE}-VARS-ENRICH-{task_id:03d}',
            'type': 'ENRICH',
            'risk': 'Low',
            'description': f'Fill missing default_value ({step5["missing_default_value"]}) and service ({step5["missing_service"]})',
            'target_file': 'registry/master-ops/Master_RUNTIME_VARS_CATALOG.csv',
            'affected_count': step5['missing_default_value'] + step5['missing_service'],
            'safe_for_auto': True,
            'needs_manual': False
        })
        task_id += 1
    
    print(f"\n✅ Generated {len(tasks)} tasks")
    for task in tasks:
        print(f"   {task['id']}: [{task['type']}] {task['risk']} risk - {task['description']}")
    
    return tasks


def main():
    """Main analysis"""
    ops_df, oas_df, screens_df, trace_df, vars_df = load_data()
    
    step1, dsh_ops = step1_universe_slice(ops_df)
    step2, dsh_oas = step2_openapi_alignment(oas_df, dsh_ops)
    step4, dsh_screens, dsh_traces = step4_frontend_traceability(dsh_ops, screens_df, trace_df)
    step5 = step5_runtime_vars(vars_df)
    
    scores = calculate_scores(step1, step2, step4)
    worklist = generate_worklist(step1, step2, step4, step5, scores)
    
    # Summary
    print("\n" + "="*80)
    print("FINAL SCORES & METRICS")
    print("="*80)
    print(f"\n🏆 DSH Overall Score: {scores['overall_score']}/100")
    print(f"   Surface Coverage:  {scores['surface_coverage']}%")
    print(f"   OpenAPI Parity:    {scores['openapi_parity']}%")
    print(f"   Trace Coverage:    {scores['trace_coverage']}%")
    print(f"\n📋 Tasks to Execute: {len(worklist)}")
    print(f"   Low Risk:  {sum(1 for t in worklist if t['risk'] == 'Low')}")
    print(f"   Safe Auto: {sum(1 for t in worklist if t['safe_for_auto'])}")
    
    # Save results
    analysis_results = {
        'target': {
            'type': TARGET_TYPE,
            'code': TARGET_CODE,
            'ref': TARGET_REF,
            'name': TARGET_NAME
        },
        'timestamp': datetime.now().isoformat(),
        'step1_universe': step1,
        'step2_openapi': step2,
        'step4_frontend': step4,
        'step5_vars': step5,
        'scores': scores,
        'worklist': worklist
    }
    
    OUTPUT_JSON.parent.mkdir(parents=True, exist_ok=True)
    with open(OUTPUT_JSON, 'w', encoding='utf-8') as f:
        json.dump(analysis_results, f, indent=2, ensure_ascii=False, default=str)
    
    print(f"\n✅ Analysis complete! Saved to: {OUTPUT_JSON.relative_to(REPO_ROOT)}")
    print("="*80)
    
    return analysis_results


if __name__ == "__main__":
    main()

