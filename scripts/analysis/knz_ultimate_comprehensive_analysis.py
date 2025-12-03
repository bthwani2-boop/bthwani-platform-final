#!/usr/bin/env python3
"""
KNZ Service - Ultimate Comprehensive Analysis
==============================================
Multi-dimensional deep analysis for KNZ (Marketplace) service
Following the proven DSH analysis methodology
"""

import pandas as pd
import json
from pathlib import Path
from datetime import datetime
from collections import Counter, defaultdict

# Configuration
REPO_ROOT = Path(__file__).resolve().parents[2]
SERVICE_CODE = "KNZ"
SERVICE_NAME = "Marketplace (Kanz)"

# Master files
MASTER_OPS = REPO_ROOT / "registry/master-ops/Master_OPERATIONS_UNIVERSE_normalized.csv"
MASTER_OAS = REPO_ROOT / "registry/master-ops/Master_OAS_OPERATIONS.csv"
MASTER_SCREENS = REPO_ROOT / "registry/master-ops/Master_SCREENS_CATALOG.csv"
MASTER_TRACE = REPO_ROOT / "registry/master-ops/Master_TRACEABILITY.csv"

OUTPUT_FILE = REPO_ROOT / "reports/knz_ultimate_comprehensive_analysis.json"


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
    
    # Filter KNZ operations
    knz_ops = ops_df[ops_df['service_code'] == SERVICE_CODE].copy()
    
    # Count operations with clear HTTP method + path
    with_http = knz_ops[knz_ops['http_method'].notna() & (knz_ops['http_method'] != '')].shape[0]
    with_path = knz_ops[knz_ops['path_or_route'].notna() & (knz_ops['path_or_route'] != '')].shape[0]
    complete = knz_ops[
        (knz_ops['http_method'].notna()) & 
        (knz_ops['http_method'] != '') & 
        (knz_ops['path_or_route'].notna()) & 
        (knz_ops['path_or_route'] != '')
    ].shape[0]
    
    # Surface distribution
    surface_dist = knz_ops['surface_id'].value_counts().to_dict()
    
    # Missing surfaces
    missing_surfaces = knz_ops[
        knz_ops['surface_id'].isna() | 
        (knz_ops['surface_id'] == '') | 
        (knz_ops['surface_id'] == 'UNKNOWN')
    ].shape[0]
    
    # HTTP method distribution
    method_dist = knz_ops['http_method'].value_counts().to_dict()
    
    return {
        "total_operations": len(knz_ops),
        "with_http_method": with_http,
        "with_path": with_path,
        "complete_ops": complete,
        "incomplete_ops": len(knz_ops) - complete,
        "missing_surfaces": missing_surfaces,
        "surface_coverage_pct": round((1 - missing_surfaces / len(knz_ops)) * 100, 1) if len(knz_ops) > 0 else 0,
        "surface_distribution": surface_dist,
        "method_distribution": method_dist,
        "sample_operations": knz_ops.head(10)[['op_uid', 'http_method', 'path_or_route', 'surface_id']].to_dict('records')
    }


def analyze_openapi_parity(ops_df, oas_df):
    """Step 2: Universe vs OpenAPI comparison"""
    print(f"\n🔍 Step 2: Analyzing OpenAPI Parity for {SERVICE_CODE}...")
    
    # Filter KNZ operations
    knz_ops = ops_df[ops_df['service_code'] == SERVICE_CODE].copy()
    
    # Filter KNZ OAS operations
    knz_oas = oas_df[oas_df['service_code'] == SERVICE_CODE].copy()
    
    # Create normalized keys for matching
    knz_ops['match_key'] = knz_ops['http_method'].astype(str).str.upper() + '::' + knz_ops['path_or_route'].astype(str)
    knz_oas['match_key'] = knz_oas['method'].astype(str).str.upper() + '::' + knz_oas['path'].astype(str)
    
    # Find matches
    universe_keys = set(knz_ops['match_key'].dropna())
    oas_keys = set(knz_oas['match_key'].dropna())
    
    matched = universe_keys.intersection(oas_keys)
    universe_only = universe_keys - oas_keys
    oas_only = oas_keys - universe_keys
    
    # Calculate parity ratio
    parity_ratio = len(matched) / len(universe_keys) if len(universe_keys) > 0 else 0
    
    # Duplicate path+method detection
    path_method_counts = knz_ops.groupby('match_key').size()
    duplicates = path_method_counts[path_method_counts > 1].to_dict()
    
    return {
        "universe_operations": len(universe_keys),
        "oas_operations": len(oas_keys),
        "matched": len(matched),
        "universe_only": len(universe_only),
        "oas_only": len(oas_only),
        "parity_ratio": round(parity_ratio, 4),
        "parity_percentage": round(parity_ratio * 100, 1),
        "duplicate_path_method": len(duplicates),
        "duplicates_sample": dict(list(duplicates.items())[:5]) if duplicates else {}
    }


def analyze_backend_coverage(ops_df):
    """Step 3: Backend controller analysis"""
    print(f"\n🔍 Step 3: Analyzing Backend Coverage for {SERVICE_CODE}...")
    
    # Filter KNZ operations
    knz_ops = ops_df[ops_df['service_code'] == SERVICE_CODE].copy()
    
    # Operations marked as from code
    from_code = knz_ops[knz_ops['is_from_code'] == True].shape[0]
    from_openapi = knz_ops[knz_ops['is_from_openapi'] == True].shape[0]
    from_ui = knz_ops[knz_ops['is_from_ui'] == True].shape[0]
    
    # Controller/source file distribution
    source_files = knz_ops['source_file'].value_counts().head(10).to_dict()
    
    return {
        "from_code": from_code,
        "from_openapi": from_openapi,
        "from_ui": from_ui,
        "backend_coverage_pct": round((from_code / len(knz_ops)) * 100, 1) if len(knz_ops) > 0 else 0,
        "source_file_distribution": source_files
    }


def analyze_frontend_traceability(ops_df, screens_df, trace_df):
    """Step 4: Frontend & Traceability analysis"""
    print(f"\n🔍 Step 4: Analyzing Frontend Traceability for {SERVICE_CODE}...")
    
    # Filter KNZ data
    knz_ops = ops_df[ops_df['service_code'] == SERVICE_CODE].copy()
    knz_screens = screens_df[screens_df['RelatedService'] == SERVICE_CODE].copy()
    
    # Filter traces by extracting service from OperationId (op_uid format: SERVICE:METHOD:PATH)
    # Use OperationId column
    trace_ops_col = 'OperationId' if 'OperationId' in trace_df.columns else 'op_uid'
    trace_screen_col = 'ScreenId' if 'ScreenId' in trace_df.columns else 'screen_id'
    trace_surface_col = 'surfaceId' if 'surfaceId' in trace_df.columns else 'surface_id'
    
    # Extract service code from OperationId
    if trace_ops_col in trace_df.columns:
        knz_trace = trace_df[
            trace_df[trace_ops_col].astype(str).str.upper().str.startswith(f"{SERVICE_CODE}:")
        ].copy()
    else:
        knz_trace = pd.DataFrame()
    
    # Operations with traces
    if len(knz_trace) > 0:
        ops_in_trace = set(knz_trace[trace_ops_col].dropna())
        ops_with_trace = knz_ops[knz_ops['op_uid'].isin(ops_in_trace)].shape[0]
        
        # Screens with traces
        screens_in_trace = set(knz_trace[trace_screen_col].dropna())
        screen_id_col = 'ScreenId' if 'ScreenId' in knz_screens.columns else 'screen_id'
        screens_with_trace = knz_screens[knz_screens[screen_id_col].isin(screens_in_trace)].shape[0] if screen_id_col in knz_screens.columns else 0
        
        # Surface distribution in traces
        trace_surface_dist = knz_trace[trace_surface_col].value_counts().to_dict()
    else:
        ops_in_trace = set()
        ops_with_trace = 0
        screens_in_trace = set()
        screens_with_trace = 0
        trace_surface_dist = {}
    
    # Screens without traces
    screens_without_trace = len(knz_screens) - screens_with_trace
    
    # Operations without traces
    ops_without_trace = len(knz_ops) - ops_with_trace
    
    # Get screen sample with available columns
    screen_cols = []
    for col in ['ScreenId', 'ScreenTitle', 'RelatedService']:
        if col in knz_screens.columns:
            screen_cols.append(col)
    
    screen_sample = knz_screens.head(10)[screen_cols].to_dict('records') if screen_cols else []
    
    return {
        "total_screens": len(knz_screens),
        "screens_with_trace": screens_with_trace,
        "screens_without_trace": screens_without_trace,
        "screen_trace_coverage_pct": round((screens_with_trace / len(knz_screens)) * 100, 1) if len(knz_screens) > 0 else 0,
        "total_traces": len(knz_trace),
        "ops_with_trace": ops_with_trace,
        "ops_without_trace": ops_without_trace,
        "operation_trace_coverage_pct": round((ops_with_trace / len(knz_ops)) * 100, 1) if len(knz_ops) > 0 else 0,
        "trace_surface_distribution": trace_surface_dist,
        "screen_sample": screen_sample
    }


def analyze_duplicates_conflicts(ops_df, screens_df, trace_df):
    """Step 5: Duplicates, Conflicts & Gaps"""
    print(f"\n🔍 Step 5: Analyzing Duplicates, Conflicts & Gaps for {SERVICE_CODE}...")
    
    # Filter KNZ data
    knz_ops = ops_df[ops_df['service_code'] == SERVICE_CODE].copy()
    knz_screens = screens_df[screens_df['RelatedService'] == SERVICE_CODE].copy()
    
    # Filter traces - use column names that exist
    trace_ops_col = 'OperationId' if 'OperationId' in trace_df.columns else 'op_uid'
    trace_screen_col = 'ScreenId' if 'ScreenId' in trace_df.columns else 'screen_id'
    trace_surface_col = 'surfaceId' if 'surfaceId' in trace_df.columns else 'surface_id'
    
    if trace_ops_col in trace_df.columns:
        knz_trace = trace_df[
            trace_df[trace_ops_col].astype(str).str.upper().str.startswith(f"{SERVICE_CODE}:")
        ].copy()
    else:
        knz_trace = pd.DataFrame()
    
    issues = {}
    
    # 1. Duplicate operation keys
    op_uid_counts = knz_ops['op_uid'].value_counts()
    dup_op_uids = op_uid_counts[op_uid_counts > 1].to_dict()
    issues['duplicate_op_uids'] = len(dup_op_uids)
    
    # 2. Duplicate path+method
    knz_ops['path_method'] = knz_ops['http_method'].astype(str) + '::' + knz_ops['path_or_route'].astype(str)
    path_method_counts = knz_ops['path_method'].value_counts()
    dup_path_method = path_method_counts[path_method_counts > 1].to_dict()
    issues['duplicate_path_method'] = len(dup_path_method)
    
    # 3. Duplicate screen IDs
    screen_id_col = 'ScreenId' if 'ScreenId' in knz_screens.columns else 'screen_id'
    if screen_id_col in knz_screens.columns:
        screen_id_counts = knz_screens[screen_id_col].value_counts()
        dup_screen_ids = screen_id_counts[screen_id_counts > 1].to_dict()
        issues['duplicate_screen_ids'] = len(dup_screen_ids)
    else:
        issues['duplicate_screen_ids'] = 0
    
    # 4. Duplicate traces (op_uid + screen_id + surface_id)
    if len(knz_trace) > 0 and all(col in knz_trace.columns for col in [trace_ops_col, trace_screen_col, trace_surface_col]):
        knz_trace['trace_key'] = (
            knz_trace[trace_ops_col].astype(str) + '::' + 
            knz_trace[trace_screen_col].astype(str) + '::' + 
            knz_trace[trace_surface_col].astype(str)
        )
        trace_counts = knz_trace['trace_key'].value_counts()
        dup_traces = trace_counts[trace_counts > 1].to_dict()
        issues['duplicate_traces'] = len(dup_traces)
        issues['duplicate_traces_total_rows'] = int(trace_counts[trace_counts > 1].sum() - len(dup_traces))
        
        # 5. Orphan operations in traces
        all_ops = set(knz_ops['op_uid'].dropna())
        trace_ops = set(knz_trace[trace_ops_col].dropna())
        orphan_trace_ops = trace_ops - all_ops
        issues['orphan_trace_operations'] = len(orphan_trace_ops)
        
        # 6. Orphan screens in traces
        screen_id_col = 'ScreenId' if 'ScreenId' in knz_screens.columns else 'screen_id'
        all_screens = set(knz_screens[screen_id_col].dropna()) if screen_id_col in knz_screens.columns else set()
        trace_screens = set(knz_trace[trace_screen_col].dropna())
        orphan_trace_screens = trace_screens - all_screens
        issues['orphan_trace_screens'] = len(orphan_trace_screens)
    else:
        issues['duplicate_traces'] = 0
        issues['duplicate_traces_total_rows'] = 0
        issues['orphan_trace_operations'] = 0
        issues['orphan_trace_screens'] = 0
    
    # 7. Invalid/placeholder screens
    screen_id_col = 'ScreenId' if 'ScreenId' in knz_screens.columns else 'screen_id'
    if screen_id_col in knz_screens.columns:
        invalid_screens = knz_screens[
            knz_screens[screen_id_col].astype(str).str.contains('UNKNOWN|TODO|PLACEHOLDER', case=False, na=False)
        ].shape[0]
        issues['invalid_placeholder_screens'] = invalid_screens
    else:
        issues['invalid_placeholder_screens'] = 0
    
    return issues


def generate_worklist(analysis_results):
    """Step 6: Generate execution worklist"""
    print(f"\n🔍 Step 6: Generating Worklist for {SERVICE_CODE}...")
    
    worklist = []
    task_id = 1
    
    # Universe analysis
    universe = analysis_results['universe_snapshot']
    
    # Task: Fill missing surfaces
    if universe['missing_surfaces'] > 0:
        worklist.append({
            "task_id": f"KNZ-OPS-ENRICH-{task_id:03d}",
            "type": "ENRICH",
            "risk": "Low",
            "title": f"Fill {universe['missing_surfaces']} missing surface_id values",
            "affected_files": ["registry/master-ops/Master_OPERATIONS_UNIVERSE_normalized.csv"],
            "affected_count": universe['missing_surfaces'],
            "safe_for_automation": True
        })
        task_id += 1
    
    # Parity analysis
    parity = analysis_results['openapi_parity']
    
    # Task: Add missing OpenAPI operations
    if parity['universe_only'] > 0:
        worklist.append({
            "task_id": f"KNZ-OAS-ADD-{task_id:03d}",
            "type": "ADD",
            "risk": "Medium",
            "title": f"Add {parity['universe_only']} operations to OpenAPI spec",
            "affected_files": ["oas/services/knz/openapi.yaml"],
            "affected_count": parity['universe_only'],
            "safe_for_automation": False
        })
        task_id += 1
    
    # Task: Resolve duplicate path+method
    if parity['duplicate_path_method'] > 0:
        worklist.append({
            "task_id": f"KNZ-OPS-CLEANUP-{task_id:03d}",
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
            "task_id": f"KNZ-TRACE-ADD-{task_id:03d}",
            "type": "ADD",
            "risk": "Low",
            "title": f"Create traces for {trace['ops_without_trace']} operations",
            "affected_files": ["registry/master-ops/Master_TRACEABILITY.csv"],
            "affected_count": trace['ops_without_trace'],
            "safe_for_automation": False
        })
        task_id += 1
    
    # Issues analysis
    issues = analysis_results['duplicates_conflicts_gaps']
    
    # Task: Remove duplicate traces
    if issues.get('duplicate_traces_total_rows', 0) > 0:
        worklist.append({
            "task_id": f"KNZ-TRACE-CLEANUP-{task_id:03d}",
            "type": "CLEANUP",
            "risk": "Low",
            "title": f"Remove {issues['duplicate_traces_total_rows']} duplicate trace rows",
            "affected_files": ["registry/master-ops/Master_TRACEABILITY.csv"],
            "affected_count": issues['duplicate_traces_total_rows'],
            "safe_for_automation": True
        })
        task_id += 1
    
    # Task: Clean up invalid screens
    if issues.get('invalid_placeholder_screens', 0) > 0:
        worklist.append({
            "task_id": f"KNZ-SCREEN-CLEANUP-{task_id:03d}",
            "type": "CLEANUP",
            "risk": "Low",
            "title": f"Remove {issues['invalid_placeholder_screens']} invalid/placeholder screens",
            "affected_files": ["registry/master-ops/Master_SCREENS_CATALOG.csv"],
            "affected_count": issues['invalid_placeholder_screens'],
            "safe_for_automation": True
        })
        task_id += 1
    
    # Task: Document orphan operations
    if issues.get('orphan_trace_operations', 0) > 0:
        worklist.append({
            "task_id": f"KNZ-TRACE-REFINE-{task_id:03d}",
            "type": "REFINE",
            "risk": "Medium",
            "title": f"Document/resolve {issues['orphan_trace_operations']} orphan trace operations",
            "affected_files": ["registry/LEGACY_TRACES_DOCUMENTATION.json"],
            "affected_count": issues['orphan_trace_operations'],
            "safe_for_automation": False
        })
        task_id += 1
    
    # Task: Document orphan screens
    if issues.get('orphan_trace_screens', 0) > 0:
        worklist.append({
            "task_id": f"KNZ-TRACE-REFINE-{task_id:03d}",
            "type": "REFINE",
            "risk": "Medium",
            "title": f"Document/resolve {issues['orphan_trace_screens']} orphan trace screens",
            "affected_files": ["registry/LEGACY_TRACES_DOCUMENTATION.json"],
            "affected_count": issues['orphan_trace_screens'],
            "safe_for_automation": False
        })
        task_id += 1
    
    return worklist


def calculate_knz_score(analysis_results):
    """Calculate overall KNZ quality score (0-100)"""
    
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


def main():
    """Main execution"""
    print(f"=" * 80)
    print(f"KNZ SERVICE - ULTIMATE COMPREHENSIVE ANALYSIS")
    print(f"=" * 80)
    print(f"Service: {SERVICE_NAME} ({SERVICE_CODE})")
    print(f"Timestamp: {datetime.now().isoformat()}")
    print(f"=" * 80)
    
    # Load data
    ops_df, oas_df, screens_df, trace_df = load_data()
    
    # Run all analyses
    results = {
        "service_code": SERVICE_CODE,
        "service_name": SERVICE_NAME,
        "analysis_timestamp": datetime.now().isoformat(),
        "universe_snapshot": analyze_operations_universe(ops_df),
        "openapi_parity": analyze_openapi_parity(ops_df, oas_df),
        "backend_coverage": analyze_backend_coverage(ops_df),
        "frontend_traceability": analyze_frontend_traceability(ops_df, screens_df, trace_df),
        "duplicates_conflicts_gaps": analyze_duplicates_conflicts(ops_df, screens_df, trace_df)
    }
    
    # Generate worklist
    results['worklist'] = generate_worklist(results)
    
    # Calculate score
    results['quality_score'] = calculate_knz_score(results)
    
    # Save results
    OUTPUT_FILE.parent.mkdir(parents=True, exist_ok=True)
    with open(OUTPUT_FILE, 'w', encoding='utf-8') as f:
        json.dump(results, f, ensure_ascii=False, indent=2)
    
    # Print summary
    print(f"\n" + "=" * 80)
    print(f"✅ ANALYSIS COMPLETE")
    print(f"=" * 80)
    print(f"\n📊 KNZ SNAPSHOT:")
    print(f"  Operations:        {results['universe_snapshot']['total_operations']}")
    print(f"  Surface Coverage:  {results['universe_snapshot']['surface_coverage_pct']}%")
    print(f"  OpenAPI Parity:    {results['openapi_parity']['parity_percentage']}%")
    print(f"  Trace Coverage:    {results['frontend_traceability']['operation_trace_coverage_pct']}%")
    print(f"\n🎯 OVERALL SCORE:     {results['quality_score']['overall_score']}/100")
    print(f"\n📋 WORKLIST:          {len(results['worklist'])} tasks generated")
    print(f"\n💾 Report saved:      {OUTPUT_FILE}")
    print(f"\n" + "=" * 80)
    
    return results


if __name__ == "__main__":
    main()

