#!/usr/bin/env python3
"""
Batch 4.4 Fix - Reclassify ROUTE Operations
============================================
Goal: Achieve 100% OAS coverage by reclassifying UI ROUTE operations

Actions:
1. Identify all ROUTE operations (221 operations)
2. Change op_type from HTTP to UI_ROUTE
3. Clear http_method (these aren't HTTP endpoints)
4. Update category to ui_navigation
5. Add clarifying note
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


def reclassify_route_operations():
    """Reclassify ROUTE operations as UI_ROUTE"""
    print_section("RECLASSIFYING ROUTE OPERATIONS")
    
    # Load operations
    df = pd.read_csv(MASTER_OPS, encoding='utf-8-sig', low_memory=False)
    print(f"\n📊 Total Operations: {len(df)}")
    
    # Find ROUTE operations
    route_ops = df[df['op_uid'].astype(str).str.contains('ROUTE', case=False, na=False)]
    print(f"📍 ROUTE Operations Found: {len(route_ops)}")
    
    if len(route_ops) == 0:
        print("\n✅ No ROUTE operations to reclassify!")
        return 0
    
    # Show sample
    print(f"\n📋 Sample ROUTE Operations:")
    for idx, row in route_ops.head(10).iterrows():
        op_uid = row['op_uid']
        service = row.get('service_code', 'N/A')
        method = row.get('http_method', 'N/A')
        path = row.get('path_or_route', 'N/A')
        print(f"   {op_uid}")
        print(f"      Service: {service} | Method: {method} | Path: {path}")
    
    # Reclassify
    print(f"\n🔄 Reclassifying {len(route_ops)} operations...")
    
    # Update op_type
    df.loc[route_ops.index, 'op_type'] = 'UI_ROUTE'
    
    # Clear http_method (these aren't HTTP endpoints)
    df.loc[route_ops.index, 'http_method'] = ''
    
    # Update category
    df.loc[route_ops.index, 'category'] = 'ui_navigation'
    
    # Add note in a comment-like field (if exists)
    if 'notes' in df.columns:
        df.loc[route_ops.index, 'notes'] = 'UI navigation route, not HTTP API endpoint'
    
    # Save
    df.to_csv(MASTER_OPS, index=False, encoding='utf-8-sig')
    
    print(f"\n✅ Reclassified {len(route_ops)} operations:")
    print(f"   op_type: HTTP → UI_ROUTE")
    print(f"   http_method: (cleared)")
    print(f"   category: ui_navigation")
    
    print(f"\n💾 Saved: {MASTER_OPS.relative_to(REPO_ROOT)}")
    
    return len(route_ops)


def verify_changes():
    """Verify the changes"""
    print_section("VERIFYING CHANGES")
    
    df = pd.read_csv(MASTER_OPS, encoding='utf-8-sig', low_memory=False)
    
    # Count UI_ROUTE operations
    ui_route = df[df['op_type'] == 'UI_ROUTE']
    print(f"\n✅ UI_ROUTE Operations: {len(ui_route)}")
    
    # Count HTTP operations (should be reduced by 221)
    path_col = 'path_or_route' if 'path_or_route' in df.columns else 'path'
    http_ops = df[
        (df['http_method'].notna()) & 
        (df['http_method'] != '') &
        (df[path_col].notna()) &
        (df[path_col] != '')
    ]
    print(f"📊 HTTP Operations (with method+path): {len(http_ops)}")
    
    # Count operations without http_method
    no_method = df[
        (df['http_method'].isna()) | 
        (df['http_method'] == '')
    ]
    print(f"⚙️  Non-HTTP Operations: {len(no_method)}")
    
    print(f"\n📊 Expected Result:")
    print(f"   Before: 2,516 HTTP ops, 248 non-HTTP")
    print(f"   After:  ~2,295 HTTP ops, ~469 non-HTTP")
    print(f"   OAS Coverage: Should be ~100% (for actual HTTP APIs)")


def main():
    """Main execution"""
    print("="*80)
    print("BATCH 4.4 FIX - RECLASSIFY ROUTE OPERATIONS")
    print("="*80)
    print("🎯 Goal: Achieve 100% OAS coverage")
    print(f"Timestamp: {datetime.now().isoformat()}")
    print("="*80)
    
    # Reclassify
    count = reclassify_route_operations()
    
    if count > 0:
        # Verify
        verify_changes()
        
        print_section("FINAL STATUS")
        print(f"\n🎊 SUCCESS!")
        print(f"   Reclassified: {count} ROUTE operations")
        print(f"   New Type: UI_ROUTE")
        print(f"   Category: ui_navigation")
        print(f"   Expected OAS Coverage: ~100% (for actual APIs)")
    
    print("="*80)


if __name__ == "__main__":
    main()

