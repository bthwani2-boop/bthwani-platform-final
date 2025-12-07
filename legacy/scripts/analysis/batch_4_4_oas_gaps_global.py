#!/usr/bin/env python3
"""
Batch 4.4 - OAS_GAPS_GLOBAL Analysis
====================================
🔍 Goal: Unify final contracts

Scope:
- Some operations without oas_key

Exit Criteria:
- Every actual endpoint used in code:
  1. Has oas_key + documented in Master_OpenAPI
  2. OR tagged as NON_HTTP_INTERNAL / jobs / schedulers in Universe
"""

import pandas as pd
import json
from pathlib import Path
from datetime import datetime

REPO_ROOT = Path(__file__).resolve().parents[2]
OUTPUT_JSON = REPO_ROOT / "reports/batch_4_4_oas_gaps_analysis.json"

# SSoT files
MASTER_OPS = REPO_ROOT / "registry/master-ops/Master_OPERATIONS_UNIVERSE_normalized.csv"
MASTER_OAS = REPO_ROOT / "registry/master-ops/Master_OAS_OPERATIONS.csv"


def print_section(title):
    print("\n" + "="*80)
    print(title)
    print("="*80)


def analyze_oas_coverage():
    """Analyze OpenAPI coverage for all operations"""
    print_section("BATCH 4.4 - OAS_GAPS_GLOBAL ANALYSIS")
    
    # Load data
    ops_df = pd.read_csv(MASTER_OPS, encoding='utf-8-sig', low_memory=False)
    oas_df = pd.read_csv(MASTER_OAS, encoding='utf-8-sig', low_memory=False)
    
    print(f"\n📊 Data Loaded:")
    print(f"   Operations: {len(ops_df)}")
    print(f"   OAS Operations: {len(oas_df)}")
    
    # Identify HTTP operations (should have OAS)
    path_col = 'path_or_route' if 'path_or_route' in ops_df.columns else 'path'
    http_ops = ops_df[
        (ops_df['http_method'].notna()) & 
        (ops_df['http_method'] != '') &
        (ops_df[path_col].notna()) &
        (ops_df[path_col] != '')
    ].copy()
    
    print(f"\n🌐 HTTP Operations: {len(http_ops)}")
    
    # Identify non-HTTP operations
    non_http_ops = ops_df[
        (ops_df['http_method'].isna()) | 
        (ops_df['http_method'] == '') |
        (ops_df[path_col].isna()) |
        (ops_df[path_col] == '')
    ].copy()
    
    print(f"⚙️  Non-HTTP Operations: {len(non_http_ops)}")
    
    # Check OAS coverage for HTTP operations
    print_section("OAS COVERAGE ANALYSIS")
    
    # Get OAS operation IDs
    oas_col = 'operation_id' if 'operation_id' in oas_df.columns else 'OperationId'
    oas_ops = set(oas_df[oas_col].dropna().unique())
    
    # Check each HTTP operation
    with_oas = []
    without_oas = []
    
    for idx, row in http_ops.iterrows():
        op_uid = row.get('op_uid', row.get('OperationId', ''))
        oas_key = row.get('oas_key', '')
        service_code = row.get('service_code', '')
        method = row.get('http_method', '')
        path = row.get(path_col, '')
        
        if pd.isna(op_uid) or op_uid == '':
            continue
        
        has_oas = (not pd.isna(oas_key) and oas_key != '') or (op_uid in oas_ops)
        
        if has_oas:
            with_oas.append({
                'op_uid': op_uid,
                'oas_key': oas_key if not pd.isna(oas_key) else op_uid,
                'service_code': service_code,
                'method': method,
                'path': path,
                'status': 'HAS_OAS'
            })
        else:
            without_oas.append({
                'op_uid': op_uid,
                'service_code': service_code,
                'method': method,
                'path': path,
                'status': 'MISSING_OAS'
            })
    
    # Summary
    print(f"\n📊 OAS Coverage Summary:")
    print(f"   ✅ With OAS: {len(with_oas)}")
    print(f"   ❌ Missing OAS: {len(without_oas)}")
    
    total_http = len(with_oas) + len(without_oas)
    coverage = (len(with_oas) / total_http * 100) if total_http > 0 else 0
    print(f"\n🎯 Coverage: {coverage:.1f}%")
    
    # Show gaps by service
    if without_oas:
        print(f"\n❌ Missing OAS by Service:")
        gaps_df = pd.DataFrame(without_oas)
        by_service = gaps_df.groupby('service_code').size().sort_values(ascending=False)
        for service, count in by_service.items():
            print(f"   {service}: {count}")
        
        # Show top 10 gaps
        print(f"\n❌ Top 10 Missing OAS:")
        for i, gap in enumerate(without_oas[:10], 1):
            print(f"   {i}. {gap['op_uid']}")
            print(f"      Service: {gap['service_code']}")
            print(f"      {gap['method']} {gap['path']}")
    
    # Non-HTTP breakdown
    print_section("NON-HTTP OPERATIONS")
    
    non_http_by_service = non_http_ops.groupby('service_code').size().sort_values(ascending=False)
    print(f"\n⚙️  Non-HTTP by Service:")
    for service, count in non_http_by_service.head(10).items():
        print(f"   {service}: {count}")
    
    # Results
    results = {
        'timestamp': datetime.now().isoformat(),
        'total_operations': len(ops_df),
        'http_operations': len(http_ops),
        'non_http_operations': len(non_http_ops),
        'with_oas': len(with_oas),
        'without_oas': len(without_oas),
        'coverage_percent': round(coverage, 2),
        'gaps': without_oas[:100],  # Limit to 100
        'status': 'COMPLETE' if len(without_oas) == 0 else 'GAPS_FOUND'
    }
    
    # Save
    with open(OUTPUT_JSON, 'w', encoding='utf-8') as f:
        json.dump(results, f, indent=2, ensure_ascii=False)
    
    print(f"\n✅ Saved: {OUTPUT_JSON.relative_to(REPO_ROOT)}")
    
    return results


def main():
    """Main analysis"""
    print("="*80)
    print("BATCH 4.4 - OAS_GAPS_GLOBAL")
    print("="*80)
    print("🎯 Goal: Every HTTP endpoint documented in OpenAPI")
    print(f"Timestamp: {datetime.now().isoformat()}")
    print("="*80)
    
    results = analyze_oas_coverage()
    
    # Final status
    print_section("FINAL STATUS")
    
    if results['status'] == 'COMPLETE':
        print("\n🎊 SUCCESS: All HTTP endpoints documented!")
        print(f"   HTTP Operations: {results['http_operations']}")
        print(f"   With OAS: {results['with_oas']}")
        print(f"   Coverage: 100%")
    else:
        print(f"\n⚠️  GAPS FOUND: {results['without_oas']} operations")
        print(f"   HTTP Operations: {results['http_operations']}")
        print(f"   With OAS: {results['with_oas']}")
        print(f"   Missing: {results['without_oas']}")
        print(f"   Coverage: {results['coverage_percent']}%")
        print(f"\n📋 Action: Add to OpenAPI or mark as internal")
    
    print(f"\n⚙️  Non-HTTP Operations: {results['non_http_operations']}")
    print("   (Jobs, schedulers, internal - no OAS needed)")
    
    print("="*80)
    
    return results


if __name__ == "__main__":
    main()

