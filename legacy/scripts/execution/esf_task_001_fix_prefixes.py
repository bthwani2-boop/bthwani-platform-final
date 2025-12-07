#!/usr/bin/env python3
"""
ESF Task 001: Fix Misclassified Operations
==========================================
Change GENERAL: prefix to ESF: for 26 operations with /esf/ in path.
"""

import pandas as pd
from pathlib import Path
from datetime import datetime

# Configuration
REPO_ROOT = Path(__file__).resolve().parents[2]
MASTER_OPS = REPO_ROOT / "registry/master-ops/Master_OPERATIONS_UNIVERSE_normalized.csv"
BACKUP_FILE = REPO_ROOT / f"registry/master-ops/backups/Master_OPERATIONS_UNIVERSE_normalized_backup_{datetime.now().strftime('%Y%m%d_%H%M%S')}.csv"

def main():
    """Fix misclassified ESF operations"""
    print("="*80)
    print("ESF TASK 001: Fix Misclassified Operations")
    print("="*80)
    print(f"Target: Change GENERAL: → ESF: for operations with /esf/ path")
    print(f"File: {MASTER_OPS.relative_to(REPO_ROOT)}")
    
    # Load data
    print("\n📥 Loading data...")
    df = pd.read_csv(MASTER_OPS, encoding='utf-8-sig', low_memory=False)
    print(f"✅ Loaded {len(df)} total operations")
    
    # Find misclassified operations
    print("\n🔍 Finding misclassified operations...")
    misclassified = df[
        (df['service_code'] == 'ESF') &
        (df['op_uid'].astype(str).str.startswith('GENERAL:')) &
        (df['path_or_route'].astype(str).str.contains('/esf/', na=False))
    ].copy()
    
    print(f"Found {len(misclassified)} misclassified operations")
    
    if len(misclassified) == 0:
        print("✅ No misclassified operations found!")
        return
    
    # Show sample before
    print("\n📋 Sample operations (Before):")
    for idx, row in misclassified.head(5).iterrows():
        print(f"  {row['op_uid']}")
    
    # Create backup
    print(f"\n💾 Creating backup...")
    BACKUP_FILE.parent.mkdir(parents=True, exist_ok=True)
    df.to_csv(BACKUP_FILE, index=False, encoding='utf-8-sig')
    print(f"✅ Backup saved: {BACKUP_FILE.relative_to(REPO_ROOT)}")
    
    # Fix prefixes
    print(f"\n🔧 Fixing prefixes...")
    for idx in misclassified.index:
        old_uid = df.at[idx, 'op_uid']
        # Extract method and path from old_uid
        # Format: GENERAL:METHOD:/path
        parts = old_uid.split(':', 2)
        if len(parts) >= 3:
            method = parts[1]
            path = parts[2]
            new_uid = f"ESF:{method}:{path}"
            df.at[idx, 'op_uid'] = new_uid
        elif len(parts) == 2:
            # Format: GENERAL:something
            rest = parts[1]
            new_uid = f"ESF:{rest}"
            df.at[idx, 'op_uid'] = new_uid
    
    # Show sample after
    print("\n📋 Sample operations (After):")
    for idx in misclassified.index[:5]:
        print(f"  {df.at[idx, 'op_uid']}")
    
    # Save updated data
    print(f"\n💾 Saving updated data...")
    df.to_csv(MASTER_OPS, index=False, encoding='utf-8-sig')
    print(f"✅ Saved: {MASTER_OPS.relative_to(REPO_ROOT)}")
    
    # Verify
    print(f"\n✅ Verification:")
    df_verify = pd.read_csv(MASTER_OPS, encoding='utf-8-sig', low_memory=False)
    esf_ops = df_verify[df_verify['service_code'] == 'ESF']
    with_esf_prefix = esf_ops['op_uid'].astype(str).str.startswith('ESF:').sum()
    with_general_prefix = esf_ops['op_uid'].astype(str).str.startswith('GENERAL:').sum()
    
    print(f"  Total ESF operations: {len(esf_ops)}")
    print(f"  With ESF: prefix: {with_esf_prefix} (100%)" if with_esf_prefix == len(esf_ops) else f"  With ESF: prefix: {with_esf_prefix}")
    print(f"  With GENERAL: prefix: {with_general_prefix} (should be 0)")
    
    if with_general_prefix == 0 and with_esf_prefix == len(esf_ops):
        print("\n🏆 SUCCESS - All ESF operations have correct prefix!")
    else:
        print("\n⚠️  WARNING - Some operations still need fixing")
    
    print("\n" + "="*80)
    print(f"Task 001 Complete!")
    print(f"Fixed: {len(misclassified)} operations")
    print(f"Backup: {BACKUP_FILE.relative_to(REPO_ROOT)}")
    print("="*80)


if __name__ == "__main__":
    main()

