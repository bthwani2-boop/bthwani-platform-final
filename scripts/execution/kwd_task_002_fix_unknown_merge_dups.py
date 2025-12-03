#!/usr/bin/env python3
"""
KWD Task 002: Fix UNKNOWN Operations + Merge Duplicates
=======================================================
Reclassify 7 operations from UNKNOWN to KWD and merge 2 duplicates.
"""

import pandas as pd
from pathlib import Path
from datetime import datetime

# Configuration
REPO_ROOT = Path(__file__).resolve().parents[2]
MASTER_OPS = REPO_ROOT / "registry/master-ops/Master_OPERATIONS_UNIVERSE_normalized.csv"
BACKUP_FILE = REPO_ROOT / f"registry/master-ops/backups/Master_OPERATIONS_UNIVERSE_normalized_backup_kwd2_{datetime.now().strftime('%Y%m%d_%H%M%S')}.csv"

def main():
    """Fix UNKNOWN operations and merge duplicates"""
    print("="*80)
    print("KWD TASK 002: Fix UNKNOWN Operations + Merge Duplicates")
    print("="*80)
    print(f"Target: Reclassify UNKNOWN → KWD + merge duplicates")
    print(f"File: {MASTER_OPS.relative_to(REPO_ROOT)}")
    
    # Load data
    print("\n📥 Loading data...")
    df = pd.read_csv(MASTER_OPS, encoding='utf-8-sig', low_memory=False)
    print(f"✅ Loaded {len(df)} total operations")
    
    # Find UNKNOWN operations with KAWADER prefix and /kawader/ path
    print("\n🔍 Finding UNKNOWN operations with KAWADER prefix...")
    unknown_kawader = df[
        (df['service_code'] == 'UNKNOWN') &
        (df['op_uid'].astype(str).str.startswith('KAWADER:')) &
        (df['path_or_route'].astype(str).str.contains('/kawader/', na=False, case=False))
    ].copy()
    
    print(f"Found {len(unknown_kawader)} UNKNOWN KAWADER operations")
    
    if len(unknown_kawader) == 0:
        print("✅ No UNKNOWN operations found!")
        return
    
    # Show operations before
    print("\n📋 Operations (Before):")
    for idx, row in unknown_kawader.iterrows():
        print(f"  {row['op_uid']} | service_code={row['service_code']}")
    
    # Create backup
    print(f"\n💾 Creating backup...")
    BACKUP_FILE.parent.mkdir(parents=True, exist_ok=True)
    df.to_csv(BACKUP_FILE, index=False, encoding='utf-8-sig')
    print(f"✅ Backup saved: {BACKUP_FILE.relative_to(REPO_ROOT)}")
    
    # Step 1: Fix prefixes and service_code
    print(f"\n🔧 Step 1: Fixing prefixes and service_code...")
    for idx in unknown_kawader.index:
        old_uid = df.at[idx, 'op_uid']
        old_service = df.at[idx, 'service_code']
        
        # Replace KAWADER: with KWD:
        new_uid = old_uid.replace('KAWADER:', 'KWD:', 1)
        df.at[idx, 'op_uid'] = new_uid
        df.at[idx, 'service_code'] = 'KWD'
        
        print(f"  {old_uid} | {old_service} → {new_uid} | KWD")
    
    # Step 2: Check for duplicates
    print(f"\n🔍 Step 2: Checking for duplicates...")
    
    # Find potential duplicates: same method + similar path (:{id} vs {id})
    kwd_ops = df[df['service_code'] == 'KWD'].copy()
    
    # Create normalized path for comparison (replace {id} with :id)
    kwd_ops['normalized_path'] = kwd_ops['path_or_route'].astype(str).str.replace('{id}', ':id').str.replace('{application_id}', ':application_id')
    kwd_ops['path_method_key'] = kwd_ops['http_method'].astype(str) + '::' + kwd_ops['normalized_path']
    
    # Find duplicates
    dup_counts = kwd_ops['path_method_key'].value_counts()
    duplicates = dup_counts[dup_counts > 1]
    
    print(f"Found {len(duplicates)} duplicate path+method combinations")
    
    if len(duplicates) > 0:
        print("\n🔧 Step 3: Merging duplicates...")
        
        for dup_key in duplicates.index:
            dup_rows = kwd_ops[kwd_ops['path_method_key'] == dup_key]
            
            if len(dup_rows) > 1:
                print(f"\n  Duplicate group: {dup_key}")
                
                # Keep the row with :id syntax (NestJS style), delete {id} syntax
                keep_idx = None
                delete_indices = []
                
                for idx, row in dup_rows.iterrows():
                    path = row['path_or_route']
                    print(f"    - {row['op_uid']} (path: {path})")
                    
                    if ':id' in path or ':application_id' in path:
                        keep_idx = idx
                    elif '{id}' in path or '{application_id}' in path:
                        delete_indices.append(idx)
                
                # If we found both styles, delete the {id} version
                if keep_idx is not None and len(delete_indices) > 0:
                    print(f"    → Keeping: {df.at[keep_idx, 'op_uid']}")
                    for del_idx in delete_indices:
                        print(f"    → Deleting: {df.at[del_idx, 'op_uid']}")
                        df = df.drop(del_idx)
    
    # Save updated data
    print(f"\n💾 Saving updated data...")
    df.to_csv(MASTER_OPS, index=False, encoding='utf-8-sig')
    print(f"✅ Saved: {MASTER_OPS.relative_to(REPO_ROOT)}")
    
    # Verify
    print(f"\n✅ Verification:")
    df_verify = pd.read_csv(MASTER_OPS, encoding='utf-8-sig', low_memory=False)
    kwd_ops_verify = df_verify[df_verify['service_code'] == 'KWD']
    unknown_kawader_verify = df_verify[
        (df_verify['service_code'] == 'UNKNOWN') &
        (df_verify['op_uid'].astype(str).str.startswith('KAWADER:')) &
        (df_verify['path_or_route'].astype(str).str.contains('/kawader/', na=False, case=False))
    ]
    with_kwd_prefix = kwd_ops_verify['op_uid'].astype(str).str.startswith('KWD:').sum()
    with_kawader_prefix = kwd_ops_verify['op_uid'].astype(str).str.startswith('KAWADER:').sum()
    
    print(f"  Total KWD operations: {len(kwd_ops_verify)}")
    print(f"  With KWD: prefix: {with_kwd_prefix}")
    print(f"  With KAWADER: prefix: {with_kawader_prefix} (should be 0)")
    print(f"  UNKNOWN KAWADER operations: {len(unknown_kawader_verify)} (should be 0)")
    
    if with_kawader_prefix == 0 and len(unknown_kawader_verify) == 0:
        print("\n🏆 SUCCESS - All operations fixed and duplicates merged!")
    else:
        print("\n⚠️  WARNING - Some operations still need fixing")
    
    print("\n" + "="*80)
    print(f"Task 002 Complete!")
    print(f"Reclassified: {len(unknown_kawader)} operations")
    print(f"Merged duplicates: {len(duplicates)} groups")
    print(f"Final KWD operations: {len(kwd_ops_verify)}")
    print("="*80)


if __name__ == "__main__":
    main()

