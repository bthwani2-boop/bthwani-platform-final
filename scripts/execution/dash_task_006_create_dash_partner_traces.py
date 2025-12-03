#!/usr/bin/env python3
"""
Dashboard Task 006: Create DASH-PARTNER Traces
==============================================
Create traces for 69 DASH-PARTNER operations
"""

import pandas as pd
from pathlib import Path
from datetime import datetime

REPO_ROOT = Path(__file__).resolve().parents[2]
MASTER_OPS = REPO_ROOT / "registry/master-ops/Master_OPERATIONS_UNIVERSE_normalized.csv"
MASTER_TRACE = REPO_ROOT / "registry/master-ops/Master_TRACEABILITY.csv"
MASTER_SCREENS = REPO_ROOT / "registry/master-ops/Master_SCREENS_CATALOG.csv"
BACKUP_FILE = REPO_ROOT / f"registry/master-ops/backups/Master_TRACEABILITY_backup_dash_partner_{datetime.now().strftime('%Y%m%d_%H%M%S')}.csv"


def infer_screen_from_partner_path(path):
    """Infer DASH-PARTNER screen from path"""
    path_str = str(path).lower()
    
    if 'availability' in path_str:
        return 'DASH_PARTNER_AVAILABILITY'
    elif 'chat' in path_str:
        if 'message' in path_str:
            return 'DASH_PARTNER_CHAT_MESSAGES'
        return 'DASH_PARTNER_CHAT_THREADS'
    elif 'coupon' in path_str:
        return 'DASH_PARTNER_COUPONS'
    elif 'overview' in path_str or 'dashboard' in path_str:
        return 'DASH_PARTNER_DASHBOARD'
    elif 'delivery' in path_str:
        return 'DASH_PARTNER_DELIVERY'
    elif 'hour' in path_str:
        return 'DASH_PARTNER_HOURS'
    elif 'inventory' in path_str:
        return 'DASH_PARTNER_INVENTORY'
    elif 'menu' in path_str:
        if 'item' in path_str:
            if '/items/' in path_str:
                return 'DASH_PARTNER_ITEM_DETAIL'
            return 'DASH_PARTNER_MENU_ITEMS'
        return 'DASH_PARTNER_MENUS'
    elif 'order' in path_str:
        if 'accept' in path_str:
            return 'DASH_PARTNER_ORDER_ACCEPT'
        elif 'reject' in path_str:
            return 'DASH_PARTNER_ORDER_REJECT'
        elif 'ready' in path_str:
            return 'DASH_PARTNER_ORDER_READY'
        elif '/orders/' in path_str:
            return 'DASH_PARTNER_ORDER_DETAIL'
        return 'DASH_PARTNER_ORDERS_LIST'
    elif 'settlement' in path_str:
        if '/settlements/' in path_str:
            return 'DASH_PARTNER_SETTLEMENT_DETAIL'
        elif 'request' in path_str:
            return 'DASH_PARTNER_SETTLEMENT_REQUESTS'
        return 'DASH_PARTNER_SETTLEMENTS'
    elif 'store' in path_str:
        if '/stores/' in path_str and not any(x in path_str for x in ['menu', 'order', 'delivery', 'hour', 'availability', 'coupon', 'pricing', 'promotion', 'inventory']):
            return 'DASH_PARTNER_STORE_DETAIL'
        return 'DASH_PARTNER_STORES_LIST'
    elif 'pricing' in path_str:
        return 'DASH_PARTNER_PRICING'
    elif 'promotion' in path_str:
        return 'DASH_PARTNER_PROMOTIONS'
    elif 'ticket' in path_str or 'support' in path_str:
        if '/tickets/' in path_str:
            return 'DASH_PARTNER_SUPPORT_TICKET_DETAIL'
        elif 'create' in path_str:
            return 'DASH_PARTNER_SUPPORT_TICKET_CREATE'
        return 'DASH_PARTNER_SUPPORT_TICKETS'
    elif 'onboarding' in path_str:
        if 'document' in path_str:
            return 'DASH_PARTNER_ONBOARDING_DOCUMENTS'
        return 'DASH_PARTNER_ONBOARDING_HISTORY'
    elif 'media' in path_str:
        return 'DASH_PARTNER_MEDIA'
    
    return 'DASH_PARTNER_GENERAL'


def main():
    print("="*80)
    print("DASHBOARD TASK 006: Create DASH-PARTNER Traces")
    print("="*80)
    
    # Load
    ops_df = pd.read_csv(MASTER_OPS, encoding='utf-8-sig', low_memory=False)
    trace_df = pd.read_csv(MASTER_TRACE, encoding='utf-8-sig', low_memory=False)
    
    # Get DASH-PARTNER operations
    dash_partner_ops = ops_df[ops_df['surface_id'] == 'DASH-PARTNER']
    
    # Find existing traces
    trace_col = 'OperationId' if 'OperationId' in trace_df.columns else 'op_uid'
    existing_traces = set(trace_df[trace_col].astype(str))
    
    # Missing traces
    missing_traces = dash_partner_ops[~dash_partner_ops['op_uid'].isin(existing_traces)]
    
    print(f"\n📊 DASH-PARTNER operations: {len(dash_partner_ops)}")
    print(f"📊 Missing traces: {len(missing_traces)}")
    
    if len(missing_traces) == 0:
        print("✅ All DASH-PARTNER operations have traces!")
        return
    
    # Backup
    BACKUP_FILE.parent.mkdir(parents=True, exist_ok=True)
    trace_df.to_csv(BACKUP_FILE, index=False, encoding='utf-8-sig')
    print(f"💾 Backup: {BACKUP_FILE.relative_to(REPO_ROOT)}")
    
    # Create traces
    print(f"\n🔧 Creating traces...")
    
    new_traces = []
    for idx, op in missing_traces.iterrows():
        op_uid = op['op_uid']
        path = op['path_or_route'] if pd.notna(op['path_or_route']) else ''
        service = op['service_code']
        
        screen = infer_screen_from_partner_path(path)
        
        trace_entry = {
            'OperationId': op_uid,
            'ScreenId': screen,
            'SurfaceId': 'DASH-PARTNER',
            'service_code': service,
            'Scenario': 'Partner Dashboard Management',
            'UserRole': 'PARTNER-ADMIN',
            'IsActive': 'true',
            'Notes': 'Partner dashboard internal operation'
        }
        
        new_traces.append(trace_entry)
        
        if len(new_traces) <= 15:
            print(f"   {op_uid[:55]}... → {screen}")
    
    if len(new_traces) > 15:
        print(f"   ... ({len(new_traces)} total)")
    
    # Create dataframe
    new_df = pd.DataFrame(new_traces)
    
    # Align columns
    for col in trace_df.columns:
        if col not in new_df.columns:
            new_df[col] = ''
    
    new_df = new_df[trace_df.columns]
    
    # Append
    updated_trace = pd.concat([trace_df, new_df], ignore_index=True)
    updated_trace.to_csv(MASTER_TRACE, index=False, encoding='utf-8-sig')
    
    print(f"\n✅ Saved!")
    
    # Verify
    verify_df = pd.read_csv(MASTER_TRACE, encoding='utf-8-sig', low_memory=False)
    traced = set(verify_df[trace_col].astype(str)) & set(dash_partner_ops['op_uid'].astype(str))
    
    print(f"\n✅ Verification:")
    print(f"   DASH-PARTNER traced: {len(traced)}/{len(dash_partner_ops)} ({len(traced)/len(dash_partner_ops)*100:.0f}%)")
    
    print("\n🏆 SUCCESS!")
    print("="*80)


if __name__ == "__main__":
    main()

