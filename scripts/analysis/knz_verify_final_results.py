#!/usr/bin/env python3
"""
KNZ Final Results Verification
===============================
Verify all KNZ improvements and calculate accurate final score
"""

import pandas as pd
from pathlib import Path

# Configuration
REPO_ROOT = Path(__file__).resolve().parents[2]
MASTER_OPS = REPO_ROOT / "registry/master-ops/Master_OPERATIONS_UNIVERSE_normalized.csv"
MASTER_OAS = REPO_ROOT / "registry/master-ops/Master_OAS_OPERATIONS.csv"
MASTER_TRACE = REPO_ROOT / "registry/master-ops/Master_TRACEABILITY.csv"
SERVICE_CODE = "KNZ"


def main():
    """Main verification"""
    print("=" * 80)
    print("KNZ FINAL RESULTS VERIFICATION")
    print("=" * 80)
    
    # Load data
    print("\n📥 Loading data...")
    ops_df = pd.read_csv(MASTER_OPS, encoding='utf-8-sig', low_memory=False)
    oas_df = pd.read_csv(MASTER_OAS, encoding='utf-8-sig', low_memory=False)
    trace_df = pd.read_csv(MASTER_TRACE, encoding='utf-8-sig', low_memory=False)
    
    # KNZ Operations
    knz_ops = ops_df[ops_df['service_code'] == SERVICE_CODE].copy()
    print(f"✅ KNZ Operations: {len(knz_ops)}")
    
    # KNZ OAS Operations
    service_col = 'service_code' if 'service_code' in oas_df.columns else 'service'
    knz_oas = oas_df[oas_df[service_col] == SERVICE_CODE].copy() if service_col in oas_df.columns else pd.DataFrame()
    print(f"✅ KNZ OAS Operations: {len(knz_oas)}")
    
    # KNZ Traces
    trace_ops_col = 'OperationId' if 'OperationId' in trace_df.columns else 'op_uid'
    knz_traces = trace_df[
        trace_df[trace_ops_col].astype(str).str.upper().str.startswith(f"{SERVICE_CODE}:")
    ] if trace_ops_col in trace_df.columns else pd.DataFrame()
    print(f"✅ KNZ Traces: {len(knz_traces)}")
    
    # Unique traced operations
    unique_traced_ops = knz_traces[trace_ops_col].nunique() if len(knz_traces) > 0 else 0
    print(f"✅ Unique Traced Operations: {unique_traced_ops}")
    
    # Calculate metrics
    print("\n" + "=" * 80)
    print("📊 FINAL METRICS")
    print("=" * 80)
    
    # Surface coverage
    missing_surfaces = knz_ops[
        knz_ops['surface_id'].isna() | 
        (knz_ops['surface_id'] == '') | 
        (knz_ops['surface_id'] == 'UNKNOWN')
    ].shape[0]
    surface_coverage = ((len(knz_ops) - missing_surfaces) / len(knz_ops)) * 100 if len(knz_ops) > 0 else 0
    
    # OpenAPI parity
    openapi_parity = (len(knz_oas) / len(knz_ops)) * 100 if len(knz_ops) > 0 else 0
    
    # Trace coverage
    trace_coverage = (unique_traced_ops / len(knz_ops)) * 100 if len(knz_ops) > 0 else 0
    
    print(f"\n✅ Surface Coverage:   {surface_coverage:.1f}%")
    print(f"✅ OpenAPI Parity:     {openapi_parity:.1f}%")
    print(f"✅ Trace Coverage:     {trace_coverage:.1f}%")
    
    # Overall score (weighted)
    overall_score = (
        surface_coverage * 0.30 +
        openapi_parity * 0.40 +
        trace_coverage * 0.30
    )
    
    print(f"\n🎯 OVERALL SCORE:      {overall_score:.1f}/100")
    
    # Detailed breakdown
    print("\n" + "=" * 80)
    print("📋 DETAILED BREAKDOWN")
    print("=" * 80)
    print(f"\nOperations:")
    print(f"  Universe:              {len(knz_ops)}")
    print(f"  With Surface:          {len(knz_ops) - missing_surfaces}")
    print(f"  Missing Surface:       {missing_surfaces}")
    
    print(f"\nOpenAPI:")
    print(f"  Documented:            {len(knz_oas)}")
    print(f"  Undocumented:          {len(knz_ops) - len(knz_oas)}")
    print(f"  Parity:                {openapi_parity:.1f}%")
    
    print(f"\nTraceability:")
    print(f"  Total Traces:          {len(knz_traces)}")
    print(f"  Unique Operations:     {unique_traced_ops}")
    print(f"  Untraced Operations:   {len(knz_ops) - unique_traced_ops}")
    print(f"  Coverage:              {trace_coverage:.1f}%")
    
    # Comparison with targets
    print("\n" + "=" * 80)
    print("🎯 TARGET COMPARISON")
    print("=" * 80)
    print(f"\n{'Metric':<25} {'Target':<15} {'Actual':<15} {'Status':<10}")
    print(f"{'-'*65}")
    print(f"{'Surface Coverage':<25} {'100%':<15} {f'{surface_coverage:.1f}%':<15} {'✅' if surface_coverage >= 100 else '⚠️'}")
    print(f"{'OpenAPI Parity':<25} {'95%':<15} {f'{openapi_parity:.1f}%':<15} {'✅' if openapi_parity >= 95 else '⚠️'}")
    print(f"{'Trace Coverage':<25} {'95%':<15} {f'{trace_coverage:.1f}%':<15} {'✅' if trace_coverage >= 95 else '⚠️'}")
    print(f"{'Overall Score':<25} {'95':<15} {f'{overall_score:.1f}':<15} {'✅' if overall_score >= 95 else '⚠️'}")
    
    print("\n" + "=" * 80)
    
    return {
        "operations": len(knz_ops),
        "oas_operations": len(knz_oas),
        "traces": len(knz_traces),
        "unique_traced_ops": unique_traced_ops,
        "surface_coverage": round(surface_coverage, 1),
        "openapi_parity": round(openapi_parity, 1),
        "trace_coverage": round(trace_coverage, 1),
        "overall_score": round(overall_score, 1)
    }


if __name__ == "__main__":
    result = main()

