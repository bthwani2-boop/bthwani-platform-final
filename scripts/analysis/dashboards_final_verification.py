#!/usr/bin/env python3
"""
Dashboards Final Verification
=============================
📊 DASHBOARDS - Complete validation
"""

import pandas as pd
from pathlib import Path
from datetime import datetime

# Configuration
REPO_ROOT = Path(__file__).resolve().parents[2]

# SSoT files
MASTER_OPS = REPO_ROOT / "registry/master-ops/Master_OPERATIONS_UNIVERSE_normalized.csv"
MASTER_TRACE = REPO_ROOT / "registry/master-ops/Master_TRACEABILITY.csv"
MASTER_SCREENS = REPO_ROOT / "registry/master-ops/Master_SCREENS_CATALOG.csv"
MASTER_VARS = REPO_ROOT / "registry/master-ops/Master_RUNTIME_VARS_CATALOG.csv"


def main():
    """Final verification"""
    print("="*80)
    print("DASHBOARDS FINAL VERIFICATION - Phase C Batch 3.2")
    print("="*80)
    print("📊 DASHBOARDS - Complete validation")
    print(f"Timestamp: {datetime.now().isoformat()}")
    print("="*80)
    
    # Load
    ops_df = pd.read_csv(MASTER_OPS, encoding='utf-8-sig', low_memory=False)
    trace_df = pd.read_csv(MASTER_TRACE, encoding='utf-8-sig', low_memory=False)
    screens_df = pd.read_csv(MASTER_SCREENS, encoding='utf-8-sig', low_memory=False)
    vars_df = pd.read_csv(MASTER_VARS, encoding='utf-8-sig', low_memory=False)
    
    # Dashboard operations
    dash_ops = ops_df[ops_df['surface_id'].astype(str).str.startswith('DASH-', na=False)]
    
    # Trace coverage
    trace_col = 'OperationId' if 'OperationId' in trace_df.columns else 'op_uid'
    all_dash_ops = set(dash_ops['op_uid'].astype(str))
    all_traced = set(trace_df[trace_col].astype(str))
    dash_traced = all_dash_ops & all_traced
    trace_coverage = len(dash_traced) / len(dash_ops) * 100
    
    # Vars coverage
    dash_var_pattern = '|'.join(['DASH', 'DASHBOARD', 'WIDGET', 'KPI', 'CHART', 'REFRESH', 'INTERVAL', 'THRESHOLD', 'OVERVIEW', 'CONSOLE', 'MONITORING', 'METRICS'])
    
    key_col = 'key' if 'key' in vars_df.columns else 'var_key'
    dash_vars = vars_df[
        vars_df[key_col].astype(str).str.contains(dash_var_pattern, na=False, case=False, regex=True)
    ]
    vars_with_default = len(dash_vars[dash_vars['default_value'].notna() & (dash_vars['default_value'] != '')])
    vars_coverage = vars_with_default / len(dash_vars) * 100 if len(dash_vars) > 0 else 100
    
    # Dashboard hubs
    surface_col = 'SurfaceId' if 'SurfaceId' in screens_df.columns else 'surface_id'
    all_surfaces = screens_df[surface_col].unique() if surface_col in screens_df.columns else []
    dashboard_hubs = [s for s in all_surfaces if str(s).startswith('DASH-')]
    
    # Key dashboards check
    key_dashboards = ['DASH-OPS', 'DASH-SUPPORT', 'DASH-BI']
    key_dash_ops = {}
    for dash in key_dashboards:
        dash_specific_ops = dash_ops[dash_ops['surface_id'] == dash]
        key_dash_ops[dash] = len(dash_specific_ops)
    
    # Overall score
    overall_score = (trace_coverage * 0.6 + vars_coverage * 0.4)
    
    print(f"\n🏆 DASHBOARDS VERIFICATION RESULTS")
    print("="*80)
    print(f"\n📊 Dashboard Hubs: {len(dashboard_hubs)}")
    print(f"   {', '.join(sorted(dashboard_hubs)[:10])}")
    
    print(f"\n📊 Dashboard Operations: {len(dash_ops)}")
    print(f"   Trace Coverage: {len(dash_traced)}/{len(dash_ops)} ({trace_coverage:.1f}%) {'✅' if trace_coverage == 100 else '⚠️'}")
    
    print(f"\n📊 Dashboard Vars: {len(dash_vars)}")
    print(f"   With Defaults: {vars_with_default}/{len(dash_vars)} ({vars_coverage:.1f}%) {'✅' if vars_coverage == 100 else '⚠️'}")
    
    print(f"\n📊 Key Dashboards Operations:")
    for dash in key_dashboards:
        ops_count = key_dash_ops.get(dash, 0)
        status = '✅' if ops_count > 0 else '⚠️'
        print(f"   {status} {dash}: {ops_count} operations")
    
    print(f"\n🏆 Overall Score: {overall_score:.1f}/100")
    
    # Exit criteria
    print(f"\n✅ EXIT CRITERIA VALIDATION:")
    print(f"   1. Trace Coverage 100%: {'PASS ✅' if trace_coverage == 100 else 'FAIL ⚠️'}")
    print(f"   2. Vars Complete: {'PASS ✅' if vars_coverage == 100 else 'FAIL ⚠️'}")
    print(f"   3. Key Dashboards Active: {'PASS ✅' if all(key_dash_ops.get(d, 0) > 0 for d in key_dashboards) else 'FAIL ⚠️'}")
    print(f"   4. Score >= 95: {'PASS ✅' if overall_score >= 95 else 'FAIL ⚠️'}")
    
    all_pass = (
        trace_coverage == 100 and
        vars_coverage == 100 and
        all(key_dash_ops.get(d, 0) > 0 for d in key_dashboards) and
        overall_score >= 95
    )
    
    print(f"\n{'🎊 ALL CRITERIA PASSED!' if all_pass else '⚠️ SOME CRITERIA FAILED'}")
    
    if all_pass:
        print("\n" + "="*80)
        print("🎊 DASHBOARDS COMPLETE - PERFECT!")
        print("="*80)
        print("✅ All dashboard operations traced")
        print("✅ All dashboard vars complete")
        print("✅ All key dashboards active")
        print("="*80)
    else:
        print("\n📋 Note: Some screens without operations require manual dashboard logic review")
    
    return {
        'dashboard_hubs': len(dashboard_hubs),
        'dashboard_operations': len(dash_ops),
        'trace_coverage': round(trace_coverage, 1),
        'vars_coverage': round(vars_coverage, 1),
        'key_dashboards': key_dash_ops,
        'overall_score': round(overall_score, 1),
        'all_pass': all_pass
    }


if __name__ == "__main__":
    main()

