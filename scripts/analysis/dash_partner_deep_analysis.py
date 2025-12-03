#!/usr/bin/env python3
"""
DASH-PARTNER Deep Analysis
==========================
⚠️ CRITICAL FIX: DASH-PARTNER is internal dashboard (not external portal)
Must have operations linked!
"""

import pandas as pd
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parents[2]

MASTER_OPS = REPO_ROOT / "registry/master-ops/Master_OPERATIONS_UNIVERSE_normalized.csv"
MASTER_SCREENS = REPO_ROOT / "registry/master-ops/Master_SCREENS_CATALOG.csv"
MASTER_TRACE = REPO_ROOT / "registry/master-ops/Master_TRACEABILITY.csv"


def main():
    print("="*80)
    print("DASH-PARTNER DEEP ANALYSIS - CRITICAL FIX")
    print("="*80)
    print("⚠️  DASH-PARTNER = Internal Partner Dashboard (NOT external portal)")
    print("="*80)
    
    # Load
    ops_df = pd.read_csv(MASTER_OPS, encoding='utf-8-sig', low_memory=False)
    screens_df = pd.read_csv(MASTER_SCREENS, encoding='utf-8-sig', low_memory=False)
    trace_df = pd.read_csv(MASTER_TRACE, encoding='utf-8-sig', low_memory=False)
    
    # 1. Check DASH-PARTNER screens
    surface_col = 'SurfaceId' if 'SurfaceId' in screens_df.columns else 'surface_id'
    dash_partner_screens = screens_df[screens_df[surface_col] == 'DASH-PARTNER']
    
    print(f"\n📊 DASH-PARTNER Screens: {len(dash_partner_screens)}")
    
    if len(dash_partner_screens) > 0:
        print(f"\n📋 DASH-PARTNER Screen List:")
        screen_id_col = 'ScreenId' if 'ScreenId' in dash_partner_screens.columns else 'screen_id'
        title_col = 'ScreenTitle' if 'ScreenTitle' in dash_partner_screens.columns else 'screen_title'
        
        for idx, screen in dash_partner_screens.head(15).iterrows():
            screen_id = screen[screen_id_col] if screen_id_col in screen.index else ''
            screen_title = screen[title_col] if title_col in screen.index else ''
            print(f"   {screen_id}: {screen_title}")
        
        if len(dash_partner_screens) > 15:
            print(f"   ... ({len(dash_partner_screens)} total)")
    
    # 2. Check operations with surface_id = DASH-PARTNER
    dash_partner_ops_by_surface = ops_df[ops_df['surface_id'] == 'DASH-PARTNER']
    
    print(f"\n📊 Operations with surface_id='DASH-PARTNER': {len(dash_partner_ops_by_surface)}")
    
    # 3. Find partner-related operations that SHOULD be DASH-PARTNER
    print(f"\n🔍 Searching for Partner-related operations...")
    
    # Operations that likely belong to DASH-PARTNER
    partner_keywords = [
        'partner', 'merchant', 'vendor', 'seller', 'store',
        'shop', 'restaurant', 'business'
    ]
    
    potential_ops = []
    
    for keyword in partner_keywords:
        # In path
        path_matches = ops_df[
            ops_df['path_or_route'].astype(str).str.contains(keyword, na=False, case=False)
        ]
        potential_ops.append(path_matches)
        
        # In op_uid
        uid_matches = ops_df[
            ops_df['op_uid'].astype(str).str.contains(keyword, na=False, case=False)
        ]
        potential_ops.append(uid_matches)
    
    partner_related = pd.concat(potential_ops).drop_duplicates()
    
    print(f"   Total partner-related operations: {len(partner_related)}")
    
    # Filter by likely dashboard operations (not APP-PARTNER, not WEB-PARTNER)
    dashboard_candidates = partner_related[
        ~partner_related['surface_id'].isin(['APP-PARTNER', 'WEB-PARTNER', 'PARTNER', 'USER', 'APP-USER'])
    ]
    
    # Also look for ADMIN or unassigned that are partner-related
    admin_partner_ops = partner_related[
        partner_related['surface_id'].isin(['ADMIN', 'DASH-ADMIN', ''])
    ]
    
    print(f"   Dashboard candidates: {len(dashboard_candidates)}")
    print(f"   ADMIN with partner context: {len(admin_partner_ops)}")
    
    # Show examples
    print(f"\n📋 Sample operations that might belong to DASH-PARTNER:")
    for idx, op in dashboard_candidates.head(20).iterrows():
        print(f"   {op['op_uid'][:70]}... [{op['surface_id']}]")
    
    # 4. Check services
    print(f"\n📊 Partner-related services:")
    partner_services = partner_related['service_code'].value_counts()
    for service, count in partner_services.items():
        print(f"   {service}: {count} ops")
    
    # 5. Recommendation
    print(f"\n" + "="*80)
    print("RECOMMENDATION")
    print("="*80)
    
    if len(dashboard_candidates) > 0:
        print(f"\n⚠️  CRITICAL: Found {len(dashboard_candidates)} operations that should likely be DASH-PARTNER!")
        print(f"\n📋 Action Required:")
        print(f"   1. Review {len(dashboard_candidates)} operations")
        print(f"   2. Reassign appropriate operations to DASH-PARTNER")
        print(f"   3. Create traces for DASH-PARTNER operations")
        print(f"   4. Verify DASH-PARTNER completeness")
    else:
        print(f"\nℹ️  No obvious partner dashboard operations found.")
        print(f"   DASH-PARTNER might be:")
        print(f"   - Planned but not implemented")
        print(f"   - Uses operations via service calls (not direct)")
        print(f"   - Client-side aggregation dashboard")
    
    print("\n" + "="*80)
    
    return {
        'dash_partner_screens': len(dash_partner_screens),
        'dash_partner_ops_current': len(dash_partner_ops_by_surface),
        'partner_related_total': len(partner_related),
        'dashboard_candidates': len(dashboard_candidates),
        'admin_partner_ops': len(admin_partner_ops)
    }


if __name__ == "__main__":
    main()

