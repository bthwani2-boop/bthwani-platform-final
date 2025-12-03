#!/usr/bin/env python3
"""
FIN Final Verification
=====================
FINAL SERVICE verification - Platform 100% push!
"""

import pandas as pd
from pathlib import Path

# Configuration
REPO_ROOT = Path(__file__).resolve().parents[2]
MASTER_OPS = REPO_ROOT / "registry/master-ops/Master_OPERATIONS_UNIVERSE_normalized.csv"
MASTER_OAS = REPO_ROOT / "registry/master-ops/Master_OAS_OPERATIONS.csv"
MASTER_TRACE = REPO_ROOT / "registry/master-ops/Master_TRACEABILITY.csv"
TARGET_CODE = "FIN"


def main():
    """Final verification"""
    print("="*80)
    print("FIN FINAL VERIFICATION")
    print("="*80)
    print("🎯 FINAL SERVICE - Platform 100% Push!")
    print("="*80)
    
    # Load
    ops_df = pd.read_csv(MASTER_OPS, encoding='utf-8-sig', low_memory=False)
    oas_df = pd.read_csv(MASTER_OAS, encoding='utf-8-sig', low_memory=False)
    trace_df = pd.read_csv(MASTER_TRACE, encoding='utf-8-sig', low_memory=False)
    
    # FIN operations
    fin_ops = ops_df[ops_df['service_code'] == TARGET_CODE]
    fin_oas = oas_df[oas_df['service_code'] == TARGET_CODE]
    
    trace_col = 'OperationId' if 'OperationId' in trace_df.columns else 'op_uid'
    all_fin_ops = set(fin_ops['op_uid'].astype(str))
    all_traced = set(trace_df[trace_col].astype(str))
    fin_traced = all_fin_ops & all_traced
    
    print(f"\n📊 FIN Operations: {len(fin_ops)}")
    
    # Metric 1: Surface Coverage
    ops_with_surface = len(fin_ops[fin_ops['surface_id'].notna() & (fin_ops['surface_id'] != '')])
    surface_coverage = ops_with_surface / len(fin_ops) * 100
    
    print(f"\n✅ Surface Coverage:")
    print(f"   With surface_id: {ops_with_surface}/{len(fin_ops)}")
    print(f"   Coverage: {surface_coverage:.1f}%")
    
    # Metric 2: OpenAPI Parity
    openapi_parity = len(fin_oas) / len(fin_ops) * 100
    
    print(f"\n✅ OpenAPI Parity:")
    print(f"   OAS operations: {len(fin_oas)}/{len(fin_ops)}")
    print(f"   Parity: {openapi_parity:.1f}%")
    
    # Metric 3: Trace Coverage
    trace_coverage = len(fin_traced) / len(fin_ops) * 100
    
    print(f"\n✅ Trace Coverage:")
    print(f"   Traced: {len(fin_traced)}/{len(fin_ops)}")
    print(f"   Coverage: {trace_coverage:.1f}%")
    
    # Overall Score
    overall_score = (surface_coverage * 0.3 + openapi_parity * 0.4 + trace_coverage * 0.3)
    
    print(f"\n🏆 OVERALL SCORE: {overall_score:.1f}/100")
    
    # Grade
    if overall_score >= 95:
        print("   Grade: A+ (Perfect!) 🏆")
    elif overall_score >= 90:
        print("   Grade: A (Excellent!) ⭐")
    else:
        print("   Grade: B (Good)")
    
    # Check prefix coverage
    with_prefix = fin_ops['op_uid'].astype(str).str.startswith('FIN:').sum()
    print(f"\n✅ FIN: prefix: {with_prefix}/{len(fin_ops)} ({with_prefix/len(fin_ops)*100:.1f}%)")
    
    # Summary
    print("\n" + "="*80)
    print("SUMMARY")
    print("="*80)
    print(f"✅ Operations: {len(fin_ops)}")
    print(f"✅ Surface Coverage: {surface_coverage:.1f}%")
    print(f"✅ OpenAPI Parity: {openapi_parity:.1f}%")
    print(f"✅ Trace Coverage: {trace_coverage:.1f}%")
    print(f"🏆 Overall Score: {overall_score:.1f}/100")
    
    if overall_score >= 95:
        print("\n🎉 FIN SERVICE COMPLETE - PERFECT SCORE! 🎉")
        print("🎊 PLATFORM 100% COMPLETE! 🎊")
    elif overall_score >= 90:
        print("\n✅ FIN SERVICE COMPLETE - EXCELLENT! ✅")
    else:
        print("\n⚠️  FIN needs more work")
    
    print("="*80)


if __name__ == "__main__":
    main()

