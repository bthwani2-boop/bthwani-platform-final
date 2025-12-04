#!/usr/bin/env python3
"""
UNKNOWN Task 001: Reclassify Confident Operations
=================================================
Reclassify UNKNOWN operations with MEDIUM/HIGH confidence
Target: ~172 operations (leaving 56 for manual review)
"""

import pandas as pd
from pathlib import Path
from datetime import datetime

REPO_ROOT = Path(__file__).resolve().parents[2]
MASTER_OPS = REPO_ROOT / "registry/master-ops/Master_OPERATIONS_UNIVERSE_normalized.csv"
CLASSIFICATION_FILE = REPO_ROOT / "reports/unknown_ops_classification.csv"
BACKUP_FILE = REPO_ROOT / f"registry/master-ops/backups/Master_OPERATIONS_backup_unknown_reclassify_{datetime.now().strftime('%Y%m%d_%H%M%S')}.csv"


def main():
    print("="*80)
    print("UNKNOWN TASK 001: Reclassify Confident Operations")
    print("="*80)
    print("🤖 Reclassifying UNKNOWN ops with MEDIUM/HIGH confidence\n")
    
    # Load
    ops_df = pd.read_csv(MASTER_OPS, encoding='utf-8-sig', low_memory=False)
    class_df = pd.read_csv(CLASSIFICATION_FILE, encoding='utf-8-sig', low_memory=False)
    
    # Filter confident classifications
    confident = class_df[
        (class_df['confidence'].isin(['MEDIUM', 'HIGH'])) &
        (class_df['suggested_service'] != 'UNKNOWN')
    ].copy()
    
    print(f"📊 Total UNKNOWN operations: {len(class_df)}")
    print(f"📊 Confident classifications: {len(confident)}")
    print(f"📊 Remaining for manual review: {len(class_df) - len(confident)}")
    
    if len(confident) == 0:
        print("\n✅ No confident classifications to apply!")
        return
    
    # Show what will be changed
    print(f"\n📋 Reclassification Plan:")
    by_target = confident['suggested_service'].value_counts()
    for service, count in by_target.items():
        print(f"   → {service}: {count} operations")
    
    # Backup
    BACKUP_FILE.parent.mkdir(parents=True, exist_ok=True)
    ops_df.to_csv(BACKUP_FILE, index=False, encoding='utf-8-sig')
    print(f"\n💾 Backup: {BACKUP_FILE.relative_to(REPO_ROOT)}")
    
    # Apply reclassifications
    print(f"\n🔧 Applying {len(confident)} reclassifications...")
    
    reclassified = 0
    for idx, row in confident.iterrows():
        op_uid = row['op_uid']
        new_service = row['suggested_service']
        
        # Find operation in ops_df
        op_mask = ops_df['op_uid'] == op_uid
        if op_mask.any():
            ops_df.loc[op_mask, 'service_code'] = new_service
            reclassified += 1
            
            if reclassified <= 15:  # Show first 15
                print(f"   {op_uid[:60]}... → {new_service}")
    
    if reclassified > 15:
        print(f"   ... ({reclassified} total)")
    
    # Save
    ops_df.to_csv(MASTER_OPS, index=False, encoding='utf-8-sig')
    print(f"\n✅ Saved!")
    
    # Verify
    verify_df = pd.read_csv(MASTER_OPS, encoding='utf-8-sig', low_memory=False)
    unknown_after = len(verify_df[verify_df['service_code'] == 'UNKNOWN'])
    unknown_before = len(class_df)
    
    print(f"\n✅ Verification:")
    print(f"   UNKNOWN before: {unknown_before}")
    print(f"   UNKNOWN after: {unknown_after}")
    print(f"   Reclassified: {unknown_before - unknown_after}")
    print(f"   Reduction: {(unknown_before - unknown_after)/unknown_before*100:.1f}%")
    
    print(f"\n🏆 SUCCESS - {reclassified} operations reclassified!")
    print("="*80)


if __name__ == "__main__":
    main()

