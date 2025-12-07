#!/usr/bin/env python3
"""
Task 6.2.4 - Mark Internal-Only Operations
===========================================
Goal: Mark CONTROLPLANE internal-only operations

Actions:
1. Add 'is_internal_only' column
2. Mark operations that are:
   - Backend-only (not user-facing)
   - Jobs/Schedulers
   - Webhooks
   - Internal monitoring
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


def mark_internal_only_operations():
    """Mark internal-only operations"""
    print_section("TASK 6.2.4: MARK INTERNAL-ONLY OPERATIONS")
    
    # Load
    df = pd.read_csv(MASTER_OPS, encoding='utf-8-sig', low_memory=False)
    print(f"\n📊 Total Operations: {len(df)}")
    
    # Add column if not exists
    if 'is_internal_only' not in df.columns:
        df['is_internal_only'] = False
        print(f"✅ Added 'is_internal_only' column")
    
    # Identify internal-only operations
    # 1. Jobs/Schedulers
    is_job = df['op_uid'].astype(str).str.contains('job|cron|schedule|batch|queue', case=False, na=False)
    
    # 2. Webhooks (external callbacks, not user-initiated)
    is_webhook = df['op_uid'].astype(str).str.contains('webhook|callback', case=False, na=False)
    
    # 3. Internal monitoring
    is_monitoring = df['op_uid'].astype(str).str.contains('health|heartbeat|ping|metric', case=False, na=False)
    
    # 4. Backend-only (no surface_id or surface_id is empty)
    is_backend_only = df['surface_id'].isna() | (df['surface_id'] == '')
    
    # Combine
    internal_only = is_job | is_webhook | is_monitoring | is_backend_only
    
    # Mark
    df.loc[internal_only, 'is_internal_only'] = True
    
    # Count
    internal_count = internal_only.sum()
    external_count = len(df) - internal_count
    
    print(f"\n✅ Marked Operations:")
    print(f"   Internal-Only:  {internal_count}")
    print(f"   User-Facing:    {external_count}")
    
    # Breakdown by reason
    print(f"\n📋 Internal-Only Breakdown:")
    print(f"   Jobs/Schedulers: {is_job.sum()}")
    print(f"   Webhooks: {is_webhook.sum()}")
    print(f"   Monitoring: {is_monitoring.sum()}")
    print(f"   Backend-only (no surface): {is_backend_only.sum()}")
    
    # CONTROLPLANE internal-only
    cp_internal = df[(df['service_code'] == 'CONTROLPLANE') & (df['is_internal_only'] == True)]
    print(f"\n📊 CONTROLPLANE Internal-Only: {len(cp_internal)}")
    
    # Save
    df.to_csv(MASTER_OPS, index=False, encoding='utf-8-sig')
    print(f"\n💾 Saved: {MASTER_OPS.relative_to(REPO_ROOT)}")
    
    return {
        'total': len(df),
        'internal_only': int(internal_count),
        'user_facing': int(external_count),
        'cp_internal_only': len(cp_internal)
    }


def main():
    """Main execution"""
    print("="*80)
    print("TASK 6.2.4 - MARK INTERNAL-ONLY OPERATIONS")
    print("="*80)
    print("🎯 Goal: Mark internal-only operations")
    print(f"Timestamp: {datetime.now().isoformat()}")
    print("="*80)
    
    results = mark_internal_only_operations()
    
    # Summary
    print_section("TASK 6.2.4 SUMMARY")
    
    print(f"\n🎊 SUCCESS!")
    print(f"   Total Operations:       {results['total']}")
    print(f"   Internal-Only Marked:   {results['internal_only']}")
    print(f"   User-Facing:            {results['user_facing']}")
    print(f"   CONTROLPLANE Internal:  {results['cp_internal_only']}")
    
    print(f"\n✅ Next: Task 6.2.5 (Generate CONTROLPLANE report)")
    print("="*80)


if __name__ == "__main__":
    main()

