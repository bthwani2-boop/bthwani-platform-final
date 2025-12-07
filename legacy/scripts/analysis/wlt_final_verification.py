#!/usr/bin/env python3
"""
WLT Final Verification
=====================
Verify 100% completion after all tasks.
"""

import pandas as pd
from pathlib import Path

# Configuration
REPO_ROOT = Path(__file__).resolve().parents[2]
MASTER_OPS = REPO_ROOT / "registry/master-ops/Master_OPERATIONS_UNIVERSE_normalized.csv"
MASTER_OAS = REPO_ROOT / "registry/master-ops/Master_OAS_OPERATIONS.csv"
MASTER_TRACE = REPO_ROOT / "registry/master-ops/Master_TRACEABILITY.csv"
SERVICE_CODE = "WLT"


def main():
    """Final verification"""
    print("="*80)
    print("WLT FINAL VERIFICATION")
    print("="*80)
    
    # Load
    ops_df = pd.read_csv(MASTER_OPS, encoding='utf-8-sig', low_memory=False)
    oas_df = pd.read_csv(MASTER_OAS, encoding='utf-8-sig', low_memory=False)
    trace_df = pd.read_csv(MASTER_TRACE, encoding='utf-8-sig', low_memory=False)
    
    # WLT operations
    wlt_ops = ops_df[ops_df['service_code'] == SERVICE_CODE]
    print(f"\n📊 WLT Operations: {len(wlt_ops)}")
    
    # Metric 1: Surface Coverage
    ops_with_surface = len(wlt_ops[wlt_ops['surface_id'].notna() & (wlt_ops['surface_id'] != '')])
    surface_coverage = ops_with_surface / len(wlt_ops) * 100 if len(wlt_ops) > 0 else 0
    print(f"\n✅ Surface Coverage:")
    print(f"   Operations with surface_id: {ops_with_surface}/{len(wlt_ops)}")
    print(f"   Coverage: {surface_coverage:.1f}%")
    
    # Metric 2: OpenAPI Parity
    service_col = 'service_code' if 'service_code' in oas_df.columns else 'service'
    wlt_oas = oas_df[oas_df[service_col] == SERVICE_CODE] if service_col in oas_df.columns else pd.DataFrame()
    openapi_parity = len(wlt_oas) / len(wlt_ops) * 100 if len(wlt_ops) > 0 else 0
    print(f"\n✅ OpenAPI Parity:")
    print(f"   OAS operations: {len(wlt_oas)}/{len(wlt_ops)}")
    print(f"   Parity: {openapi_parity:.1f}%")
    
    # Metric 3: Trace Coverage
    trace_ops_col = 'OperationId' if 'OperationId' in trace_df.columns else 'op_uid'
    wlt_traces = trace_df[trace_df[trace_ops_col].astype(str).str.startswith('WLT:')]
    trace_coverage = len(wlt_traces) / len(wlt_ops) * 100 if len(wlt_ops) > 0 else 0
    print(f"\n✅ Trace Coverage:")
    print(f"   Traced operations: {len(wlt_traces)}/{len(wlt_ops)}")
    print(f"   Coverage: {trace_coverage:.1f}%")
    
    # Overall Score
    overall_score = (surface_coverage * 0.3 + openapi_parity * 0.4 + trace_coverage * 0.3)
    print(f"\n🏆 OVERALL SCORE: {overall_score:.1f}/100")
    
    # Grade
    if overall_score >= 95:
        print("   Grade: A+ (Perfect!) 🏆")
    elif overall_score >= 90:
        print("   Grade: A (Excellent!) ⭐")
    elif overall_score >= 80:
        print("   Grade: B (Good)")
    else:
        print("   Grade: C (Needs Work)")
    
    # By Surface
    print(f"\n📊 By Surface:")
    surface_counts = wlt_ops['surface_id'].value_counts()
    for surface, count in surface_counts.items():
        print(f"   {surface}: {count}")
    
    # Summary
    print("\n" + "="*80)
    print("SUMMARY")
    print("="*80)
    print(f"✅ Operations: {len(wlt_ops)} (LARGEST service!)")
    print(f"✅ Surface Coverage: {surface_coverage:.1f}%")
    print(f"✅ OpenAPI Parity: {openapi_parity:.1f}%")
    print(f"✅ Trace Coverage: {trace_coverage:.1f}%")
    print(f"🏆 Overall Score: {overall_score:.1f}/100")
    
    if overall_score >= 95:
        print("\n🎉 WLT SERVICE COMPLETE - PERFECT SCORE! 🎉")
    elif overall_score >= 90:
        print("\n✅ WLT SERVICE COMPLETE - EXCELLENT! ✅")
    else:
        print("\n⚠️  WLT needs more work")
    
    print("="*80)


if __name__ == "__main__":
    main()

