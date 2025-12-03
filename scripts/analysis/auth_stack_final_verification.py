#!/usr/bin/env python3
"""
Auth Stack Final Verification
=============================
🔐 AUTH/IDENTITY/PROFILE - Complete validation
"""

import pandas as pd
from pathlib import Path
from datetime import datetime

# Configuration
REPO_ROOT = Path(__file__).resolve().parents[2]

# SSoT files
MASTER_OPS = REPO_ROOT / "registry/master-ops/Master_OPERATIONS_UNIVERSE_normalized.csv"
MASTER_OAS = REPO_ROOT / "registry/master-ops/Master_OAS_OPERATIONS.csv"
MASTER_TRACE = REPO_ROOT / "registry/master-ops/Master_TRACEABILITY.csv"
MASTER_VARS = REPO_ROOT / "registry/master-ops/Master_RUNTIME_VARS_CATALOG.csv"


def main():
    """Final verification"""
    print("="*80)
    print("AUTH STACK FINAL VERIFICATION - Phase C Batch 3.1")
    print("="*80)
    print("🔐 AUTH/IDENTITY/PROFILE - Complete validation")
    print(f"Timestamp: {datetime.now().isoformat()}")
    print("="*80)
    
    # Load
    ops_df = pd.read_csv(MASTER_OPS, encoding='utf-8-sig', low_memory=False)
    oas_df = pd.read_csv(MASTER_OAS, encoding='utf-8-sig', low_memory=False)
    trace_df = pd.read_csv(MASTER_TRACE, encoding='utf-8-sig', low_memory=False)
    vars_df = pd.read_csv(MASTER_VARS, encoding='utf-8-sig', low_memory=False)
    
    # Find auth operations
    auth_keywords = [
        'auth', 'login', 'logout', 'signin', 'signout', 'signup',
        'register', 'registration', 'session', 'token', 'refresh',
        'password', 'reset', 'forgot', 'verify', 'otp', 'sms',
        'profile', 'settings', 'preferences', 'notification',
        'account', 'user/me', '/me', 'whoami'
    ]
    
    pattern = '|'.join(auth_keywords)
    
    auth_ops = ops_df[
        ops_df['path_or_route'].astype(str).str.contains(pattern, na=False, case=False, regex=True) |
        ops_df['op_uid'].astype(str).str.contains(pattern, na=False, case=False, regex=True)
    ]
    
    # OAS coverage
    ops_col = 'OperationId' if 'OperationId' in oas_df.columns else 'operation_id'
    path_col = 'path' if 'path' in oas_df.columns else 'Path'
    
    auth_oas = oas_df[
        (oas_df[path_col].astype(str).str.contains(pattern, na=False, case=False, regex=True) if path_col in oas_df.columns else False) |
        (oas_df[ops_col].astype(str).str.contains(pattern, na=False, case=False, regex=True) if ops_col in oas_df.columns else False)
    ]
    
    oas_parity = len(auth_oas) / len(auth_ops) * 100 if len(auth_ops) > 0 else 0
    
    # Trace coverage
    trace_col = 'OperationId' if 'OperationId' in trace_df.columns else 'op_uid'
    all_auth_ops = set(auth_ops['op_uid'].astype(str))
    all_traced = set(trace_df[trace_col].astype(str))
    auth_traced = all_auth_ops & all_traced
    trace_coverage = len(auth_traced) / len(auth_ops) * 100
    
    # Vars coverage
    auth_var_pattern = '|'.join(['AUTH', 'LOGIN', 'SESSION', 'TOKEN', 'PASSWORD', 'JWT', 'REFRESH', 'OTP', 'VERIFY', 'REGISTRATION'])
    
    key_col = 'key' if 'key' in vars_df.columns else 'var_key'
    auth_vars = vars_df[
        vars_df[key_col].astype(str).str.contains(auth_var_pattern, na=False, case=False, regex=True)
    ]
    vars_with_default = len(auth_vars[auth_vars['default_value'].notna() & (auth_vars['default_value'] != '')])
    vars_coverage = vars_with_default / len(auth_vars) * 100 if len(auth_vars) > 0 else 100
    
    # Overall score (trace and vars are critical for auth)
    overall_score = (trace_coverage * 0.5 + vars_coverage * 0.3 + min(oas_parity, 100) * 0.2)
    
    print(f"\n🏆 AUTH STACK VERIFICATION RESULTS")
    print("="*80)
    print(f"\n📊 Auth Operations: {len(auth_ops)}")
    print(f"   OAS Coverage: {len(auth_oas)}/{len(auth_ops)} ({oas_parity:.1f}%) {'✅' if oas_parity >= 100 else '⚠️'}")
    print(f"   Trace Coverage: {len(auth_traced)}/{len(auth_ops)} ({trace_coverage:.1f}%) {'✅' if trace_coverage == 100 else '⚠️'}")
    
    print(f"\n📊 Auth Vars: {len(auth_vars)}")
    print(f"   With Defaults: {vars_with_default}/{len(auth_vars)} ({vars_coverage:.1f}%) {'✅' if vars_coverage == 100 else '⚠️'}")
    
    print(f"\n🏆 Overall Score: {overall_score:.1f}/100")
    
    # Exit criteria
    print(f"\n✅ EXIT CRITERIA VALIDATION:")
    print(f"   1. OAS Coverage >= 95%: {'PASS ✅' if oas_parity >= 95 else 'FAIL ⚠️'}")
    print(f"   2. Trace Coverage 100%: {'PASS ✅' if trace_coverage == 100 else 'FAIL ⚠️'}")
    print(f"   3. Vars Complete: {'PASS ✅' if vars_coverage == 100 else 'FAIL ⚠️'}")
    print(f"   4. Score >= 95: {'PASS ✅' if overall_score >= 95 else 'FAIL ⚠️'}")
    
    all_pass = (
        oas_parity >= 95 and
        trace_coverage == 100 and
        vars_coverage == 100 and
        overall_score >= 95
    )
    
    print(f"\n{'🎊 ALL CRITERIA PASSED!' if all_pass else '⚠️ SOME CRITERIA FAILED'}")
    
    if all_pass:
        print("\n" + "="*80)
        print("🎊 AUTH STACK COMPLETE - PERFECT!")
        print("="*80)
        print("✅ All auth operations traced")
        print("✅ All auth vars complete")
        print("✅ Complete identity layer visibility")
        print("="*80)
    
    return {
        'auth_operations': len(auth_ops),
        'oas_coverage': round(oas_parity, 1),
        'trace_coverage': round(trace_coverage, 1),
        'vars_coverage': round(vars_coverage, 1),
        'overall_score': round(overall_score, 1),
        'all_pass': all_pass
    }


if __name__ == "__main__":
    main()

