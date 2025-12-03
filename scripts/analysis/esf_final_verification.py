#!/usr/bin/env python3
"""
ESF Final Verification
======================
Calculate final score after all tasks completion.
"""

import pandas as pd
from pathlib import Path
import json

# Configuration
REPO_ROOT = Path(__file__).resolve().parents[2]
MASTER_OPS = REPO_ROOT / "registry/master-ops/Master_OPERATIONS_UNIVERSE_normalized.csv"
MASTER_OAS = REPO_ROOT / "registry/master-ops/Master_OAS_OPERATIONS.csv"
MASTER_TRACE = REPO_ROOT / "registry/master-ops/Master_TRACEABILITY.csv"
OUTPUT_REPORT = REPO_ROOT / "🏆_ESF_EXECUTION_COMPLETE_20251203.md"
SERVICE_CODE = "ESF"


def calculate_scores():
    """Calculate all quality scores"""
    print("="*80)
    print("ESF FINAL VERIFICATION")
    print("="*80)
    
    # Load data
    print("\n📥 Loading data...")
    ops_df = pd.read_csv(MASTER_OPS, encoding='utf-8-sig', low_memory=False)
    oas_df = pd.read_csv(MASTER_OAS, encoding='utf-8-sig', low_memory=False)
    trace_df = pd.read_csv(MASTER_TRACE, encoding='utf-8-sig', low_memory=False)
    
    esf_ops = ops_df[ops_df['service_code'] == SERVICE_CODE].copy()
    
    service_col = 'service_code' if 'service_code' in oas_df.columns else 'service'
    esf_oas = oas_df[oas_df[service_col] == SERVICE_CODE].copy() if service_col in oas_df.columns else pd.DataFrame()
    
    trace_ops_col = 'OperationId' if 'OperationId' in trace_df.columns else 'op_uid'
    esf_traces = trace_df[trace_df[trace_ops_col].astype(str).str.startswith('ESF:')].copy()
    
    print(f"✅ ESF Operations: {len(esf_ops)}")
    print(f"✅ ESF OAS: {len(esf_oas)}")
    print(f"✅ ESF Traces: {len(esf_traces)}")
    
    # Calculate metrics
    print("\n📊 Calculating metrics...")
    
    # 1. Surface Coverage
    ops_with_surface = len(esf_ops[esf_ops['surface_id'].notna() & (esf_ops['surface_id'] != '')])
    surface_coverage = (ops_with_surface / len(esf_ops) * 100) if len(esf_ops) > 0 else 0
    
    # 2. OpenAPI Parity
    openapi_parity = (len(esf_oas) / len(esf_ops) * 100) if len(esf_ops) > 0 else 0
    
    # 3. Trace Coverage
    traced_ops = set(esf_traces[trace_ops_col].dropna().astype(str))
    all_ops = set(esf_ops['op_uid'].dropna().astype(str))
    trace_coverage = (len(traced_ops) / len(all_ops) * 100) if len(all_ops) > 0 else 0
    
    # 4. Overall Score
    overall_score = (surface_coverage * 0.3 + openapi_parity * 0.4 + trace_coverage * 0.3)
    
    # 5. Data Quality Checks
    with_esf_prefix = esf_ops['op_uid'].astype(str).str.startswith('ESF:').sum()
    prefix_quality = (with_esf_prefix / len(esf_ops) * 100) if len(esf_ops) > 0 else 0
    
    # Check for duplicates
    dup_ops = esf_ops['op_uid'].value_counts()
    duplicates = len(dup_ops[dup_ops > 1])
    
    results = {
        'service_code': SERVICE_CODE,
        'total_operations': len(esf_ops),
        'metrics': {
            'surface_coverage': round(surface_coverage, 1),
            'openapi_parity': round(openapi_parity, 1),
            'trace_coverage': round(trace_coverage, 1),
            'overall_score': round(overall_score, 1),
            'prefix_quality': round(prefix_quality, 1)
        },
        'data_quality': {
            'operations_with_esf_prefix': int(with_esf_prefix),
            'duplicates': duplicates,
            'ops_with_surface': ops_with_surface,
            'ops_in_oas': len(esf_oas),
            'ops_with_traces': len(traced_ops)
        }
    }
    
    # Print results
    print("\n" + "="*80)
    print("📊 FINAL SCORES")
    print("="*80)
    print(f"\n{'Metric':<25} {'Score':<10} {'Status'}")
    print("-"*80)
    print(f"{'Surface Coverage':<25} {surface_coverage:>6.1f}%   {'✅ Perfect' if surface_coverage >= 100 else '⚠️ Needs work'}")
    print(f"{'OpenAPI Parity':<25} {openapi_parity:>6.1f}%   {'✅ Perfect' if openapi_parity >= 100 else '⚠️ Needs work'}")
    print(f"{'Trace Coverage':<25} {trace_coverage:>6.1f}%   {'✅ Perfect' if trace_coverage >= 100 else '⚠️ Needs work'}")
    print(f"{'Prefix Quality':<25} {prefix_quality:>6.1f}%   {'✅ Perfect' if prefix_quality >= 100 else '⚠️ Needs work'}")
    print("-"*80)
    print(f"{'OVERALL SCORE':<25} {overall_score:>6.1f}/100 {'🏆 EXCELLENT!' if overall_score >= 95 else '✅ Good' if overall_score >= 90 else '⚠️ Needs improvement'}")
    print("="*80)
    
    print("\n📊 Data Quality:")
    print(f"  Operations: {len(esf_ops)}")
    print(f"  With ESF: prefix: {with_esf_prefix}/{len(esf_ops)} ({prefix_quality:.1f}%)")
    print(f"  With surface_id: {ops_with_surface}/{len(esf_ops)} ({surface_coverage:.1f}%)")
    print(f"  In OpenAPI: {len(esf_oas)}/{len(esf_ops)} ({openapi_parity:.1f}%)")
    print(f"  With traces: {len(traced_ops)}/{len(all_ops)} ({trace_coverage:.1f}%)")
    print(f"  Duplicates: {duplicates}")
    
    if overall_score >= 95:
        print("\n🏆 EXCELLENT - ESF service achieved world-class quality!")
    elif overall_score >= 90:
        print("\n✅ GOOD - ESF service has high quality!")
    else:
        print("\n⚠️  WARNING - Some improvements still needed")
    
    return results


def main():
    """Main execution"""
    results = calculate_scores()
    
    # Save results
    output_file = REPO_ROOT / "reports/esf_final_verification.json"
    output_file.parent.mkdir(parents=True, exist_ok=True)
    with open(output_file, 'w', encoding='utf-8') as f:
        json.dump(results, f, indent=2, ensure_ascii=False)
    
    print(f"\n✅ Results saved: {output_file.relative_to(REPO_ROOT)}")
    print("="*80)
    
    return results


if __name__ == "__main__":
    main()

