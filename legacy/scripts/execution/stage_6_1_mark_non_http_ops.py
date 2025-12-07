#!/usr/bin/env python3
"""
Stage 6.1 - Mark Non-HTTP Operations
====================================
Goal: Clarify that 469 operations without OAS are intentionally non-HTTP

Actions:
1. Add 'requires_oas' column to Master_OPERATIONS_UNIVERSE
2. Mark non-HTTP operations (requires_oas = FALSE)
3. Update OAS coverage calculation to focus on HTTP only
"""

import pandas as pd
from pathlib import Path
from datetime import datetime

REPO_ROOT = Path(__file__).resolve().parents[2]
MASTER_OPS = REPO_ROOT / "registry/master-ops/Master_OPERATIONS_UNIVERSE_normalized.csv"


def print_section(title):
    print("\n" + "="*80)
    print(title)
    print("="*80)


def mark_non_http_operations():
    """Mark non-HTTP operations"""
    print_section("MARKING NON-HTTP OPERATIONS")
    
    # Load
    df = pd.read_csv(MASTER_OPS, encoding='utf-8-sig', low_memory=False)
    print(f"\n📊 Total Operations: {len(df)}")
    
    # Add requires_oas column if not exists
    if 'requires_oas' not in df.columns:
        df['requires_oas'] = True  # Default to True
        print(f"✅ Added 'requires_oas' column")
    
    # Identify non-HTTP operations
    path_col = 'path_or_route' if 'path_or_route' in df.columns else 'path'
    
    non_http = (
        (df['http_method'].isna()) | 
        (df['http_method'] == '') |
        (df[path_col].isna()) |
        (df[path_col] == '') |
        (df['op_type'] == 'UI_ROUTE')
    )
    
    print(f"\n📊 Non-HTTP Operations: {non_http.sum()}")
    
    # Mark as requires_oas = FALSE
    df.loc[non_http, 'requires_oas'] = False
    
    # Count
    requires_oas_count = len(df[df['requires_oas'] == True])
    no_oas_needed_count = len(df[df['requires_oas'] == False])
    
    print(f"\n✅ Marked Operations:")
    print(f"   Requires OAS (HTTP APIs):  {requires_oas_count}")
    print(f"   No OAS Needed (Non-HTTP):  {no_oas_needed_count}")
    
    # Check OAS coverage for HTTP only
    http_ops = df[df['requires_oas'] == True]
    http_with_oas = http_ops[http_ops['oas_key'].notna() & (http_ops['oas_key'] != '')]
    http_without_oas = http_ops[http_ops['oas_key'].isna() | (http_ops['oas_key'] == '')]
    
    http_oas_coverage = (len(http_with_oas) / len(http_ops) * 100) if len(http_ops) > 0 else 0
    
    print(f"\n📊 OAS Coverage (HTTP APIs only):")
    print(f"   HTTP Operations:  {len(http_ops)}")
    print(f"   With OAS:         {len(http_with_oas)} ({http_oas_coverage:.1f}%)")
    print(f"   Without OAS:      {len(http_without_oas)} ({100-http_oas_coverage:.1f}%)")
    
    # Save
    df.to_csv(MASTER_OPS, index=False, encoding='utf-8-sig')
    print(f"\n💾 Saved: {MASTER_OPS.relative_to(REPO_ROOT)}")
    
    return {
        'total': len(df),
        'requires_oas': requires_oas_count,
        'no_oas_needed': no_oas_needed_count,
        'http_oas_coverage': round(http_oas_coverage, 2)
    }


def main():
    """Main execution"""
    print("="*80)
    print("STAGE 6.1 - MARK NON-HTTP OPERATIONS")
    print("="*80)
    print("🎯 Goal: Clarify OAS coverage metrics")
    print(f"Timestamp: {datetime.now().isoformat()}")
    print("="*80)
    
    results = mark_non_http_operations()
    
    print_section("FINAL STATUS")
    print(f"\n🎊 SUCCESS!")
    print(f"   Total Operations:       {results['total']}")
    print(f"   Requires OAS (HTTP):    {results['requires_oas']}")
    print(f"   No OAS Needed:          {results['no_oas_needed']}")
    print(f"   HTTP OAS Coverage:      {results['http_oas_coverage']}%")
    
    if results['http_oas_coverage'] >= 99:
        print(f"\n🎊 EXCELLENT: HTTP APIs are {results['http_oas_coverage']}% documented!")
    
    print("="*80)


if __name__ == "__main__":
    main()

