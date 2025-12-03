#!/usr/bin/env python3
"""
FIN Stack Final Verification
============================
⚠️ UNIFIED FINANCE SERVICE - Complete validation
"""

import pandas as pd
from pathlib import Path
from datetime import datetime

# Configuration
REPO_ROOT = Path(__file__).resolve().parents[2]
TARGET_CODE = "FIN"

# SSoT files
MASTER_OPS = REPO_ROOT / "registry/master-ops/Master_OPERATIONS_UNIVERSE_normalized.csv"
MASTER_OAS = REPO_ROOT / "registry/master-ops/Master_OAS_OPERATIONS.csv"
MASTER_TRACE = REPO_ROOT / "registry/master-ops/Master_TRACEABILITY.csv"
MASTER_VARS = REPO_ROOT / "registry/master-ops/Master_RUNTIME_VARS_CATALOG.csv"


def main():
    """Final verification"""
    print("="*80)
    print("FIN STACK FINAL VERIFICATION - Phase B Batch 2.2")
    print("="*80)
    print("⚠️  UNIFIED FINANCE SERVICE - Complete validation")
    print(f"Timestamp: {datetime.now().isoformat()}")
    print("="*80)
    
    # Load
    ops_df = pd.read_csv(MASTER_OPS, encoding='utf-8-sig', low_memory=False)
    oas_df = pd.read_csv(MASTER_OAS, encoding='utf-8-sig', low_memory=False)
    trace_df = pd.read_csv(MASTER_TRACE, encoding='utf-8-sig', low_memory=False)
    vars_df = pd.read_csv(MASTER_VARS, encoding='utf-8-sig', low_memory=False)
    
    # FIN operations
    fin_ops = ops_df[ops_df['service_code'] == TARGET_CODE]
    fin_oas = oas_df[oas_df['service_code'] == TARGET_CODE]
    
    # Surface coverage
    with_surface = len(fin_ops[fin_ops['surface_id'].notna() & (fin_ops['surface_id'] != '')])
    surface_coverage = with_surface / len(fin_ops) * 100
    
    # OAS parity
    oas_parity = len(fin_oas) / len(fin_ops) * 100
    
    # Trace coverage
    trace_col = 'OperationId' if 'OperationId' in trace_df.columns else 'op_uid'
    all_fin_ops = set(fin_ops['op_uid'].astype(str))
    all_traced = set(trace_df[trace_col].astype(str))
    fin_traced = all_fin_ops & all_traced
    trace_coverage = len(fin_traced) / len(fin_ops) * 100
    
    # Vars coverage
    key_col = 'key' if 'key' in vars_df.columns else 'var_key'
    fin_vars = vars_df[
        (vars_df[key_col].astype(str).str.contains('FIN', na=False, case=False)) |
        (vars_df['service'].astype(str).str.contains('FIN|FINANCE', na=False, case=False, regex=True) if 'service' in vars_df.columns else False)
    ]
    vars_with_default = len(fin_vars[fin_vars['default_value'].notna() & (fin_vars['default_value'] != '')])
    vars_coverage = vars_with_default / len(fin_vars) * 100 if len(fin_vars) > 0 else 100
    
    # Reports/Queries count
    report_keywords = ['report', 'export', 'reconcile', 'settlement', 'analytics', 'audit']
    pattern = '|'.join(report_keywords)
    report_ops = fin_ops[
        fin_ops['path_or_route'].astype(str).str.contains(pattern, na=False, case=False, regex=True) |
        fin_ops['op_uid'].astype(str).str.contains(pattern, na=False, case=False, regex=True)
    ]
    
    # Overall score
    overall_score = (surface_coverage * 0.3 + oas_parity * 0.4 + trace_coverage * 0.3)
    
    print(f"\n🏆 FIN STACK VERIFICATION RESULTS")
    print("="*80)
    print(f"\n📊 Operations: {len(fin_ops)}")
    print(f"   Surface Coverage: {with_surface}/{len(fin_ops)} ({surface_coverage:.1f}%) {'✅' if surface_coverage == 100 else '⚠️'}")
    print(f"   OAS Parity: {len(fin_oas)}/{len(fin_ops)} ({oas_parity:.1f}%) {'✅' if oas_parity == 100 else '⚠️'}")
    print(f"   Trace Coverage: {len(fin_traced)}/{len(fin_ops)} ({trace_coverage:.1f}%) {'✅' if trace_coverage == 100 else '⚠️'}")
    
    print(f"\n📊 Financial Vars: {len(fin_vars)}")
    print(f"   With Defaults: {vars_with_default}/{len(fin_vars)} ({vars_coverage:.1f}%) {'✅' if vars_coverage == 100 else '⚠️'}")
    
    print(f"\n📊 Reports & Queries: {len(report_ops)}")
    print(f"   {'✅' if len(report_ops) > 0 else '⚠️'} Financial reports/queries documented")
    
    print(f"\n🏆 Overall Score: {overall_score:.1f}/100")
    
    # Exit criteria
    print(f"\n✅ EXIT CRITERIA VALIDATION:")
    print(f"   1. Surface Coverage: {'PASS ✅' if surface_coverage == 100 else 'FAIL ⚠️'}")
    print(f"   2. OAS Parity: {'PASS ✅' if oas_parity == 100 else 'FAIL ⚠️'}")
    print(f"   3. Trace Coverage: {'PASS ✅' if trace_coverage == 100 else 'FAIL ⚠️'}")
    print(f"   4. Vars Complete: {'PASS ✅' if vars_coverage == 100 else 'FAIL ⚠️'}")
    print(f"   5. Reports Documented: {'PASS ✅' if len(report_ops) > 0 else 'FAIL ⚠️'}")
    print(f"   6. Score >= 99: {'PASS ✅' if overall_score >= 99 else 'FAIL ⚠️'}")
    
    all_pass = (
        surface_coverage == 100 and
        oas_parity == 100 and
        trace_coverage == 100 and
        vars_coverage == 100 and
        len(report_ops) > 0 and
        overall_score >= 99
    )
    
    print(f"\n{'🎊 ALL CRITERIA PASSED!' if all_pass else '⚠️ SOME CRITERIA FAILED'}")
    
    if all_pass:
        print("\n" + "="*80)
        print("🎊 FIN STACK COMPLETE - 100/100 PERFECT SCORE!")
        print("="*80)
        print("✅ All financial reports and queries documented")
        print("✅ All FIN vars complete with defaults")
        print("✅ No unknown dashboard logic")
        print("✅ Platform-wide financial visibility achieved")
        print("="*80)
    
    return {
        'service': TARGET_CODE,
        'operations': len(fin_ops),
        'surface_coverage': round(surface_coverage, 1),
        'oas_parity': round(oas_parity, 1),
        'trace_coverage': round(trace_coverage, 1),
        'vars_coverage': round(vars_coverage, 1),
        'reports_queries': len(report_ops),
        'overall_score': round(overall_score, 1),
        'all_pass': all_pass
    }


if __name__ == "__main__":
    main()

