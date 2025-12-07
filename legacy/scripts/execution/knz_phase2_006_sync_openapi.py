#!/usr/bin/env python3
"""
KNZ Phase 2 - Task 006: Sync OpenAPI with Universe
===================================================
Remove operations from Master_OAS that are no longer classified as KNZ
"""

import pandas as pd
from pathlib import Path

# Configuration
REPO_ROOT = Path(__file__).resolve().parents[2]
MASTER_OPS = REPO_ROOT / "registry/master-ops/Master_OPERATIONS_UNIVERSE_normalized.csv"
MASTER_OAS = REPO_ROOT / "registry/master-ops/Master_OAS_OPERATIONS.csv"
SERVICE_CODE = "KNZ"


def main():
    """Main execution"""
    print("=" * 80)
    print("KNZ PHASE 2 - TASK 006: Sync OpenAPI with Universe")
    print("=" * 80)
    
    # Load data
    print("\n📥 Loading data...")
    ops_df = pd.read_csv(MASTER_OPS, encoding='utf-8-sig', low_memory=False)
    oas_df = pd.read_csv(MASTER_OAS, encoding='utf-8-sig', low_memory=False)
    
    # Get actual KNZ operations from Universe
    knz_ops = ops_df[ops_df['service_code'] == SERVICE_CODE].copy()
    knz_paths = set(knz_ops['path_or_route'].dropna())
    
    print(f"✅ KNZ operations in Universe: {len(knz_ops)}")
    print(f"✅ Unique KNZ paths: {len(knz_paths)}")
    
    # Get KNZ operations in OAS
    service_col = 'service_code' if 'service_code' in oas_df.columns else 'service'
    knz_oas = oas_df[oas_df[service_col] == SERVICE_CODE].copy() if service_col in oas_df.columns else pd.DataFrame()
    
    print(f"✅ KNZ operations in OAS (before): {len(knz_oas)}")
    
    # Keep only OAS operations that match Universe paths
    if len(knz_oas) > 0:
        # Filter to keep only operations with paths that exist in Universe
        knz_oas_valid = knz_oas[knz_oas['path'].isin(knz_paths)].copy()
        knz_oas_invalid = knz_oas[~knz_oas['path'].isin(knz_paths)].copy()
        
        print(f"\n📊 Analysis:")
        print(f"  Valid (in Universe):           {len(knz_oas_valid)}")
        print(f"  Invalid (not in Universe):     {len(knz_oas_invalid)}")
        
        # Remove invalid KNZ operations from OAS
        if len(knz_oas_invalid) > 0:
            print(f"\n🧹 Removing {len(knz_oas_invalid)} invalid KNZ operations from OAS...")
            
            # Remove all KNZ operations
            oas_df = oas_df[oas_df[service_col] != SERVICE_CODE].copy()
            
            # Add back only valid ones
            oas_df = pd.concat([oas_df, knz_oas_valid], ignore_index=True)
            
            # Save
            oas_df.to_csv(MASTER_OAS, index=False, encoding='utf-8-sig')
            
            print(f"✅ Saved {len(oas_df)} total OAS operations")
        
        # Verify
        final_knz_oas = oas_df[oas_df[service_col] == SERVICE_CODE]
        print(f"✅ KNZ operations in OAS (after): {len(final_knz_oas)}")
    
    # Summary
    print("\n" + "=" * 80)
    print("✅ OPENAPI SYNC COMPLETE")
    print("=" * 80)
    print(f"\n📊 RESULTS:")
    print(f"  Universe KNZ operations:       {len(knz_ops)}")
    print(f"  OAS KNZ operations (before):   {len(knz_oas)}")
    print(f"  OAS KNZ operations (after):    {len(final_knz_oas) if len(knz_oas) > 0 else 0}")
    print(f"  Removed from OAS:              {len(knz_oas) - len(final_knz_oas) if len(knz_oas) > 0 else 0}")
    
    # Calculate parity
    if len(knz_ops) > 0:
        parity = (len(final_knz_oas) / len(knz_ops)) * 100 if len(knz_oas) > 0 else 0
        print(f"\n📊 OpenAPI Parity: {parity:.1f}%")
        
        if parity >= 95:
            print(f"🏆 EXCELLENT - OpenAPI parity achieved!")
    
    print("\n" + "=" * 80)
    
    return {
        "universe_ops": len(knz_ops),
        "oas_before": len(knz_oas),
        "oas_after": len(final_knz_oas) if len(knz_oas) > 0 else 0
    }


if __name__ == "__main__":
    main()

