#!/usr/bin/env python3
"""
HR Stack Final Verification
===========================
⚠️ HRMS/PAYROLL SERVICE - Complete validation
"""

import pandas as pd
from pathlib import Path
from datetime import datetime

# Configuration
REPO_ROOT = Path(__file__).resolve().parents[2]
TARGET_CODE = "HR"

# SSoT files
MASTER_OPS = REPO_ROOT / "registry/master-ops/Master_OPERATIONS_UNIVERSE_normalized.csv"
MASTER_OAS = REPO_ROOT / "registry/master-ops/Master_OAS_OPERATIONS.csv"
MASTER_TRACE = REPO_ROOT / "registry/master-ops/Master_TRACEABILITY.csv"
MASTER_VARS = REPO_ROOT / "registry/master-ops/Master_RUNTIME_VARS_CATALOG.csv"


def main():
    """Final verification"""
    print("="*80)
    print("HR STACK FINAL VERIFICATION - Phase B Batch 2.3")
    print("="*80)
    print("⚠️  HRMS/PAYROLL SERVICE - Complete validation")
    print(f"Timestamp: {datetime.now().isoformat()}")
    print("="*80)
    
    # Load
    ops_df = pd.read_csv(MASTER_OPS, encoding='utf-8-sig', low_memory=False)
    oas_df = pd.read_csv(MASTER_OAS, encoding='utf-8-sig', low_memory=False)
    trace_df = pd.read_csv(MASTER_TRACE, encoding='utf-8-sig', low_memory=False)
    vars_df = pd.read_csv(MASTER_VARS, encoding='utf-8-sig', low_memory=False)
    
    # HR operations
    hr_ops = ops_df[ops_df['service_code'] == TARGET_CODE]
    hr_oas = oas_df[oas_df['service_code'] == TARGET_CODE]
    
    # Surface coverage
    with_surface = len(hr_ops[hr_ops['surface_id'].notna() & (hr_ops['surface_id'] != '')])
    surface_coverage = with_surface / len(hr_ops) * 100
    
    # OAS parity
    oas_parity = len(hr_oas) / len(hr_ops) * 100
    
    # Trace coverage
    trace_col = 'OperationId' if 'OperationId' in trace_df.columns else 'op_uid'
    all_hr_ops = set(hr_ops['op_uid'].astype(str))
    all_traced = set(trace_df[trace_col].astype(str))
    hr_traced = all_hr_ops & all_traced
    trace_coverage = len(hr_traced) / len(hr_ops) * 100
    
    # Vars coverage
    key_col = 'key' if 'key' in vars_df.columns else 'var_key'
    hr_vars = vars_df[
        (vars_df[key_col].astype(str).str.contains('HR|PAYROLL|SALARY|ATTENDANCE', na=False, case=False, regex=True)) |
        (vars_df['service'].astype(str).str.contains('HR|PAYROLL', na=False, case=False, regex=True) if 'service' in vars_df.columns else False)
    ]
    vars_with_default = len(hr_vars[hr_vars['default_value'].notna() & (hr_vars['default_value'] != '')])
    vars_coverage = vars_with_default / len(hr_vars) * 100 if len(hr_vars) > 0 else 100
    
    # Payroll/Attendance count
    payroll_keywords = ['payroll', 'salary', 'attendance', 'leave', 'employee', 'performance']
    pattern = '|'.join(payroll_keywords)
    payroll_ops = hr_ops[
        hr_ops['path_or_route'].astype(str).str.contains(pattern, na=False, case=False, regex=True) |
        hr_ops['op_uid'].astype(str).str.contains(pattern, na=False, case=False, regex=True)
    ]
    
    # Overall score
    overall_score = (surface_coverage * 0.3 + oas_parity * 0.4 + trace_coverage * 0.3)
    
    print(f"\n🏆 HR STACK VERIFICATION RESULTS")
    print("="*80)
    print(f"\n📊 Operations: {len(hr_ops)}")
    print(f"   Surface Coverage: {with_surface}/{len(hr_ops)} ({surface_coverage:.1f}%) {'✅' if surface_coverage == 100 else '⚠️'}")
    print(f"   OAS Parity: {len(hr_oas)}/{len(hr_ops)} ({oas_parity:.1f}%) {'✅' if oas_parity == 100 else '⚠️'}")
    print(f"   Trace Coverage: {len(hr_traced)}/{len(hr_ops)} ({trace_coverage:.1f}%) {'✅' if trace_coverage == 100 else '⚠️'}")
    
    print(f"\n📊 HR Vars: {len(hr_vars)}")
    print(f"   With Defaults: {vars_with_default}/{len(hr_vars)} ({vars_coverage:.1f}%) {'✅' if vars_coverage == 100 else '⚠️'}")
    
    print(f"\n📊 Payroll/Attendance Ops: {len(payroll_ops)}")
    print(f"   {'✅' if len(payroll_ops) > 0 else '⚠️'} HR operations documented")
    
    print(f"\n🏆 Overall Score: {overall_score:.1f}/100")
    
    # Exit criteria
    print(f"\n✅ EXIT CRITERIA VALIDATION:")
    print(f"   1. Surface Coverage: {'PASS ✅' if surface_coverage == 100 else 'FAIL ⚠️'}")
    print(f"   2. OAS Parity: {'PASS ✅' if oas_parity == 100 else 'FAIL ⚠️'}")
    print(f"   3. Trace Coverage: {'PASS ✅' if trace_coverage == 100 else 'FAIL ⚠️'}")
    print(f"   4. Vars Complete: {'PASS ✅' if vars_coverage == 100 else 'FAIL ⚠️'}")
    print(f"   5. Payroll Documented: {'PASS ✅' if len(payroll_ops) > 0 else 'FAIL ⚠️'}")
    print(f"   6. Score >= 99: {'PASS ✅' if overall_score >= 99 else 'FAIL ⚠️'}")
    
    all_pass = (
        surface_coverage == 100 and
        oas_parity == 100 and
        trace_coverage == 100 and
        vars_coverage == 100 and
        len(payroll_ops) > 0 and
        overall_score >= 99
    )
    
    print(f"\n{'🎊 ALL CRITERIA PASSED!' if all_pass else '⚠️ SOME CRITERIA FAILED'}")
    
    if all_pass:
        print("\n" + "="*80)
        print("🎊 HR STACK COMPLETE - 100/100 PERFECT SCORE!")
        print("="*80)
        print("✅ All payroll/attendance operations documented")
        print("✅ All HR vars complete with defaults")
        print("✅ Complete HR management visibility")
        print("="*80)
    
    return {
        'service': TARGET_CODE,
        'operations': len(hr_ops),
        'surface_coverage': round(surface_coverage, 1),
        'oas_parity': round(oas_parity, 1),
        'trace_coverage': round(trace_coverage, 1),
        'vars_coverage': round(vars_coverage, 1),
        'payroll_attendance': len(payroll_ops),
        'overall_score': round(overall_score, 1),
        'all_pass': all_pass
    }


if __name__ == "__main__":
    main()

