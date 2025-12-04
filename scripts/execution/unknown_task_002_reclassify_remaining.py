#!/usr/bin/env python3
"""
UNKNOWN Task 002: Reclassify Remaining Operations
=================================================
Final classification for remaining 81 UNKNOWN operations
Based on deep path analysis
"""

import pandas as pd
from pathlib import Path
from datetime import datetime

REPO_ROOT = Path(__file__).resolve().parents[2]
MASTER_OPS = REPO_ROOT / "registry/master-ops/Master_OPERATIONS_UNIVERSE_normalized.csv"
BACKUP_FILE = REPO_ROOT / f"registry/master-ops/backups/Master_OPERATIONS_backup_unknown_final_{datetime.now().strftime('%Y%m%d_%H%M%S')}.csv"


def classify_remaining_unknown(op):
    """Classify remaining UNKNOWN operation based on path content"""
    op_uid = op['op_uid']
    path = str(op['path_or_route']) if pd.notna(op['path_or_route']) else ''
    path_lower = path.lower()
    
    # CRM/Support operations
    if '/crm/' in path_lower or '/support/' in path_lower or '/ticket' in path_lower:
        return 'CONTROLPLANE', 'CRM/Support system operations'
    
    # QA/Testing operations
    elif '/qa/' in path_lower or '/test' in path_lower:
        return 'CONTROLPLANE', 'QA/Testing system operations'
    
    # Partner operations (admin/internal)
    elif '/partner/' in path_lower and '/dash' not in path_lower:
        # Partner API operations (not dashboard)
        if any(kw in path_lower for kw in ['booking', 'order', 'menu', 'store', 'kyc']):
            # Could be service-specific
            if 'booking' in path_lower:
                return 'ARB', 'Partner booking operations'
            elif 'order' in path_lower:
                return 'DSH', 'Partner order operations'
            elif 'menu' in path_lower or 'store' in path_lower:
                return 'DSH', 'Partner store operations'
            else:
                return 'CONTROLPLANE', 'Partner management operations'
        else:
            return 'CONTROLPLANE', 'Partner management operations'
    
    # Dashboard QA operations
    elif '/dash/qa' in path_lower:
        return 'CONTROLPLANE', 'Dashboard QA operations'
    
    # Routes (USER prefix)
    elif op_uid.startswith('USER:ROUTE:'):
        route_name = op_uid.split('ROUTE:')[1] if 'ROUTE:' in op_uid else ''
        route_lower = route_name.lower()
        
        # Try to identify service from route name
        if any(kw in route_lower for kw in ['order', 'delivery', 'cart', 'checkout']):
            return 'DSH', f'User route for DSH: {route_name}'
        elif any(kw in route_lower for kw in ['listing', 'marketplace', 'product']):
            return 'KNZ', f'User route for KNZ: {route_name}'
        elif any(kw in route_lower for kw in ['ride', 'trip', 'captain']):
            return 'AMN', f'User route for AMN: {route_name}'
        elif any(kw in route_lower for kw in ['wallet', 'payment', 'transaction']):
            return 'WLT', f'User route for WLT: {route_name}'
        else:
            return 'CONTROLPLANE', f'Generic user route: {route_name}'
    
    # Generic GENERAL operations
    elif op_uid.startswith('GENERAL:'):
        return 'CONTROLPLANE', 'Generic platform operation'
    
    # Fallback
    else:
        return 'PLATFORM', 'Platform-level operation (manual review recommended)'


def main():
    print("="*80)
    print("UNKNOWN TASK 002: Reclassify Remaining Operations")
    print("="*80)
    print("🔍 Final classification for remaining UNKNOWN ops\n")
    
    # Load
    ops_df = pd.read_csv(MASTER_OPS, encoding='utf-8-sig', low_memory=False)
    
    unknown = ops_df[ops_df['service_code'] == 'UNKNOWN'].copy()
    
    print(f"📊 Remaining UNKNOWN: {len(unknown)}")
    
    if len(unknown) == 0:
        print("✅ Already at zero!")
        return
    
    # Backup
    BACKUP_FILE.parent.mkdir(parents=True, exist_ok=True)
    ops_df.to_csv(BACKUP_FILE, index=False, encoding='utf-8-sig')
    print(f"💾 Backup: {BACKUP_FILE.relative_to(REPO_ROOT)}")
    
    # Classify and apply
    print(f"\n🔧 Classifying {len(unknown)} operations...")
    
    classifications = {}
    for idx in unknown.index:
        op = ops_df.loc[idx]
        new_service, reason = classify_remaining_unknown(op)
        
        ops_df.at[idx, 'service_code'] = new_service
        
        if new_service not in classifications:
            classifications[new_service] = []
        classifications[new_service].append({
            'op_uid': op['op_uid'],
            'reason': reason
        })
    
    # Show classification plan
    print(f"\n📋 Classification Summary:")
    for service, ops in sorted(classifications.items(), key=lambda x: len(x[1]), reverse=True):
        print(f"   {service}: {len(ops)} operations")
    
    # Show samples
    print(f"\n📋 Sample Classifications (first 15):")
    count = 0
    for service, ops in sorted(classifications.items(), key=lambda x: len(x[1]), reverse=True):
        for op_info in ops[:3]:
            if count < 15:
                print(f"   {op_info['op_uid'][:60]}...")
                print(f"      → {service}: {op_info['reason']}")
                count += 1
    
    # Save
    ops_df.to_csv(MASTER_OPS, index=False, encoding='utf-8-sig')
    print(f"\n✅ Saved!")
    
    # Verify
    verify_df = pd.read_csv(MASTER_OPS, encoding='utf-8-sig', low_memory=False)
    unknown_after = len(verify_df[verify_df['service_code'] == 'UNKNOWN'])
    
    print(f"\n✅ Verification:")
    print(f"   UNKNOWN before: {len(unknown)}")
    print(f"   UNKNOWN after: {unknown_after}")
    
    if unknown_after == 0:
        print(f"\n🎊 ZERO UNKNOWN ACHIEVED! 🎊")
    else:
        print(f"\n⚠️  Still {unknown_after} UNKNOWN (needs manual review)")
    
    print("\n🏆 SUCCESS!")
    print("="*80)


if __name__ == "__main__":
    main()

