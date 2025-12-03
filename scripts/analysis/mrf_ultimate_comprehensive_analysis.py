#!/usr/bin/env python3
"""
MRF Service - Ultimate Comprehensive Analysis
==============================================
Multi-dimensional deep analysis for MRF (Lost & Found) service
Following the proven KNZ/AMN analysis methodology with enhanced verification

SERVICE: MRF (Lost & Found)
MODE: ANALYSIS ONLY - NO FILE MODIFICATIONS
"""

import pandas as pd
import json
from pathlib import Path
from datetime import datetime
from collections import Counter
import re

# Configuration
REPO_ROOT = Path(__file__).resolve().parents[2]
SERVICE_CODE = "MRF"
SERVICE_NAME = "Lost & Found (Mafrood)"

# Master files
MASTER_OPS = REPO_ROOT / "registry/master-ops/Master_OPERATIONS_UNIVERSE_normalized.csv"
MASTER_OAS = REPO_ROOT / "registry/master-ops/Master_OAS_OPERATIONS.csv"
MASTER_SCREENS = REPO_ROOT / "registry/master-ops/Master_SCREENS_CATALOG.csv"
MASTER_TRACE = REPO_ROOT / "registry/master-ops/Master_TRACEABILITY.csv"

OUTPUT_FILE = REPO_ROOT / "reports/mrf_ultimate_comprehensive_analysis.json"


def extract_service_from_path(path):
    """Extract likely service from path - for verification"""
    if pd.isna(path):
        return 'UNKNOWN'
    
    path_str = str(path).lower()
    
    # Service patterns
    if any(p in path_str for p in ['/mrf/', '/lost/', '/found/', '/api/mrf/']):
        return 'MRF'
    elif any(p in path_str for p in ['/dsh/', '/delivery/', '/order/']):
        return 'DSH'
    elif any(p in path_str for p in ['/amn/', '/taxi/', '/ride/', '/captain/']):
        return 'AMN'
    elif any(p in path_str for p in ['/knz/', '/marketplace/', '/listing/']):
        return 'KNZ'
    elif any(p in path_str for p in ['/wlt/', '/wallet/', '/ledger/']):
        return 'WLT'
    
    return 'UNKNOWN'


def load_data():
    """Load all master data"""
    print(f"📥 Loading master data for {SERVICE_NAME}...")
    
    ops_df = pd.read_csv(MASTER_OPS, encoding='utf-8-sig', low_memory=False)
    oas_df = pd.read_csv(MASTER_OAS, encoding='utf-8-sig', low_memory=False)
    screens_df = pd.read_csv(MASTER_SCREENS, encoding='utf-8-sig', low_memory=False)
    trace_df = pd.read_csv(MASTER_TRACE, encoding='utf-8-sig', low_memory=False)
    
    return ops_df, oas_df, screens_df, trace_df


def analyze_operations_universe(ops_df):
    """Step 1: Universe snapshot with verification"""
    print(f"\n🔍 Step 1: Analyzing Operations Universe for {SERVICE_CODE}...")
    
    # Filter MRF operations
    mrf_ops = ops_df[ops_df['service_code'] == SERVICE_CODE].copy()
    
    # Basic counts
    with_http = mrf_ops[mrf_ops['http_method'].notna() & (mrf_ops['http_method'] != '')].shape[0]
    with_path = mrf_ops[mrf_ops['path_or_route'].notna() & (mrf_ops['path_or_route'] != '')].shape[0]
    complete = mrf_ops[
        (mrf_ops['http_method'].notna()) & 
        (mrf_ops['http_method'] != '') & 
        (mrf_ops['path_or_route'].notna()) & 
        (mrf_ops['path_or_route'] != '')
    ].shape[0]
    
    # Surface distribution
    surface_dist = mrf_ops['surface_id'].value_counts().to_dict()
    
    # Missing surfaces
    missing_surfaces = mrf_ops[
        mrf_ops['surface_id'].isna() | 
        (mrf_ops['surface_id'] == '') | 
        (mrf_ops['surface_id'] == 'UNKNOWN')
    ].shape[0]
    
    # HTTP method distribution
    method_dist = mrf_ops['http_method'].value_counts().to_dict()
    
    # CRITICAL: Check prefix consistency (learned from KNZ/AMN)
    with_mrf_prefix = mrf_ops['op_uid'].astype(str).str.startswith('MRF:').sum()
    without_mrf_prefix = len(mrf_ops) - with_mrf_prefix
    
    # CRITICAL: Check for potential misclassifications (learned from KNZ/AMN)
    mrf_paths = mrf_ops['path_or_route'].astype(str).str.contains('/mrf/', case=False, na=False).sum()
    non_mrf_paths = len(mrf_ops) - mrf_paths
    
    # Deep path analysis for verification
    mrf_ops_copy = mrf_ops.copy()
    mrf_ops_copy['service_from_path'] = mrf_ops_copy['path_or_route'].apply(extract_service_from_path)
    path_services = mrf_ops_copy['service_from_path'].value_counts().to_dict()
    
    return {
        "total_operations": int(len(mrf_ops)),
        "with_http_method": int(with_http),
        "with_path": int(with_path),
        "complete_ops": int(complete),
        "incomplete_ops": int(len(mrf_ops) - complete),
        "missing_surfaces": int(missing_surfaces),
        "surface_coverage_pct": round((1 - missing_surfaces / len(mrf_ops)) * 100, 1) if len(mrf_ops) > 0 else 0,
        "surface_distribution": {k: int(v) for k, v in surface_dist.items()},
        "method_distribution": {k: int(v) for k, v in method_dist.items()},
        "with_mrf_prefix": int(with_mrf_prefix),
        "without_mrf_prefix": int(without_mrf_prefix),
        "with_mrf_path": int(mrf_paths),
        "without_mrf_path": int(non_mrf_paths),
        "path_service_analysis": {k: int(v) for k, v in path_services.items()},
        "potential_misclassification": bool(non_mrf_paths > len(mrf_ops) * 0.5),
        "misclassification_risk": "HIGH" if non_mrf_paths > len(mrf_ops) * 0.7 else ("MEDIUM" if non_mrf_paths > len(mrf_ops) * 0.5 else "LOW"),
        "sample_operations": mrf_ops.head(10)[['op_uid', 'http_method', 'path_or_route', 'surface_id']].to_dict('records')
    }


def analyze_openapi_parity(ops_df, oas_df):
    """Step 2: Universe vs OpenAPI comparison"""
    print(f"\n🔍 Step 2: Analyzing OpenAPI Parity for {SERVICE_CODE}...")
    
    mrf_ops = ops_df[ops_df['service_code'] == SERVICE_CODE].copy()
    
    service_col = 'service_code' if 'service_code' in oas_df.columns else 'service'
    mrf_oas = oas_df[oas_df[service_col] == SERVICE_CODE].copy() if service_col in oas_df.columns else pd.DataFrame()
    
    mrf_ops['match_key'] = mrf_ops['http_method'].astype(str).str.upper() + '::' + mrf_ops['path_or_route'].astype(str)
    
    if len(mrf_oas) > 0:
        mrf_oas['match_key'] = mrf_oas['method'].astype(str).str.upper() + '::' + mrf_oas['path'].astype(str)
        universe_keys = set(mrf_ops['match_key'].dropna())
        oas_keys = set(mrf_oas['match_key'].dropna())
        matched = universe_keys.intersection(oas_keys)
        universe_only = universe_keys - oas_keys
        oas_only = oas_keys - universe_keys
        parity_ratio = len(matched) / len(universe_keys) if len(universe_keys) > 0 else 0
    else:
        matched = set()
        universe_only = set(mrf_ops['match_key'].dropna())
        oas_only = set()
        parity_ratio = 0
    
    path_method_counts = mrf_ops.groupby('match_key').size()
    duplicates = path_method_counts[path_method_counts > 1].to_dict()
    
    return {
        "universe_operations": int(len(mrf_ops)),
        "oas_operations": int(len(mrf_oas)),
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
    
    mrf_ops = ops_df[ops_df['service_code'] == SERVICE_CODE].copy()
    
    from_code = int(mrf_ops[mrf_ops['is_from_code'] == True].shape[0])
    from_openapi = int(mrf_ops[mrf_ops['is_from_openapi'] == True].shape[0])
    from_ui = int(mrf_ops[mrf_ops['is_from_ui'] == True].shape[0])
    
    source_files = mrf_ops['source_file'].value_counts().head(10).to_dict()
    
    return {
        "from_code": from_code,
        "from_openapi": from_openapi,
        "from_ui": from_ui,
        "backend_coverage_pct": round((from_code / len(mrf_ops)) * 100, 1) if len(mrf_ops) > 0 else 0,
        "source_file_distribution": {k: int(v) for k, v in source_files.items()}
    }


def analyze_frontend_traceability(ops_df, screens_df, trace_df):
    """Step 4: Frontend & Traceability analysis"""
    print(f"\n🔍 Step 4: Analyzing Frontend Traceability for {SERVICE_CODE}...")
    
    mrf_ops = ops_df[ops_df['service_code'] == SERVICE_CODE].copy()
    mrf_screens = screens_df[screens_df['RelatedService'] == SERVICE_CODE].copy()
    
    trace_ops_col = 'OperationId' if 'OperationId' in trace_df.columns else 'op_uid'
    mrf_traces = trace_df[
        trace_df[trace_ops_col].astype(str).str.upper().str.startswith(f"{SERVICE_CODE}:")
    ] if trace_ops_col in trace_df.columns else pd.DataFrame()
    
    if len(mrf_traces) > 0:
        ops_in_trace = set(mrf_traces[trace_ops_col].dropna())
        ops_with_trace = mrf_ops[mrf_ops['op_uid'].isin(ops_in_trace)].shape[0]
        unique_traced_ops = len(ops_in_trace)
        
        trace_screen_col = 'ScreenId' if 'ScreenId' in mrf_traces.columns else 'screen_id'
        screens_in_trace = set(mrf_traces[trace_screen_col].dropna())
        
        screen_id_col = 'ScreenId' if 'ScreenId' in mrf_screens.columns else 'screen_id'
        screens_with_trace = mrf_screens[mrf_screens[screen_id_col].isin(screens_in_trace)].shape[0] if screen_id_col in mrf_screens.columns else 0
        
        trace_surface_col = 'surfaceId' if 'surfaceId' in mrf_traces.columns else 'surface_id'
        trace_surface_dist = mrf_traces[trace_surface_col].value_counts().to_dict()
    else:
        ops_with_trace = 0
        unique_traced_ops = 0
        screens_with_trace = 0
        trace_surface_dist = {}
    
    screen_cols = [c for c in ['ScreenId', 'ScreenTitle', 'RelatedService'] if c in mrf_screens.columns]
    screen_sample = mrf_screens.head(10)[screen_cols].to_dict('records') if screen_cols else []
    
    return {
        "total_screens": int(len(mrf_screens)),
        "screens_with_trace": int(screens_with_trace),
        "screens_without_trace": int(len(mrf_screens) - screens_with_trace),
        "screen_trace_coverage_pct": round((screens_with_trace / len(mrf_screens)) * 100, 1) if len(mrf_screens) > 0 else 0,
        "total_traces": int(len(mrf_traces)),
        "ops_with_trace": int(ops_with_trace),
        "unique_traced_ops": int(unique_traced_ops),
        "ops_without_trace": int(len(mrf_ops) - ops_with_trace),
        "operation_trace_coverage_pct": round((unique_traced_ops / len(mrf_ops)) * 100, 1) if len(mrf_ops) > 0 else 0,
        "trace_surface_distribution": {k: int(v) for k, v in trace_surface_dist.items()},
        "screen_sample": screen_sample
    }


def analyze_duplicates_conflicts(ops_df, screens_df, trace_df):
    """Step 5: Duplicates, Conflicts & Gaps"""
    print(f"\n🔍 Step 5: Analyzing Duplicates, Conflicts & Gaps for {SERVICE_CODE}...")
    
    mrf_ops = ops_df[ops_df['service_code'] == SERVICE_CODE].copy()
    mrf_screens = screens_df[screens_df['RelatedService'] == SERVICE_CODE].copy()
    
    trace_ops_col = 'OperationId' if 'OperationId' in trace_df.columns else 'op_uid'
    mrf_traces = trace_df[
        trace_df[trace_ops_col].astype(str).str.upper().str.startswith(f"{SERVICE_CODE}:")
    ] if trace_ops_col in trace_df.columns else pd.DataFrame()
    
    issues = {}
    
    # Duplicates
    op_uid_counts = mrf_ops['op_uid'].value_counts()
    issues['duplicate_op_uids'] = int(len(op_uid_counts[op_uid_counts > 1]))
    
    mrf_ops = mrf_ops.copy()
    mrf_ops['path_method'] = mrf_ops['http_method'].astype(str) + '::' + mrf_ops['path_or_route'].astype(str)
    path_method_counts = mrf_ops['path_method'].value_counts()
    issues['duplicate_path_method'] = int(len(path_method_counts[path_method_counts > 1]))
    
    screen_id_col = 'ScreenId' if 'ScreenId' in mrf_screens.columns else 'screen_id'
    if screen_id_col in mrf_screens.columns:
        screen_counts = mrf_screens[screen_id_col].value_counts()
        issues['duplicate_screen_ids'] = int(len(screen_counts[screen_counts > 1]))
    else:
        issues['duplicate_screen_ids'] = 0
    
    # Trace duplicates
    if len(mrf_traces) > 0:
        trace_screen_col = 'ScreenId' if 'ScreenId' in mrf_traces.columns else 'screen_id'
        trace_surface_col = 'surfaceId' if 'surfaceId' in mrf_traces.columns else 'surface_id'
        
        if all(c in mrf_traces.columns for c in [trace_ops_col, trace_screen_col, trace_surface_col]):
            mrf_traces = mrf_traces.copy()
            mrf_traces['trace_key'] = (
                mrf_traces[trace_ops_col].astype(str) + '::' + 
                mrf_traces[trace_screen_col].astype(str) + '::' + 
                mrf_traces[trace_surface_col].astype(str)
            )
            trace_counts = mrf_traces['trace_key'].value_counts()
            dup_traces = trace_counts[trace_counts > 1]
            issues['duplicate_traces'] = int(len(dup_traces))
            issues['duplicate_traces_total_rows'] = int(dup_traces.sum() - len(dup_traces)) if len(dup_traces) > 0 else 0
        else:
            issues['duplicate_traces'] = 0
            issues['duplicate_traces_total_rows'] = 0
    else:
        issues['duplicate_traces'] = 0
        issues['duplicate_traces_total_rows'] = 0
    
    # Orphans
    if len(mrf_traces) > 0:
        all_ops = set(mrf_ops['op_uid'].dropna())
        trace_ops = set(mrf_traces[trace_ops_col].dropna())
        issues['orphan_trace_operations'] = int(len(trace_ops - all_ops))
        
        if screen_id_col in mrf_screens.columns:
            all_screens = set(mrf_screens[screen_id_col].dropna())
            trace_screen_col = 'ScreenId' if 'ScreenId' in mrf_traces.columns else 'screen_id'
            trace_screens = set(mrf_traces[trace_screen_col].dropna())
            issues['orphan_trace_screens'] = int(len(trace_screens - all_screens))
        else:
            issues['orphan_trace_screens'] = 0
    else:
        issues['orphan_trace_operations'] = 0
        issues['orphan_trace_screens'] = 0
    
    # Invalid screens
    if screen_id_col in mrf_screens.columns:
        invalid = mrf_screens[
            mrf_screens[screen_id_col].astype(str).str.contains('UNKNOWN|TODO|PLACEHOLDER', case=False, na=False)
        ].shape[0]
        issues['invalid_placeholder_screens'] = int(invalid)
    else:
        issues['invalid_placeholder_screens'] = 0
    
    return issues


def calculate_mrf_score(analysis_results):
    """Calculate overall MRF quality score"""
    universe = analysis_results['universe_snapshot']
    parity = analysis_results['openapi_parity']
    trace = analysis_results['frontend_traceability']
    
    surface_score = universe['surface_coverage_pct']
    parity_score = parity['parity_percentage']
    trace_score = trace['operation_trace_coverage_pct']
    
    total_score = (
        surface_score * 0.30 +
        parity_score * 0.40 +
        trace_score * 0.30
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
    """Generate execution worklist"""
    print(f"\n🔍 Step 6: Generating Worklist for {SERVICE_CODE}...")
    
    worklist = []
    task_id = 1
    
    universe = analysis_results['universe_snapshot']
    
    # CRITICAL: Add verification task if misclassification risk
    if universe.get('potential_misclassification'):
        worklist.append({
            "task_id": f"MRF-OPS-VERIFY-{task_id:03d}",
            "type": "VERIFY",
            "risk": universe.get('misclassification_risk', 'MEDIUM'),
            "title": f"Verify {universe['without_mrf_path']} operations without /mrf/ path",
            "affected_files": ["registry/master-ops/Master_OPERATIONS_UNIVERSE_normalized.csv"],
            "affected_count": universe['without_mrf_path'],
            "safe_for_automation": False,
            "notes": f"Misclassification risk: {universe.get('misclassification_risk')} - Based on KNZ/AMN pattern"
        })
        task_id += 1
    
    if universe['missing_surfaces'] > 0:
        worklist.append({
            "task_id": f"MRF-OPS-ENRICH-{task_id:03d}",
            "type": "ENRICH",
            "risk": "Low",
            "title": f"Fill {universe['missing_surfaces']} missing surface_id values",
            "affected_files": ["registry/master-ops/Master_OPERATIONS_UNIVERSE_normalized.csv"],
            "affected_count": universe['missing_surfaces'],
            "safe_for_automation": True
        })
        task_id += 1
    
    if universe['without_mrf_prefix'] > 0:
        worklist.append({
            "task_id": f"MRF-OPS-FIX-{task_id:03d}",
            "type": "FIX",
            "risk": "Low",
            "title": f"Fix {universe['without_mrf_prefix']} operations without MRF: prefix",
            "affected_files": ["registry/master-ops/Master_OPERATIONS_UNIVERSE_normalized.csv"],
            "affected_count": universe['without_mrf_prefix'],
            "safe_for_automation": True
        })
        task_id += 1
    
    parity = analysis_results['openapi_parity']
    if parity['universe_only'] > 0:
        worklist.append({
            "task_id": f"MRF-OAS-ADD-{task_id:03d}",
            "type": "ADD",
            "risk": "Medium",
            "title": f"Generate OpenAPI spec for {parity['universe_only']} operations",
            "affected_files": ["oas/services/mrf/openapi.yaml", "registry/master-ops/Master_OAS_OPERATIONS.csv"],
            "affected_count": parity['universe_only'],
            "safe_for_automation": False
        })
        task_id += 1
    
    trace = analysis_results['frontend_traceability']
    if trace['ops_without_trace'] > 0:
        worklist.append({
            "task_id": f"MRF-TRACE-ADD-{task_id:03d}",
            "type": "ADD",
            "risk": "Low",
            "title": f"Create traces for {trace['ops_without_trace']} operations",
            "affected_files": ["registry/master-ops/Master_TRACEABILITY.csv"],
            "affected_count": trace['ops_without_trace'],
            "safe_for_automation": False
        })
        task_id += 1
    
    return worklist


def main():
    """Main execution"""
    print("=" * 80)
    print("MRF SERVICE - ULTIMATE COMPREHENSIVE ANALYSIS")
    print("=" * 80)
    print(f"Service: {SERVICE_NAME} ({SERVICE_CODE})")
    print(f"Timestamp: {datetime.now().isoformat()}")
    print(f"Mode: ANALYSIS ONLY - NO FILE MODIFICATIONS")
    print("=" * 80)
    
    ops_df, oas_df, screens_df, trace_df = load_data()
    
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
    
    results['worklist'] = generate_worklist(results)
    results['quality_score'] = calculate_mrf_score(results)
    
    OUTPUT_FILE.parent.mkdir(parents=True, exist_ok=True)
    with open(OUTPUT_FILE, 'w', encoding='utf-8') as f:
        json.dump(results, f, ensure_ascii=False, indent=2)
    
    print(f"\n" + "=" * 80)
    print(f"✅ ANALYSIS COMPLETE")
    print(f"=" * 80)
    print(f"\n📊 MRF SNAPSHOT:")
    print(f"  Operations:        {results['universe_snapshot']['total_operations']}")
    print(f"  Surface Coverage:  {results['universe_snapshot']['surface_coverage_pct']}%")
    print(f"  OpenAPI Parity:    {results['openapi_parity']['parity_percentage']}%")
    print(f"  Trace Coverage:    {results['frontend_traceability']['operation_trace_coverage_pct']}%")
    print(f"\n🎯 OVERALL SCORE:     {results['quality_score']['overall_score']}/100")
    
    # Warning if misclassification risk
    if results['universe_snapshot'].get('potential_misclassification'):
        print(f"\n⚠️  WARNING: Misclassification Risk: {results['universe_snapshot']['misclassification_risk']}")
        print(f"   {results['universe_snapshot']['without_mrf_path']} operations without /mrf/ path")
    
    print(f"\n📋 WORKLIST:          {len(results['worklist'])} tasks generated")
    print(f"\n💾 Report saved:      {OUTPUT_FILE}")
    print(f"\n🔒 MODE: ANALYSIS ONLY - Awaiting explicit approval")
    print(f"\n" + "=" * 80)
    
    return results


if __name__ == "__main__":
    main()

