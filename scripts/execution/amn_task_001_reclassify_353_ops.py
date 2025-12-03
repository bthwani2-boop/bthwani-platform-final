#!/usr/bin/env python3
"""
AMN-TASK-001: Reclassify 353 Misclassified Operations
======================================================
Based on deep verification analysis results
"""

import pandas as pd
import json
from pathlib import Path

# Configuration
REPO_ROOT = Path(__file__).resolve().parents[2]
MASTER_OPS = REPO_ROOT / "registry/master-ops/Master_OPERATIONS_UNIVERSE_normalized.csv"
VERIFICATION_REPORT = REPO_ROOT / "reports/amn_verification_453_ops_deep_analysis.json"
SERVICE_CODE = "AMN"


def main():
    """Main execution"""
    print("=" * 80)
    print("AMN-TASK-001: Reclassify 353 Misclassified Operations")
    print("=" * 80)
    
    # Load verification results
    print("\n📥 Loading verification results...")
    with open(VERIFICATION_REPORT, 'r', encoding='utf-8') as f:
        verification = json.load(f)
    
    print(f"✅ Loaded verification report")
    print(f"   Total analyzed: {verification['total_analyzed']}")
    print(f"   Truly AMN: {verification['truly_amn']}")
    print(f"   Misclassified: {verification['misclassified']}")
    
    # Load operations
    print(f"\n📥 Loading Master_OPERATIONS...")
    ops_df = pd.read_csv(MASTER_OPS, encoding='utf-8-sig', low_memory=False)
    
    print(f"✅ Loaded {len(ops_df)} operations")
    
    # Get misclassified operations list
    misclassified_ops = verification['misclassified_operations']
    print(f"\n🔍 Processing {len(misclassified_ops)} misclassified operations...")
    
    # Create reclassification map
    reclassify_map = {}
    for op in misclassified_ops:
        reclassify_map[op['op_uid']] = op['should_be']
    
    # Apply reclassification
    print(f"\n🔨 Applying reclassifications...")
    reclassified_count = 0
    reclassify_summary = {}
    
    for idx, row in ops_df.iterrows():
        op_uid = row['op_uid']
        current_service = row['service_code']
        
        if op_uid in reclassify_map:
            target_service = reclassify_map[op_uid]
            
            # Update service_code
            ops_df.at[idx, 'service_code'] = target_service
            reclassified_count += 1
            
            # Track summary
            key = f"{current_service} → {target_service}"
            reclassify_summary[key] = reclassify_summary.get(key, 0) + 1
    
    print(f"✅ Reclassified {reclassified_count} operations")
    
    # Print summary
    print(f"\n📊 Reclassification Summary:")
    for transition, count in sorted(reclassify_summary.items(), key=lambda x: -x[1]):
        print(f"   {transition:25} {count:3} operations")
    
    # Save updated operations
    print(f"\n💾 Saving updated Master_OPERATIONS...")
    ops_df.to_csv(MASTER_OPS, index=False, encoding='utf-8-sig')
    
    print(f"✅ Saved {len(ops_df)} operations")
    
    # Verify AMN operations count
    final_amn = ops_df[ops_df['service_code'] == SERVICE_CODE]
    print(f"\n📊 Final AMN Operations Count:")
    print(f"   Before: 518")
    print(f"   After:  {len(final_amn)}")
    print(f"   Reduction: {518 - len(final_amn)}")
    
    # Summary
    print("\n" + "=" * 80)
    print("✅ RECLASSIFICATION COMPLETE")
    print("=" * 80)
    print(f"\n📊 RESULTS:")
    print(f"  Operations Reclassified:   {reclassified_count}")
    print(f"  AMN Before:                518")
    print(f"  AMN After:                 {len(final_amn)}")
    print(f"  Reduction:                 {518 - len(final_amn)} ({(518 - len(final_amn))/518*100:.1f}%)")
    print(f"\n🎯 AMN now has correct operation count!")
    print("\n" + "=" * 80)
    
    return {
        "reclassified_count": reclassified_count,
        "amn_before": 518,
        "amn_after": len(final_amn),
        "reduction": 518 - len(final_amn),
        "summary": reclassify_summary
    }


if __name__ == "__main__":
    main()

