#!/usr/bin/env python3
"""
WLT Task 001B: Fix Remaining Misclassified Operations
====================================================
Fix the remaining 43 operations that still don't have WLT: prefix.
"""

import pandas as pd
from pathlib import Path
from datetime import datetime

# Configuration
REPO_ROOT = Path(__file__).resolve().parents[2]
MASTER_OPS = REPO_ROOT / "registry/master-ops/Master_OPERATIONS_UNIVERSE_normalized.csv"
BACKUP_FILE = REPO_ROOT / f"registry/master-ops/backups/Master_OPERATIONS_UNIVERSE_normalized_backup_wlt1b_{datetime.now().strftime('%Y%m%d_%H%M%S')}.csv"
SERVICE_CODE = "WLT"


def main():
    """Fix remaining WLT operations without WLT: prefix"""
    print("="*80)
    print("WLT TASK 001B: Fix Remaining Misclassified Operations")
    print("="*80)
    
    # Load data
    print("\n📥 Loading data...")
    df = pd.read_csv(MASTER_OPS, encoding='utf-8-sig', low_memory=False)
    print(f"✅ Loaded {len(df)} total operations")
    
    # Find WLT operations without WLT: prefix
    print("\n🔍 Finding WLT operations without WLT: prefix...")
    wlt_without_prefix = df[
        (df['service_code'] == SERVICE_CODE) &
        (~df['op_uid'].astype(str).str.startswith('WLT:'))
    ].copy()
    
    print(f"Found {len(wlt_without_prefix)} WLT operations without WLT: prefix")
    
    if len(wlt_without_prefix) == 0:
        print("✅ All WLT operations have correct prefix!")
        return
    
    # Show sample
    print("\n📋 Operations (Before):")
    for idx, row in wlt_without_prefix.head(10).iterrows():
        print(f"  {row['op_uid']}")
    
    # Create backup
    print(f"\n💾 Creating backup...")
    BACKUP_FILE.parent.mkdir(parents=True, exist_ok=True)
    df.to_csv(BACKUP_FILE, index=False, encoding='utf-8-sig')
    print(f"✅ Backup saved: {BACKUP_FILE.relative_to(REPO_ROOT)}")
    
    # Fix prefixes
    print(f"\n🔧 Fixing prefixes...")
    for idx in wlt_without_prefix.index:
        old_uid = df.at[idx, 'op_uid']
        
        # Extract method and path
        if ':' in old_uid:
            parts = old_uid.split(':', 2)
            if len(parts) >= 3:
                method = parts[1]
                path = parts[2]
                new_uid = f"WLT:{method}:{path}"
            elif len(parts) == 2:
                method_path = parts[1]
                new_uid = f"WLT:{method_path}"
            else:
                new_uid = f"WLT:{old_uid}"
        else:
            new_uid = f"WLT:{old_uid}"
        
        df.at[idx, 'op_uid'] = new_uid
    
    # Save
    print(f"\n💾 Saving updated data...")
    df.to_csv(MASTER_OPS, index=False, encoding='utf-8-sig')
    print(f"✅ Saved: {MASTER_OPS.relative_to(REPO_ROOT)}")
    
    # Verify
    print(f"\n✅ Verification:")
    df_verify = pd.read_csv(MASTER_OPS, encoding='utf-8-sig', low_memory=False)
    wlt_ops = df_verify[df_verify['service_code'] == SERVICE_CODE]
    with_wlt_prefix = wlt_ops['op_uid'].astype(str).str.startswith('WLT:').sum()
    
    print(f"  Total WLT operations: {len(wlt_ops)}")
    print(f"  With WLT: prefix: {with_wlt_prefix}")
    print(f"  Coverage: {with_wlt_prefix / len(wlt_ops) * 100:.1f}%")
    
    if with_wlt_prefix == len(wlt_ops):
        print("\n🏆 SUCCESS - All WLT operations have correct prefix!")
    else:
        print(f"\n⚠️  WARNING - {len(wlt_ops) - with_wlt_prefix} operations still need fixing")
    
    print("\n" + "="*80)
    print(f"Task 001B Complete!")
    print(f"Fixed: {len(wlt_without_prefix)} operations")
    print("="*80)


if __name__ == "__main__":
    main()

