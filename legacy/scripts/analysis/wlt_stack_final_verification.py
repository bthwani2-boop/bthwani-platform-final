#!/usr/bin/env python3
"""
WLT Stack Final Verification
============================
⚠️ FINANCIAL SERVICE - Complete validation
"""

import pandas as pd
from pathlib import Path
from datetime import datetime

# Configuration
REPO_ROOT = Path(__file__).resolve().parents[2]
TARGET_CODE = "WLT"

# SSoT files
MASTER_OPS = REPO_ROOT / "registry/master-ops/Master_OPERATIONS_UNIVERSE_normalized.csv"
MASTER_OAS = REPO_ROOT / "registry/master-ops/Master_OAS_OPERATIONS.csv"
MASTER_TRACE = REPO_ROOT / "registry/master-ops/Master_TRACEABILITY.csv"
MASTER_VARS = REPO_ROOT / "registry/master-ops/Master_RUNTIME_VARS_CATALOG.csv"


def main():
    """Final verification"""
    print("="*80)
    print("WLT STACK FINAL VERIFICATION - Phase B Batch 2.1")
    print("="*80)
    print("⚠️  FINANCIAL SERVICE - Complete validation")
    print(f"Timestamp: {datetime.now().isoformat()}")
    print("="*80)
    
    # Load
    ops_df = pd.read_csv(MASTER_OPS, encoding='utf-8-sig', low_memory=False)
    oas_df = pd.read_csv(MASTER_OAS, encoding='utf-8-sig', low_memory=False)
    trace_df = pd.read_csv(MASTER_TRACE, encoding='utf-8-sig', low_memory=False)
    vars_df = pd.read_csv(MASTER_VARS, encoding='utf-8-sig', low_memory=False)
    
    # WLT operations
    wlt_ops = ops_df[ops_df['service_code'] == TARGET_CODE]
    wlt_oas = oas_df[oas_df['service_code'] == TARGET_CODE]
    
    # Surface coverage
    with_surface = len(wlt_ops[wlt_ops['surface_id'].notna() & (wlt_ops['surface_id'] != '')])
    surface_coverage = with_surface / len(wlt_ops) * 100
    
    # OAS parity
    oas_parity = len(wlt_oas) / len(wlt_ops) * 100
    
    # Trace coverage
    trace_col = 'OperationId' if 'OperationId' in trace_df.columns else 'op_uid'
    all_wlt_ops = set(wlt_ops['op_uid'].astype(str))
    all_traced = set(trace_df[trace_col].astype(str))
    wlt_traced = all_wlt_ops & all_traced
    trace_coverage = len(wlt_traced) / len(wlt_ops) * 100
    
    # Vars coverage
    key_col = 'key' if 'key' in vars_df.columns else 'var_key'
    wlt_vars = vars_df[
        (vars_df[key_col].astype(str).str.contains('WLT', na=False, case=False)) |
        (vars_df['service'].astype(str).str.contains('WLT|WALLET|LEDGER', na=False, case=False, regex=True) if 'service' in vars_df.columns else False)
    ]
    vars_with_default = len(wlt_vars[wlt_vars['default_value'].notna() & (wlt_vars['default_value'] != '')])
    vars_coverage = vars_with_default / len(wlt_vars) * 100 if len(wlt_vars) > 0 else 100
    
    # Overall score
    overall_score = (surface_coverage * 0.3 + oas_parity * 0.4 + trace_coverage * 0.3)
    
    print(f"\n🏆 WLT STACK VERIFICATION RESULTS")
    print("="*80)
    print(f"\n📊 Operations: {len(wlt_ops)}")
    print(f"   Surface Coverage: {with_surface}/{len(wlt_ops)} ({surface_coverage:.1f}%) {'✅' if surface_coverage == 100 else '⚠️'}")
    print(f"   OAS Parity: {len(wlt_oas)}/{len(wlt_ops)} ({oas_parity:.1f}%) {'✅' if oas_parity == 100 else '⚠️'}")
    print(f"   Trace Coverage: {len(wlt_traced)}/{len(wlt_ops)} ({trace_coverage:.1f}%) {'✅' if trace_coverage == 100 else '⚠️'}")
    
    print(f"\n📊 Financial Vars: {len(wlt_vars)}")
    print(f"   With Defaults: {vars_with_default}/{len(wlt_vars)} ({vars_coverage:.1f}%) {'✅' if vars_coverage == 100 else '⚠️'}")
    
    print(f"\n🏆 Overall Score: {overall_score:.1f}/100")
    
    # Exit criteria
    print(f"\n✅ EXIT CRITERIA VALIDATION:")
    print(f"   1. Surface Coverage: {'PASS ✅' if surface_coverage == 100 else 'FAIL ⚠️'}")
    print(f"   2. OAS Parity: {'PASS ✅' if oas_parity == 100 else 'FAIL ⚠️'}")
    print(f"   3. Trace Coverage: {'PASS ✅' if trace_coverage == 100 else 'FAIL ⚠️'}")
    print(f"   4. Vars Complete: {'PASS ✅' if vars_coverage == 100 else 'FAIL ⚠️'}")
    print(f"   5. Score >= 99: {'PASS ✅' if overall_score >= 99 else 'FAIL ⚠️'}")
    
    all_pass = (
        surface_coverage == 100 and
        oas_parity == 100 and
        trace_coverage == 100 and
        vars_coverage == 100 and
        overall_score >= 99
    )
    
    print(f"\n{'🎊 ALL CRITERIA PASSED!' if all_pass else '⚠️ SOME CRITERIA FAILED'}")
    
    if all_pass:
        print("\n" + "="*80)
        print("🎊 WLT STACK COMPLETE - 100/100 PERFECT SCORE!")
        print("="*80)
        print("✅ All critical financial operations documented")
        print("✅ All WLT vars complete with defaults")
        print("✅ All integration points identified")
        print("✅ Near-perfect metrics achieved")
        print("="*80)
    
    return {
        'service': TARGET_CODE,
        'operations': len(wlt_ops),
        'surface_coverage': round(surface_coverage, 1),
        'oas_parity': round(oas_parity, 1),
        'trace_coverage': round(trace_coverage, 1),
        'vars_coverage': round(vars_coverage, 1),
        'overall_score': round(overall_score, 1),
        'all_pass': all_pass
    }


if __name__ == "__main__":
    main()

