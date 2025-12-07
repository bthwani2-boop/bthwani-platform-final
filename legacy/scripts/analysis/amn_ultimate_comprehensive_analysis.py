#!/usr/bin/env python3
"""
AMN Service - Ultimate Comprehensive Analysis
==============================================
Multi-dimensional deep analysis for AMN (Safe Taxi) service
Following the proven KNZ/DSH analysis methodology

SERVICE: AMN (Safe Taxi / Amani)
MODE: ANALYSIS ONLY - NO FILE MODIFICATIONS
"""

import pandas as pd
import json
from pathlib import Path
from datetime import datetime
from collections import Counter, defaultdict

# Configuration
REPO_ROOT = Path(__file__).resolve().parents[2]
SERVICE_CODE = "AMN"
SERVICE_NAME = "Safe Taxi (Amani)"

# Master files
MASTER_OPS = REPO_ROOT / "registry/master-ops/Master_OPERATIONS_UNIVERSE_normalized.csv"
MASTER_OAS = REPO_ROOT / "registry/master-ops/Master_OAS_OPERATIONS.csv"
MASTER_SCREENS = REPO_ROOT / "registry/master-ops/Master_SCREENS_CATALOG.csv"
MASTER_TRACE = REPO_ROOT / "registry/master-ops/Master_TRACEABILITY.csv"

OUTPUT_FILE = REPO_ROOT / "reports/amn_ultimate_comprehensive_analysis.json"


def load_data():
    """Load all master data"""
    print(f"📥 Loading master data for {SERVICE_NAME}...")
    
    ops_df = pd.read_csv(MASTER_OPS, encoding='utf-8-sig', low_memory=False)
    oas_df = pd.read_csv(MASTER_OAS, encoding='utf-8-sig', low_memory=False)
    screens_df = pd.read_csv(MASTER_SCREENS, encoding='utf-8-sig', low_memory=False)
    trace_df = pd.read_csv(MASTER_TRACE, encoding='utf-8-sig', low_memory=False)
    
    return ops_df, oas_df, screens_df, trace_df


def analyze_operations_universe(ops_df):
    """Step 1: Universe snapshot"""
    print(f"\n🔍 Step 1: Analyzing Operations Universe for {SERVICE_CODE}...")
    
    # Filter AMN operations
    amn_ops = ops_df[ops_df['service_code'] == SERVICE_CODE].copy()
    
    # Count operations with clear HTTP method + path
    with_http = amn_ops[amn_ops['http_method'].notna() & (amn_ops['http_method'] != '')].shape[0]
    with_path = amn_ops[amn_ops['path_or_route'].notna() & (amn_ops['path_or_route'] != '')].shape[0]
    complete = amn_ops[
        (amn_ops['http_method'].notna()) & 
        (amn_ops['http_method'] != '') & 
        (amn_ops['path_or_route'].notna()) & 
        (amn_ops['path_or_route'] != '')
    ].shape[0]
    
    # Surface distribution
    surface_dist = amn_ops['surface_id'].value_counts().to_dict()
    
    # Missing surfaces
    missing_surfaces = amn_ops[
        amn_ops['surface_id'].isna() | 
        (amn_ops['surface_id'] == '') | 
        (amn_ops['surface_id'] == 'UNKNOWN')
    ].shape[0]
    
    # HTTP method distribution
    method_dist = amn_ops['http_method'].value_counts().to_dict()
    
    # Check prefix consistency
    with_amn_prefix = amn_ops['op_uid'].astype(str).str.startswith('AMN:').sum()
    without_amn_prefix = len(amn_ops) - with_amn_prefix
    
    # Check for potential misclassifications
    amn_paths = amn_ops['path_or_route'].astype(str).str.contains('/amn/', case=False, na=False).sum()
    non_amn_paths = len(amn_ops) - amn_paths
    
    return {
        "total_operations": int(len(amn_ops)),
        "with_http_method": int(with_http),
        "with_path": int(with_path),
        "complete_ops": int(complete),
        "incomplete_ops": int(len(amn_ops) - complete),
        "missing_surfaces": int(missing_surfaces),
        "surface_coverage_pct": round((1 - missing_surfaces / len(amn_ops)) * 100, 1) if len(amn_ops) > 0 else 0,
        "surface_distribution": {k: int(v) for k, v in surface_dist.items()},
        "method_distribution": {k: int(v) for k, v in method_dist.items()},
        "with_amn_prefix": int(with_amn_prefix),
        "without_amn_prefix": int(without_amn_prefix),
        "with_amn_path": int(amn_paths),
        "without_amn_path": int(non_amn_paths),
        "sample_operations": amn_ops.head(10)[['op_uid', 'http_method', 'path_or_route', 'surface_id']].to_dict('records'),
        "potential_misclassification": bool(non_amn_paths > 0)
    }


def analyze_openapi_parity(ops_df, oas_df):
    """Step 2: Universe vs OpenAPI comparison"""
    print(f"\n🔍 Step 2: Analyzing OpenAPI Parity for {SERVICE_CODE}...")
    
    # Filter AMN operations
    amn_ops = ops_df[ops_df['service_code'] == SERVICE_CODE].copy()
    
    # Filter AMN OAS operations
    service_col = 'service_code' if 'service_code' in oas_df.columns else 'service'
    amn_oas = oas_df[oas_df[service_col] == SERVICE_CODE].copy() if service_col in oas_df.columns else pd.DataFrame()
    
    # Create normalized keys for matching
    amn_ops['match_key'] = amn_ops['http_method'].astype(str).str.upper() + '::' + amn_ops['path_or_route'].astype(str)
    
    if len(amn_oas) > 0:
        amn_oas['match_key'] = amn_oas['method'].astype(str).str.upper() + '::' + amn_oas['path'].astype(str)
        
        # Find matches
        universe_keys = set(amn_ops['match_key'].dropna())
        oas_keys = set(amn_oas['match_key'].dropna())
        
        matched = universe_keys.intersection(oas_keys)
        universe_only = universe_keys - oas_keys
        oas_only = oas_keys - universe_keys
        
        # Calculate parity ratio
        parity_ratio = len(matched) / len(universe_keys) if len(universe_keys) > 0 else 0
    else:
        matched = set()
        universe_only = set(amn_ops['match_key'].dropna())
        oas_only = set()
        parity_ratio = 0
    
    # Duplicate path+method detection
    path_method_counts = amn_ops.groupby('match_key').size()
    duplicates = path_method_counts[path_method_counts > 1].to_dict()
    
    return {
        "universe_operations": int(len(amn_ops)),
        "oas_operations": int(len(amn_oas)),
        "matched": int(len(matched)),
        "universe_only": int(len(universe_only)),
        "oas_only": int(len(oas_only)),
        "parity_ratio": round(parity_ratio, 4),
        "parity_percentage": round(parity_ratio * 100, 1),
        "duplicate_path_method": int(len(duplicates)),
        "duplicates_sample": {k: int(v) for k, v in list(duplicates.items())[:5]} if duplicates else {}
    }


def analyze_backend_coverage(ops_df):
    """Step 3: Backend controller analysis"""
    print(f"\n🔍 Step 3: Analyzing Backend Coverage for {SERVICE_CODE}...")
    
    # Filter AMN operations
    amn_ops = ops_df[ops_df['service_code'] == SERVICE_CODE].copy()
    
    # Operations marked as from code
    from_code = amn_ops[amn_ops['is_from_code'] == True].shape[0]
    from_openapi = amn_ops[amn_ops['is_from_openapi'] == True].shape[0]
    from_ui = amn_ops[amn_ops['is_from_ui'] == True].shape[0]
    
    # Controller/source file distribution
    source_files = amn_ops['source_file'].value_counts().head(10).to_dict()
    
    return {
        "from_code": int(from_code),
        "from_openapi": int(from_openapi),
        "from_ui": int(from_ui),
        "backend_coverage_pct": round((from_code / len(amn_ops)) * 100, 1) if len(amn_ops) > 0 else 0,
        "source_file_distribution": {k: int(v) for k, v in source_files.items()}
    }


def analyze_frontend_traceability(ops_df, screens_df, trace_df):
    """Step 4: Frontend & Traceability analysis"""
    print(f"\n🔍 Step 4: Analyzing Frontend Traceability for {SERVICE_CODE}...")
    
    # Filter AMN data
    amn_ops = ops_df[ops_df['service_code'] == SERVICE_CODE].copy()
    amn_screens = screens_df[screens_df['RelatedService'] == SERVICE_CODE].copy()
    
    # Filter traces
    trace_ops_col = 'OperationId' if 'OperationId' in trace_df.columns else 'op_uid'
    amn_traces = trace_df[
        trace_df[trace_ops_col].astype(str).str.upper().str.startswith(f"{SERVICE_CODE}:")
    ] if trace_ops_col in trace_df.columns else pd.DataFrame()
    
    # Operations with traces
    if len(amn_traces) > 0:
        ops_in_trace = set(amn_traces[trace_ops_col].dropna())
        ops_with_trace = amn_ops[amn_ops['op_uid'].isin(ops_in_trace)].shape[0]
        unique_traced_ops = len(ops_in_trace)
        
        # Screens with traces
        trace_screen_col = 'ScreenId' if 'ScreenId' in amn_traces.columns else 'screen_id'
        screens_in_trace = set(amn_traces[trace_screen_col].dropna())
        
        screen_id_col = 'ScreenId' if 'ScreenId' in amn_screens.columns else 'screen_id'
        screens_with_trace = amn_screens[amn_screens[screen_id_col].isin(screens_in_trace)].shape[0] if screen_id_col in amn_screens.columns else 0
        
        # Surface distribution in traces
        trace_surface_col = 'surfaceId' if 'surfaceId' in amn_traces.columns else 'surface_id'
        trace_surface_dist = amn_traces[trace_surface_col].value_counts().to_dict()
    else:
        ops_in_trace = set()
        ops_with_trace = 0
        unique_traced_ops = 0
        screens_in_trace = set()
        screens_with_trace = 0
        trace_surface_dist = {}
    
    # Screens without traces
    screens_without_trace = len(amn_screens) - screens_with_trace
    
    # Operations without traces
    ops_without_trace = len(amn_ops) - ops_with_trace
    
    # Get screen sample
    screen_cols = []
    for col in ['ScreenId', 'ScreenTitle', 'RelatedService']:
        if col in amn_screens.columns:
            screen_cols.append(col)
    
    screen_sample = amn_screens.head(10)[screen_cols].to_dict('records') if screen_cols else []
    
    return {
        "total_screens": int(len(amn_screens)),
        "screens_with_trace": int(screens_with_trace),
        "screens_without_trace": int(screens_without_trace),
        "screen_trace_coverage_pct": round((screens_with_trace / len(amn_screens)) * 100, 1) if len(amn_screens) > 0 else 0,
        "total_traces": int(len(amn_traces)),
        "ops_with_trace": int(ops_with_trace),
        "unique_traced_ops": int(unique_traced_ops),
        "ops_without_trace": int(ops_without_trace),
        "operation_trace_coverage_pct": round((unique_traced_ops / len(amn_ops)) * 100, 1) if len(amn_ops) > 0 else 0,
        "trace_surface_distribution": {k: int(v) for k, v in trace_surface_dist.items()},
        "screen_sample": screen_sample
    }


def analyze_duplicates_conflicts(ops_df, screens_df, trace_df):
    """Step 5: Duplicates, Conflicts & Gaps"""
    print(f"\n🔍 Step 5: Analyzing Duplicates, Conflicts & Gaps for {SERVICE_CODE}...")
    
    # Filter AMN data
    amn_ops = ops_df[ops_df['service_code'] == SERVICE_CODE].copy()
    amn_screens = screens_df[screens_df['RelatedService'] == SERVICE_CODE].copy()
    
    # Filter traces
    trace_ops_col = 'OperationId' if 'OperationId' in trace_df.columns else 'op_uid'
    amn_traces = trace_df[
        trace_df[trace_ops_col].astype(str).str.upper().str.startswith(f"{SERVICE_CODE}:")
    ] if trace_ops_col in trace_df.columns else pd.DataFrame()
    
    issues = {}
    
    # 1. Duplicate operation keys
    op_uid_counts = amn_ops['op_uid'].value_counts()
    dup_op_uids = op_uid_counts[op_uid_counts > 1].to_dict()
    issues['duplicate_op_uids'] = int(len(dup_op_uids))
    
    # 2. Duplicate path+method
    amn_ops = amn_ops.copy()
    amn_ops['path_method'] = amn_ops['http_method'].astype(str) + '::' + amn_ops['path_or_route'].astype(str)
    path_method_counts = amn_ops['path_method'].value_counts()
    dup_path_method = path_method_counts[path_method_counts > 1].to_dict()
    issues['duplicate_path_method'] = int(len(dup_path_method))
    
    # 3. Duplicate screen IDs
    screen_id_col = 'ScreenId' if 'ScreenId' in amn_screens.columns else 'screen_id'
    if screen_id_col in amn_screens.columns:
        screen_id_counts = amn_screens[screen_id_col].value_counts()
        dup_screen_ids = screen_id_counts[screen_id_counts > 1].to_dict()
        issues['duplicate_screen_ids'] = int(len(dup_screen_ids))
    else:
        issues['duplicate_screen_ids'] = 0
    
    # 4. Duplicate traces
    if len(amn_traces) > 0:
        trace_screen_col = 'ScreenId' if 'ScreenId' in amn_traces.columns else 'screen_id'
        trace_surface_col = 'surfaceId' if 'surfaceId' in amn_traces.columns else 'surface_id'
        
        if all(col in amn_traces.columns for col in [trace_ops_col, trace_screen_col, trace_surface_col]):
            amn_traces = amn_traces.copy()
            amn_traces['trace_key'] = (
                amn_traces[trace_ops_col].astype(str) + '::' + 
                amn_traces[trace_screen_col].astype(str) + '::' + 
                amn_traces[trace_surface_col].astype(str)
            )
            trace_counts = amn_traces['trace_key'].value_counts()
            dup_traces = trace_counts[trace_counts > 1].to_dict()
            issues['duplicate_traces'] = int(len(dup_traces))
            issues['duplicate_traces_total_rows'] = int(trace_counts[trace_counts > 1].sum() - len(dup_traces)) if len(dup_traces) > 0 else 0
        else:
            issues['duplicate_traces'] = 0
            issues['duplicate_traces_total_rows'] = 0
    else:
        issues['duplicate_traces'] = 0
        issues['duplicate_traces_total_rows'] = 0
    
    # 5. Orphan operations in traces
    if len(amn_traces) > 0:
        all_ops = set(amn_ops['op_uid'].dropna())
        trace_ops = set(amn_traces[trace_ops_col].dropna())
        orphan_trace_ops = trace_ops - all_ops
        issues['orphan_trace_operations'] = int(len(orphan_trace_ops))
    else:
        issues['orphan_trace_operations'] = 0
    
    # 6. Orphan screens in traces
    if len(amn_traces) > 0 and screen_id_col in amn_screens.columns:
        all_screens = set(amn_screens[screen_id_col].dropna())
        trace_screen_col = 'ScreenId' if 'ScreenId' in amn_traces.columns else 'screen_id'
        trace_screens = set(amn_traces[trace_screen_col].dropna())
        orphan_trace_screens = trace_screens - all_screens
        issues['orphan_trace_screens'] = int(len(orphan_trace_screens))
    else:
        issues['orphan_trace_screens'] = 0
    
    # 7. Invalid/placeholder screens
    if screen_id_col in amn_screens.columns:
        invalid_screens = amn_screens[
            amn_screens[screen_id_col].astype(str).str.contains('UNKNOWN|TODO|PLACEHOLDER', case=False, na=False)
        ].shape[0]
        issues['invalid_placeholder_screens'] = int(invalid_screens)
    else:
        issues['invalid_placeholder_screens'] = 0
    
    return issues


def calculate_amn_score(analysis_results):
    """Calculate overall AMN quality score (0-100)"""
    
    universe = analysis_results['universe_snapshot']
    parity = analysis_results['openapi_parity']
    trace = analysis_results['frontend_traceability']
    
    # Component scores
    surface_score = universe['surface_coverage_pct']
    parity_score = parity['parity_percentage']
    trace_score = trace['operation_trace_coverage_pct']
    
    # Weighted average
    total_score = (
        surface_score * 0.30 +  # 30% weight
        parity_score * 0.40 +    # 40% weight
        trace_score * 0.30       # 30% weight
    )
    
    return {
        "overall_score": round(total_score, 1),
        "component_scores": {
            "surface_coverage": round(surface_score, 1),
            "openapi_parity": round(parity_score, 1),
            "trace_coverage": round(trace_score, 1)
        }
    }


def generate_worklist(analysis_results):
    """Generate execution worklist based on analysis"""
    print(f"\n🔍 Step 6: Generating Worklist for {SERVICE_CODE}...")
    
    worklist = []
    task_id = 1
    
    # Universe analysis
    universe = analysis_results['universe_snapshot']
    
    # Task: Fix potential misclassifications
    if universe.get('potential_misclassification') and universe['without_amn_path'] > 0:
        worklist.append({
            "task_id": f"AMN-OPS-VERIFY-{task_id:03d}",
            "type": "VERIFY",
            "risk": "Medium",
            "title": f"Verify {universe['without_amn_path']} operations without /amn/ path",
            "affected_files": ["registry/master-ops/Master_OPERATIONS_UNIVERSE_normalized.csv"],
            "affected_count": universe['without_amn_path'],
            "safe_for_automation": False,
            "notes": "Check if these operations are truly AMN or misclassified (like KNZ case)"
        })
        task_id += 1
    
    # Task: Fill missing surfaces
    if universe['missing_surfaces'] > 0:
        worklist.append({
            "task_id": f"AMN-OPS-ENRICH-{task_id:03d}",
            "type": "ENRICH",
            "risk": "Low",
            "title": f"Fill {universe['missing_surfaces']} missing surface_id values",
            "affected_files": ["registry/master-ops/Master_OPERATIONS_UNIVERSE_normalized.csv"],
            "affected_count": universe['missing_surfaces'],
            "safe_for_automation": True
        })
        task_id += 1
    
    # Task: Fix operation prefixes
    if universe['without_amn_prefix'] > 0:
        worklist.append({
            "task_id": f"AMN-OPS-FIX-{task_id:03d}",
            "type": "FIX",
            "risk": "Low",
            "title": f"Fix {universe['without_amn_prefix']} operations without AMN: prefix",
            "affected_files": ["registry/master-ops/Master_OPERATIONS_UNIVERSE_normalized.csv"],
            "affected_count": universe['without_amn_prefix'],
            "safe_for_automation": True
        })
        task_id += 1
    
    # Parity analysis
    parity = analysis_results['openapi_parity']
    
    # Task: Add missing OpenAPI operations
    if parity['universe_only'] > 0:
        worklist.append({
            "task_id": f"AMN-OAS-ADD-{task_id:03d}",
            "type": "ADD",
            "risk": "Medium",
            "title": f"Generate OpenAPI spec for {parity['universe_only']} operations",
            "affected_files": ["oas/services/amn/openapi.yaml", "registry/master-ops/Master_OAS_OPERATIONS.csv"],
            "affected_count": parity['universe_only'],
            "safe_for_automation": False,
            "notes": "Semi-automated generation like KNZ"
        })
        task_id += 1
    
    # Task: Resolve duplicate path+method
    if parity['duplicate_path_method'] > 0:
        worklist.append({
            "task_id": f"AMN-OPS-CLEANUP-{task_id:03d}",
            "type": "CLEANUP",
            "risk": "Medium",
            "title": f"Resolve {parity['duplicate_path_method']} duplicate path+method combinations",
            "affected_files": ["registry/master-ops/Master_OPERATIONS_UNIVERSE_normalized.csv"],
            "affected_count": parity['duplicate_path_method'],
            "safe_for_automation": False
        })
        task_id += 1
    
    # Traceability analysis
    trace = analysis_results['frontend_traceability']
    
    # Task: Create missing traces
    if trace['ops_without_trace'] > 0:
        worklist.append({
            "task_id": f"AMN-TRACE-ADD-{task_id:03d}",
            "type": "ADD",
            "risk": "Low",
            "title": f"Create traces for {trace['ops_without_trace']} operations",
            "affected_files": ["registry/master-ops/Master_TRACEABILITY.csv"],
            "affected_count": trace['ops_without_trace'],
            "safe_for_automation": False,
            "notes": "Pattern-based trace creation like KNZ"
        })
        task_id += 1
    
    # Issues analysis
    issues = analysis_results['duplicates_conflicts_gaps']
    
    # Task: Remove duplicate traces
    if issues.get('duplicate_traces_total_rows', 0) > 0:
        worklist.append({
            "task_id": f"AMN-TRACE-CLEANUP-{task_id:03d}",
            "type": "CLEANUP",
            "risk": "Low",
            "title": f"Remove {issues['duplicate_traces_total_rows']} duplicate trace rows",
            "affected_files": ["registry/master-ops/Master_TRACEABILITY.csv"],
            "affected_count": issues['duplicate_traces_total_rows'],
            "safe_for_automation": True
        })
        task_id += 1
    
    return worklist


def main():
    """Main execution"""
    print("=" * 80)
    print("AMN SERVICE - ULTIMATE COMPREHENSIVE ANALYSIS")
    print("=" * 80)
    print(f"Service: {SERVICE_NAME} ({SERVICE_CODE})")
    print(f"Timestamp: {datetime.now().isoformat()}")
    print(f"Mode: ANALYSIS ONLY - NO FILE MODIFICATIONS")
    print("=" * 80)
    
    # Load data
    ops_df, oas_df, screens_df, trace_df = load_data()
    
    # Run all analyses
    results = {
        "service_code": SERVICE_CODE,
        "service_name": SERVICE_NAME,
        "analysis_timestamp": datetime.now().isoformat(),
        "mode": "ANALYSIS_ONLY",
        "universe_snapshot": analyze_operations_universe(ops_df),
        "openapi_parity": analyze_openapi_parity(ops_df, oas_df),
        "backend_coverage": analyze_backend_coverage(ops_df),
        "frontend_traceability": analyze_frontend_traceability(ops_df, screens_df, trace_df),
        "duplicates_conflicts_gaps": analyze_duplicates_conflicts(ops_df, screens_df, trace_df)
    }
    
    # Generate worklist
    results['worklist'] = generate_worklist(results)
    
    # Calculate score
    results['quality_score'] = calculate_amn_score(results)
    
    # Save results
    OUTPUT_FILE.parent.mkdir(parents=True, exist_ok=True)
    with open(OUTPUT_FILE, 'w', encoding='utf-8') as f:
        json.dump(results, f, ensure_ascii=False, indent=2)
    
    # Print summary
    print(f"\n" + "=" * 80)
    print(f"✅ ANALYSIS COMPLETE")
    print(f"=" * 80)
    print(f"\n📊 AMN SNAPSHOT:")
    print(f"  Operations:        {results['universe_snapshot']['total_operations']}")
    print(f"  Surface Coverage:  {results['universe_snapshot']['surface_coverage_pct']}%")
    print(f"  OpenAPI Parity:    {results['openapi_parity']['parity_percentage']}%")
    print(f"  Trace Coverage:    {results['frontend_traceability']['operation_trace_coverage_pct']}%")
    print(f"\n🎯 OVERALL SCORE:     {results['quality_score']['overall_score']}/100")
    print(f"\n📋 WORKLIST:          {len(results['worklist'])} tasks generated")
    print(f"\n💾 Report saved:      {OUTPUT_FILE}")
    print(f"\n⚠️  MODE: ANALYSIS ONLY - Awaiting explicit approval for execution")
    print(f"\n" + "=" * 80)
    
    return results


if __name__ == "__main__":
    main()

