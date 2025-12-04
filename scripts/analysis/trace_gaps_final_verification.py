#!/usr/bin/env python3
"""
Trace Gaps Final Verification
=============================
🔍 Complete trace coverage validation
"""

import pandas as pd
from pathlib import Path
from datetime import datetime

REPO_ROOT = Path(__file__).resolve().parents[2]
MASTER_OPS = REPO_ROOT / "registry/master-ops/Master_OPERATIONS_UNIVERSE_normalized.csv"
MASTER_TRACE = REPO_ROOT / "registry/master-ops/Master_TRACEABILITY.csv"


def main():
    print("="*80)
    print("TRACE GAPS FINAL VERIFICATION - Phase D Batch 4.3")
    print("="*80)
    print("🔍 Complete trace coverage validation")
    print(f"Timestamp: {datetime.now().isoformat()}")
    print("="*80)
    
    # Load
    ops_df = pd.read_csv(MASTER_OPS, encoding='utf-8-sig', low_memory=False)
    trace_df = pd.read_csv(MASTER_TRACE, encoding='utf-8-sig', low_memory=False)
    
    # User-facing operations
    user_facing_patterns = ['APP-', 'DASH-', 'WEBAPP', 'WEBSITE']
    user_facing = ops_df[
        ops_df['surface_id'].astype(str).str.startswith(tuple(user_facing_patterns), na=False)
    ]
    
    # Trace coverage
    trace_col = 'OperationId' if 'OperationId' in trace_df.columns else 'op_uid'
    all_traced = set(trace_df[trace_col].astype(str))
    user_facing_uids = set(user_facing['op_uid'].astype(str))
    traced_user_facing = user_facing_uids & all_traced
    
    coverage_pct = len(traced_user_facing) / len(user_facing) * 100
    
    print(f"\n🏆 TRACE GAPS VERIFICATION RESULTS")
    print("="*80)
    print(f"\n📊 User-Facing Operations: {len(user_facing)}")
    print(f"   APP-*:   {len(ops_df[ops_df['surface_id'].astype(str).str.startswith('APP-', na=False)])}")
    print(f"   DASH-*:  {len(ops_df[ops_df['surface_id'].astype(str).str.startswith('DASH-', na=False)])}")
    print(f"   WEBAPP:  {len(ops_df[ops_df['surface_id'] == 'WEBAPP'])}")
    print(f"   WEBSITE: {len(ops_df[ops_df['surface_id'] == 'WEBSITE'])}")
    
    print(f"\n📊 Trace Coverage:")
    print(f"   Traced: {len(traced_user_facing)}/{len(user_facing)} ({coverage_pct:.1f}%) {'✅' if coverage_pct == 100 else '⚠️'}")
    print(f"   Missing: {len(user_facing) - len(traced_user_facing)}")
    
    # Check key surfaces
    print(f"\n📊 Trace Coverage by Surface:")
    key_surfaces = ['APP-USER', 'APP-PARTNER', 'APP-CAPTAIN', 'APP-FIELD', 
                    'DASH-OPS', 'DASH-SUPPORT', 'DASH-BI', 'WEBAPP', 'WEBSITE']
    
    for surface in key_surfaces:
        surface_ops = ops_df[ops_df['surface_id'] == surface]
        surface_traced = set(surface_ops['op_uid'].astype(str)) & all_traced
        surf_pct = len(surface_traced) / len(surface_ops) * 100 if len(surface_ops) > 0 else 100
        status = '✅' if surf_pct == 100 else '⚠️'
        print(f"   {status} {surface}: {len(surface_traced)}/{len(surface_ops)} ({surf_pct:.0f}%)")
    
    # Overall score
    overall_score = coverage_pct
    
    print(f"\n🏆 Overall Score: {overall_score:.1f}/100")
    
    # Exit criteria
    print(f"\n✅ EXIT CRITERIA VALIDATION:")
    print(f"   1. All User-Facing Traced: {'PASS ✅' if coverage_pct == 100 else 'FAIL ⚠️'}")
    print(f"   2. Score >= 95: {'PASS ✅' if overall_score >= 95 else 'FAIL ⚠️'}")
    
    all_pass = coverage_pct == 100 and overall_score >= 95
    
    print(f"\n{'🎊 ALL CRITERIA PASSED!' if all_pass else '⚠️ SOME CRITERIA FAILED'}")
    
    if all_pass:
        print("\n" + "="*80)
        print("🎊 TRACE GAPS ZERO - 100% USER-FACING TRACED!")
        print("="*80)
        print("✅ All APP-* operations traced")
        print("✅ All DASH-* operations traced")
        print("✅ All WEBAPP operations traced")
        print("✅ All WEBSITE operations traced")
        print("✅ Complete user-facing traceability")
        print("="*80)
    
    return {
        'user_facing_ops': len(user_facing),
        'traced': len(traced_user_facing),
        'coverage': round(coverage_pct, 1),
        'overall_score': round(overall_score, 1),
        'all_pass': all_pass
    }


if __name__ == "__main__":
    main()

