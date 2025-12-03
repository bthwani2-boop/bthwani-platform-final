#!/usr/bin/env python3
"""
DSH Final Verification V2
=========================
Correct verification by checking if DSH op_uids exist in traces (regardless of format)
"""

import pandas as pd
from pathlib import Path

# Configuration
REPO_ROOT = Path(__file__).resolve().parents[2]
MASTER_OPS = REPO_ROOT / "registry/master-ops/Master_OPERATIONS_UNIVERSE_normalized.csv"
MASTER_OAS = REPO_ROOT / "registry/master-ops/Master_OAS_OPERATIONS.csv"
MASTER_TRACE = REPO_ROOT / "registry/master-ops/Master_TRACEABILITY.csv"
TARGET_CODE = "DSH"


def main():
    """Final verification"""
    print("="*80)
    print("DSH FINAL VERIFICATION V2 - Correct Method")
    print("="*80)
    
    # Load
    ops_df = pd.read_csv(MASTER_OPS, encoding='utf-8-sig', low_memory=False)
    oas_df = pd.read_csv(MASTER_OAS, encoding='utf-8-sig', low_memory=False)
    trace_df = pd.read_csv(MASTER_TRACE, encoding='utf-8-sig', low_memory=False)
    
    # DSH operations
    dsh_ops = ops_df[ops_df['service_code'] == TARGET_CODE]
    dsh_oas = oas_df[oas_df['service_code'] == TARGET_CODE]
    
    print(f"\n📊 DSH Operations: {len(dsh_ops)}")
    print(f"📊 DSH OAS Operations: {len(dsh_oas)}")
    
    # Get all DSH op_uids
    all_dsh_op_uids = set(dsh_ops['op_uid'].astype(str))
    
    # Check traces - use OperationId column
    trace_col = 'OperationId' if 'OperationId' in trace_df.columns else 'op_uid'
    
    # Get all traced op_uids (any that exist in trace table)
    all_traced_ops = set(trace_df[trace_col].astype(str))
    
    # Find DSH ops that are traced
    dsh_traced_ops = all_dsh_op_uids & all_traced_ops
    dsh_untraced_ops = all_dsh_op_uids - all_traced_ops
    
    print(f"📊 DSH Traces (correct count): {len(dsh_traced_ops)}")
    
    # Metric 1: Surface Coverage
    ops_with_surface = len(dsh_ops[dsh_ops['surface_id'].notna() & (dsh_ops['surface_id'] != '')])
    surface_coverage = ops_with_surface / len(dsh_ops) * 100
    
    print(f"\n✅ Surface Coverage:")
    print(f"   Operations with surface_id: {ops_with_surface}/{len(dsh_ops)}")
    print(f"   Coverage: {surface_coverage:.1f}%")
    
    # Metric 2: OpenAPI Parity
    openapi_parity = len(dsh_oas) / len(dsh_ops) * 100
    
    print(f"\n✅ OpenAPI Parity:")
    print(f"   OAS operations: {len(dsh_oas)}/{len(dsh_ops)}")
    print(f"   Parity: {openapi_parity:.1f}%")
    
    # Metric 3: Trace Coverage (CORRECTED)
    trace_coverage = len(dsh_traced_ops) / len(dsh_ops) * 100
    
    print(f"\n✅ Trace Coverage (CORRECTED):")
    print(f"   Traced operations: {len(dsh_traced_ops)}/{len(dsh_ops)}")
    print(f"   Coverage: {trace_coverage:.1f}%")
    
    if len(dsh_untraced_ops) > 0:
        print(f"\n⚠️  Untraced operations: {len(dsh_untraced_ops)}")
        print(f"   Sample untraced:")
        for op in list(dsh_untraced_ops)[:5]:
            print(f"      {op}")
    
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
    
    # Summary
    print("\n" + "="*80)
    print("SUMMARY")
    print("="*80)
    print(f"✅ Operations: {len(dsh_ops)}")
    print(f"✅ Surface Coverage: {surface_coverage:.1f}%")
    print(f"✅ OpenAPI Parity: {openapi_parity:.1f}%")
    print(f"✅ Trace Coverage: {trace_coverage:.1f}%")
    print(f"🏆 Overall Score: {overall_score:.1f}/100")
    
    if overall_score >= 95:
        print("\n🎉 DSH SERVICE COMPLETE - PERFECT SCORE! 🎉")
    elif overall_score >= 90:
        print("\n✅ DSH SERVICE COMPLETE - EXCELLENT! ✅")
    else:
        print("\n⚠️  DSH needs more work to reach 95+")
    
    print("="*80)


if __name__ == "__main__":
    main()

