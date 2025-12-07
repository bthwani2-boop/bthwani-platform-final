#!/usr/bin/env python3
"""
KWD Task 001: Fix Misclassified Operations (service_code=KWD)
=============================================================
Change KAWADER: prefix to KWD: for 5 operations with service_code=KWD.
"""

import pandas as pd
from pathlib import Path
from datetime import datetime

# Configuration
REPO_ROOT = Path(__file__).resolve().parents[2]
MASTER_OPS = REPO_ROOT / "registry/master-ops/Master_OPERATIONS_UNIVERSE_normalized.csv"
BACKUP_FILE = REPO_ROOT / f"registry/master-ops/backups/Master_OPERATIONS_UNIVERSE_normalized_backup_kwd1_{datetime.now().strftime('%Y%m%d_%H%M%S')}.csv"

def main():
    """Fix misclassified KWD operations (service_code=KWD)"""
    print("="*80)
    print("KWD TASK 001: Fix Misclassified Operations (service_code=KWD)")
    print("="*80)
    print(f"Target: Change KAWADER: → KWD: for operations with service_code=KWD")
    print(f"File: {MASTER_OPS.relative_to(REPO_ROOT)}")
    
    # Load data
    print("\n📥 Loading data...")
    df = pd.read_csv(MASTER_OPS, encoding='utf-8-sig', low_memory=False)
    print(f"✅ Loaded {len(df)} total operations")
    
    # Find misclassified operations
    print("\n🔍 Finding misclassified operations...")
    misclassified = df[
        (df['service_code'] == 'KWD') &
        (df['op_uid'].astype(str).str.startswith('KAWADER:'))
    ].copy()
    
    print(f"Found {len(misclassified)} misclassified operations")
    
    if len(misclassified) == 0:
        print("✅ No misclassified operations found!")
        return
    
    # Show sample before
    print("\n📋 Operations (Before):")
    for idx, row in misclassified.iterrows():
        print(f"  {row['op_uid']} | {row['service_code']}")
    
    # Create backup
    print(f"\n💾 Creating backup...")
    BACKUP_FILE.parent.mkdir(parents=True, exist_ok=True)
    df.to_csv(BACKUP_FILE, index=False, encoding='utf-8-sig')
    print(f"✅ Backup saved: {BACKUP_FILE.relative_to(REPO_ROOT)}")
    
    # Fix prefixes
    print(f"\n🔧 Fixing prefixes...")
    for idx in misclassified.index:
        old_uid = df.at[idx, 'op_uid']
        # Replace KAWADER: with KWD:
        new_uid = old_uid.replace('KAWADER:', 'KWD:', 1)
        df.at[idx, 'op_uid'] = new_uid
        print(f"  {old_uid} → {new_uid}")
    
    # Save updated data
    print(f"\n💾 Saving updated data...")
    df.to_csv(MASTER_OPS, index=False, encoding='utf-8-sig')
    print(f"✅ Saved: {MASTER_OPS.relative_to(REPO_ROOT)}")
    
    # Verify
    print(f"\n✅ Verification:")
    df_verify = pd.read_csv(MASTER_OPS, encoding='utf-8-sig', low_memory=False)
    kwd_ops = df_verify[df_verify['service_code'] == 'KWD']
    with_kwd_prefix = kwd_ops['op_uid'].astype(str).str.startswith('KWD:').sum()
    with_kawader_prefix = kwd_ops['op_uid'].astype(str).str.startswith('KAWADER:').sum()
    
    print(f"  Total KWD operations (service_code=KWD): {len(kwd_ops)}")
    print(f"  With KWD: prefix: {with_kwd_prefix}")
    print(f"  With KAWADER: prefix: {with_kawader_prefix} (should be 0)")
    
    if with_kawader_prefix == 0:
        print("\n🏆 SUCCESS - All KWD operations (service_code=KWD) have correct prefix!")
    else:
        print("\n⚠️  WARNING - Some operations still need fixing")
    
    print("\n" + "="*80)
    print(f"Task 001 Complete!")
    print(f"Fixed: {len(misclassified)} operations")
    print(f"Backup: {BACKUP_FILE.relative_to(REPO_ROOT)}")
    print("="*80)


if __name__ == "__main__":
    main()

