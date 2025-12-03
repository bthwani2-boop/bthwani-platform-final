#!/usr/bin/env python3
"""
WLT Task 001: Fix Misclassified Operations
==========================================
⚠️ FINANCIAL SERVICE - Extra validation required!

Carefully identify and fix operations that should have WLT: prefix.
"""

import pandas as pd
from pathlib import Path
from datetime import datetime

# Configuration
REPO_ROOT = Path(__file__).resolve().parents[2]
MASTER_OPS = REPO_ROOT / "registry/master-ops/Master_OPERATIONS_UNIVERSE_normalized.csv"
BACKUP_FILE = REPO_ROOT / f"registry/master-ops/backups/Master_OPERATIONS_UNIVERSE_normalized_backup_wlt1_{datetime.now().strftime('%Y%m%d_%H%M%S')}.csv"
SERVICE_CODE = "WLT"


def analyze_misclassification(df):
    """Analyze operations that should be WLT"""
    print("\n🔍 Step 1: Analyzing potential WLT operations...")
    
    # Find operations with /wlt/ or /wallet/ in path but service_code != WLT
    potential_wlt = df[
        (df['service_code'] != SERVICE_CODE) &
        (df['path_or_route'].astype(str).str.contains('/wlt/|/wallet/', na=False, case=False, regex=True))
    ].copy()
    
    print(f"   Found {len(potential_wlt)} operations with /wlt/ or /wallet/ path but service_code != WLT")
    
    # Also check for /fin/ledger, /partner/wallet paths (likely WLT)
    potential_wlt_ledger = df[
        (df['service_code'] != SERVICE_CODE) &
        (df['path_or_route'].astype(str).str.contains('/fin/ledger|/partner/wallet', na=False, case=False, regex=True))
    ].copy()
    
    print(f"   Found {len(potential_wlt_ledger)} operations with /fin/ledger or /partner/wallet path")
    
    # Combine
    all_potential = pd.concat([potential_wlt, potential_wlt_ledger]).drop_duplicates()
    
    # Show breakdown by current service_code
    if len(all_potential) > 0:
        print(f"\n📊 Current service_code distribution:")
        for service, count in all_potential['service_code'].value_counts().items():
            print(f"   {service}: {count} operations")
    
    return all_potential


def main():
    """Fix misclassified WLT operations with extra validation"""
    print("="*80)
    print("WLT TASK 001: Fix Misclassified Operations")
    print("⚠️  WARNING: FINANCIAL SERVICE - Extra validation!")
    print("="*80)
    print(f"Target: Reclassify operations to WLT with care")
    print(f"File: {MASTER_OPS.relative_to(REPO_ROOT)}")
    
    # Load data
    print("\n📥 Loading data...")
    df = pd.read_csv(MASTER_OPS, encoding='utf-8-sig', low_memory=False)
    print(f"✅ Loaded {len(df)} total operations")
    
    # Analyze misclassification
    misclassified = analyze_misclassification(df)
    
    if len(misclassified) == 0:
        print("\n✅ No misclassified operations found!")
        return
    
    # Show sample
    print("\n📋 Sample operations (Before):")
    for idx, row in misclassified.head(10).iterrows():
        print(f"  {row['op_uid']:<60} | service_code={row['service_code']}")
    
    # Create backup
    print(f"\n💾 Creating backup...")
    BACKUP_FILE.parent.mkdir(parents=True, exist_ok=True)
    df.to_csv(BACKUP_FILE, index=False, encoding='utf-8-sig')
    print(f"✅ Backup saved: {BACKUP_FILE.relative_to(REPO_ROOT)}")
    
    # Fix misclassification
    print(f"\n🔧 Fixing misclassification...")
    print(f"⚠️  Processing {len(misclassified)} operations...")
    
    for idx in misclassified.index:
        old_uid = df.at[idx, 'op_uid']
        old_service = df.at[idx, 'service_code']
        path = df.at[idx, 'path_or_route']
        
        # Determine if should be WLT based on path
        if '/wlt/' in path.lower() or '/wallet/' in path.lower() or '/fin/ledger' in path.lower() or '/partner/wallet' in path.lower():
            # Update service_code
            df.at[idx, 'service_code'] = SERVICE_CODE
            
            # Fix op_uid prefix
            if not old_uid.startswith('WLT:'):
                # Extract method and path from old_uid
                if ':' in old_uid:
                    parts = old_uid.split(':', 2)
                    if len(parts) >= 3:
                        method = parts[1]
                        path_part = parts[2]
                        new_uid = f"WLT:{method}:{path_part}"
                    else:
                        new_uid = f"WLT:{old_uid}"
                else:
                    new_uid = f"WLT:{old_uid}"
                
                df.at[idx, 'op_uid'] = new_uid
                print(f"  {old_uid} | {old_service} → {new_uid} | WLT")
    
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
    print(f"Task 001 Complete!")
    print(f"Reclassified: {len(misclassified)} operations")
    print(f"⚠️  FINANCIAL SERVICE - Verify changes carefully!")
    print("="*80)


if __name__ == "__main__":
    main()

