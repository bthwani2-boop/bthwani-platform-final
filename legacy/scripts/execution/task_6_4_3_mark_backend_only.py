#!/usr/bin/env python3
"""
Task 6.4.3 - Mark Backend-Only Operations
==========================================
Goal: Add 'requires_trace' column and mark backend-only operations

Logic:
- requires_trace = TRUE (default, for user-facing)
- requires_trace = FALSE (for pure backend, jobs, webhooks)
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


def mark_backend_only_operations():
    """Mark operations that don't require traces"""
    print_section("MARKING BACKEND-ONLY OPERATIONS")
    
    # Load
    df = pd.read_csv(MASTER_OPS, encoding='utf-8-sig', low_memory=False)
    print(f"\n📊 Total Operations: {len(df)}")
    
    # Add column if not exists
    if 'requires_trace' not in df.columns:
        df['requires_trace'] = True  # Default
        print(f"✅ Added 'requires_trace' column")
    
    # Mark as requires_trace = FALSE for:
    # 1. No surface_id (pure backend)
    no_surface = df['surface_id'].isna() | (df['surface_id'] == '')
    
    # 2. Internal-only operations
    is_internal = df.get('is_internal_only', False) == True
    
    # 3. Jobs/Webhooks
    is_job_webhook = df['op_uid'].astype(str).str.contains(
        'job|cron|webhook|callback|batch|queue', 
        case=False, na=False
    )
    
    # Combine
    backend_only = no_surface | is_internal | is_job_webhook
    
    # Mark
    df.loc[backend_only, 'requires_trace'] = False
    
    # Count
    requires_trace_count = len(df[df['requires_trace'] == True])
    no_trace_needed_count = len(df[df['requires_trace'] == False])
    
    print(f"\n✅ Marked Operations:")
    print(f"   Requires Trace (user-facing):  {requires_trace_count}")
    print(f"   No Trace Needed (backend):     {no_trace_needed_count}")
    
    # Breakdown
    print(f"\n📋 Backend-Only Breakdown:")
    print(f"   No surface_id: {no_surface.sum()}")
    print(f"   Internal-only: {is_internal.sum()}")
    print(f"   Jobs/Webhooks: {is_job_webhook.sum()}")
    
    # Save
    df.to_csv(MASTER_OPS, index=False, encoding='utf-8-sig')
    print(f"\n💾 Saved: {MASTER_OPS.relative_to(REPO_ROOT)}")
    
    return {
        'total': len(df),
        'requires_trace': requires_trace_count,
        'no_trace_needed': no_trace_needed_count
    }


def main():
    """Main execution"""
    print("="*80)
    print("TASK 6.4.3 - MARK BACKEND-ONLY OPERATIONS")
    print("="*80)
    print(f"Timestamp: {datetime.now().isoformat()}")
    print("="*80)
    
    results = mark_backend_only_operations()
    
    # Summary
    print_section("TASK 6.4.3 SUMMARY")
    
    print(f"\n🎊 SUCCESS!")
    print(f"   Total Operations: {results['total']}")
    print(f"   Requires Trace: {results['requires_trace']}")
    print(f"   No Trace Needed: {results['no_trace_needed']}")
    
    print(f"\n✅ Next: Task 6.4.4 (Generate trace coverage report)")
    
    print("="*80)


if __name__ == "__main__":
    main()

