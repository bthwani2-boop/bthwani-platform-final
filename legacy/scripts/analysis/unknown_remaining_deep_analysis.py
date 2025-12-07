#!/usr/bin/env python3
"""
Remaining UNKNOWN Operations Deep Analysis
==========================================
Deep analysis for remaining 81 UNKNOWN operations
"""

import pandas as pd
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parents[2]
MASTER_OPS = REPO_ROOT / "registry/master-ops/Master_OPERATIONS_UNIVERSE_normalized.csv"


def main():
    print("="*80)
    print("REMAINING UNKNOWN OPERATIONS - DEEP ANALYSIS")
    print("="*80)
    
    ops_df = pd.read_csv(MASTER_OPS, encoding='utf-8-sig', low_memory=False)
    unknown = ops_df[ops_df['service_code'] == 'UNKNOWN'].copy()
    
    print(f"\n📊 Remaining UNKNOWN: {len(unknown)}")
    
    if len(unknown) == 0:
        print("🎊 ZERO UNKNOWN! Target achieved!")
        return
    
    # Analyze patterns
    print(f"\n📊 Analysis:")
    
    # By prefix
    print(f"\n1. By op_uid prefix:")
    prefixes = {}
    for op_uid in unknown['op_uid']:
        prefix = str(op_uid).split(':')[0]
        prefixes[prefix] = prefixes.get(prefix, 0) + 1
    for p, c in sorted(prefixes.items(), key=lambda x: x[1], reverse=True):
        print(f"   {p}: {c}")
    
    # By surface
    print(f"\n2. By surface:")
    by_surf = unknown['surface_id'].value_counts()
    for s, c in by_surf.items():
        print(f"   {s}: {c}")
    
    # Check paths
    print(f"\n3. Sample operations (first 20):")
    for idx, op in unknown.head(20).iterrows():
        op_uid = op['op_uid']
        path = op['path_or_route'] if pd.notna(op['path_or_route']) else 'N/A'
        surface = op['surface_id'] if pd.notna(op['surface_id']) else 'N/A'
        print(f"   {op_uid[:70]}")
        print(f"      Path: {str(path)[:60]}")
        print(f"      Surface: {surface}")
    
    # Suggest actions
    print(f"\n" + "="*80)
    print(f"RECOMMENDATIONS:")
    print(f"="*80)
    
    print(f"\n1. USER prefix ({prefixes.get('USER', 0)} ops):")
    print(f"   → Likely ROUTE-based mobile screens")
    print(f"   → Suggest: CONTROLPLANE or PLATFORM")
    
    print(f"\n2. GENERAL prefix ({prefixes.get('GENERAL', 0)} ops):")
    print(f"   → Generic platform operations")
    print(f"   → Suggest: CONTROLPLANE or PLATFORM")
    
    print(f"\n3. SUPPORT prefix ({prefixes.get('SUPPORT', 0)} ops):")
    print(f"   → Support/ticket operations")
    print(f"   → Suggest: CONTROLPLANE (support system)")
    
    print(f"\n4. Others:")
    print(f"   → Manual review needed")
    print(f"   → Check actual codebase usage")
    
    print("\n" + "="*80)


if __name__ == "__main__":
    main()

