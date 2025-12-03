#!/usr/bin/env python3
"""
WLT Task 002: Refine Surface IDs
================================
Refine surface_id from generic "USER" to specific surfaces.
"""

import pandas as pd
from pathlib import Path
from datetime import datetime

# Configuration
REPO_ROOT = Path(__file__).resolve().parents[2]
MASTER_OPS = REPO_ROOT / "registry/master-ops/Master_OPERATIONS_UNIVERSE_normalized.csv"
BACKUP_FILE = REPO_ROOT / f"registry/master-ops/backups/Master_OPERATIONS_UNIVERSE_normalized_backup_wlt2_{datetime.now().strftime('%Y%m%d_%H%M%S')}.csv"
SERVICE_CODE = "WLT"


def determine_surface_id(path):
    """Determine surface based on path"""
    path_lower = path.lower()
    
    # Admin/Control Plane operations
    if '/admin/' in path_lower or '/services/' in path_lower:
        return 'DASH-ADMIN'
    
    # Partner operations
    if '/partner/' in path_lower or '/portal/' in path_lower:
        return 'APP-PARTNER'
    
    # WebApp operations
    if '/webapp/' in path_lower:
        return 'WEBAPP'
    
    # Earnings/Payout operations (Captain)
    if '/earnings' in path_lower or '/payout' in path_lower or '/settlements' in path_lower:
        return 'APP-CAPTAIN'
    
    # Default to APP-USER
    return 'APP-USER'


def main():
    """Refine surface IDs"""
    print("="*80)
    print("WLT TASK 002: Refine Surface IDs")
    print("="*80)
    
    # Load
    print("\n📥 Loading data...")
    df = pd.read_csv(MASTER_OPS, encoding='utf-8-sig', low_memory=False)
    
    # Find WLT with USER surface
    wlt_user = df[
        (df['service_code'] == SERVICE_CODE) &
        (df['surface_id'] == 'USER')
    ].copy()
    
    print(f"Found {len(wlt_user)} WLT operations with USER surface")
    
    if len(wlt_user) == 0:
        print("✅ No operations need refinement!")
        return
    
    # Backup
    BACKUP_FILE.parent.mkdir(parents=True, exist_ok=True)
    df.to_csv(BACKUP_FILE, index=False, encoding='utf-8-sig')
    
    # Refine
    print(f"\n🔧 Refining surface_ids...")
    for idx in wlt_user.index:
        path = df.at[idx, 'path_or_route']
        new_surface = determine_surface_id(path)
        if new_surface != 'USER':
            df.at[idx, 'surface_id'] = new_surface
    
    # Save
    df.to_csv(MASTER_OPS, index=False, encoding='utf-8-sig')
    print(f"✅ Saved!")
    
    # Verify
    wlt_ops = df[df['service_code'] == SERVICE_CODE]
    surface_counts = wlt_ops['surface_id'].value_counts()
    print(f"\n✅ By Surface:")
    for surface, count in surface_counts.items():
        print(f"   {surface}: {count}")
    
    print("\n🏆 SUCCESS!")
    print("="*80)


if __name__ == "__main__":
    main()

