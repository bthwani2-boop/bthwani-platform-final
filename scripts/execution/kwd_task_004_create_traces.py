#!/usr/bin/env python3
"""
KWD Task 004: Create Traces for KWD Operations
==============================================
Create traces for untraced KWD operations.
"""

import pandas as pd
from pathlib import Path
from datetime import datetime

# Configuration
REPO_ROOT = Path(__file__).resolve().parents[2]
MASTER_OPS = REPO_ROOT / "registry/master-ops/Master_OPERATIONS_UNIVERSE_normalized.csv"
MASTER_SCREENS = REPO_ROOT / "registry/master-ops/Master_SCREENS_CATALOG.csv"
MASTER_TRACE = REPO_ROOT / "registry/master-ops/Master_TRACEABILITY.csv"
SERVICE_CODE = "KWD"


def load_data():
    """Load operations, screens, and traces"""
    print("\n📥 Loading data...")
    
    ops_df = pd.read_csv(MASTER_OPS, encoding='utf-8-sig', low_memory=False)
    screens_df = pd.read_csv(MASTER_SCREENS, encoding='utf-8-sig', low_memory=False)
    trace_df = pd.read_csv(MASTER_TRACE, encoding='utf-8-sig', low_memory=False)
    
    kwd_ops = ops_df[ops_df['service_code'] == SERVICE_CODE].copy()
    
    service_col = 'RelatedService' if 'RelatedService' in screens_df.columns else 'service_code'
    kwd_screens = screens_df[screens_df[service_col] == SERVICE_CODE].copy() if service_col in screens_df.columns else pd.DataFrame()
    
    trace_ops_col = 'OperationId' if 'OperationId' in trace_df.columns else 'op_uid'
    kwd_traces = trace_df[trace_df[trace_ops_col].astype(str).str.startswith('KWD:')].copy()
    
    print(f"✅ KWD Operations: {len(kwd_ops)}")
    print(f"✅ KWD Screens: {len(kwd_screens)}")
    print(f"✅ Existing KWD Traces: {len(kwd_traces)}")
    
    return kwd_ops, kwd_screens, trace_df, kwd_traces


def identify_untraced_operations(kwd_ops, kwd_traces):
    """Identify operations without traces"""
    print("\n🔍 Identifying untraced operations...")
    
    trace_ops_col = 'OperationId' if 'OperationId' in kwd_traces.columns else 'op_uid'
    traced_ops = set(kwd_traces[trace_ops_col].dropna().astype(str)) if len(kwd_traces) > 0 else set()
    all_ops = set(kwd_ops['op_uid'].dropna().astype(str))
    
    untraced_ops = all_ops - traced_ops
    
    print(f"  Traced: {len(traced_ops)}")
    print(f"  Untraced: {len(untraced_ops)}")
    
    return untraced_ops


def map_operation_to_screen(op, kwd_screens):
    """Map an operation to appropriate screen(s)"""
    path = op['path_or_route']
    method = op['http_method']
    surface = op['surface_id']
    
    # Default screen mapping logic
    screen_mappings = []
    
    # Extract screen ID column name
    screen_id_col = 'ScreenId' if 'ScreenId' in kwd_screens.columns else 'screen_id'
    surface_col = 'SurfaceId' if 'SurfaceId' in kwd_screens.columns else 'surface_id'
    
    if len(kwd_screens) == 0:
        # No screens available, create generic screen ID
        if 'admin' in path.lower():
            screen_id = 'KWD-ADMIN-DASHBOARD'
            surface_id = 'DASH-ADMIN'
        elif 'support' in path.lower():
            screen_id = 'KWD-SUPPORT-CONSOLE'
            surface_id = 'DASH-SUPPORT'
        elif 'search' in path.lower():
            screen_id = 'KWD-SEARCH'
            surface_id = surface if pd.notna(surface) else 'APP-USER'
        elif 'application' in path.lower():
            screen_id = 'KWD-APPLICATIONS'
            surface_id = surface if pd.notna(surface) else 'APP-USER'
        elif 'favorite' in path.lower():
            screen_id = 'KWD-FAVORITES'
            surface_id = surface if pd.notna(surface) else 'APP-USER'
        else:
            screen_id = 'KWD-HOME'
            surface_id = surface if pd.notna(surface) else 'APP-USER'
        
        screen_mappings.append((screen_id, surface_id))
    else:
        # Match with existing screens
        # Try to find screens matching the surface
        if surface_col in kwd_screens.columns and pd.notna(surface):
            matching_screens = kwd_screens[kwd_screens[surface_col] == surface]
        else:
            matching_screens = kwd_screens
        
        if len(matching_screens) > 0:
            # Use first matching screen
            screen_id = matching_screens.iloc[0][screen_id_col]
            surface_id = matching_screens.iloc[0][surface_col] if surface_col in matching_screens.columns else surface
            screen_mappings.append((screen_id, surface_id if pd.notna(surface_id) else 'APP-USER'))
        else:
            # Fallback to first available screen
            if len(kwd_screens) > 0:
                screen_id = kwd_screens.iloc[0][screen_id_col]
                surface_id = kwd_screens.iloc[0][surface_col] if surface_col in kwd_screens.columns else surface
                screen_mappings.append((screen_id, surface_id if pd.notna(surface_id) else 'APP-USER'))
            else:
                # Generic fallback
                screen_id = 'KWD-HOME'
                surface_id = surface if pd.notna(surface) else 'APP-USER'
                screen_mappings.append((screen_id, surface_id))
    
    return screen_mappings


def create_traces(kwd_ops, kwd_screens, trace_df, untraced_ops):
    """Create traces for untraced operations"""
    print("\n📝 Creating traces for untraced operations...")
    
    # Get column names from trace_df
    trace_ops_col = 'OperationId' if 'OperationId' in trace_df.columns else 'op_uid'
    trace_screen_col = 'ScreenId' if 'ScreenId' in trace_df.columns else 'screen_id'
    trace_surface_col = 'SurfaceId' if 'SurfaceId' in trace_df.columns else 'surface_id'
    
    # Create new traces for untraced operations
    new_traces = []
    for op_uid in untraced_ops:
        # Find the operation in kwd_ops
        op_row = kwd_ops[kwd_ops['op_uid'] == op_uid]
        if len(op_row) == 0:
            continue
        
        op = op_row.iloc[0]
        
        # Get screen mappings
        screen_mappings = map_operation_to_screen(op, kwd_screens)
        
        for screen_id, surface_id in screen_mappings:
            trace = {
                trace_ops_col: op_uid,
                trace_screen_col: screen_id,
                trace_surface_col: surface_id,
                'RelatedService': SERVICE_CODE,
                'TraceType': 'operation-to-screen',
                'Priority': 'normal',
                'Status': 'active',
                'CreatedAt': datetime.now().isoformat(),
                'UpdatedAt': datetime.now().isoformat()
            }
            new_traces.append(trace)
            print(f"  Created trace: {op_uid} → {screen_id} ({surface_id})")
    
    # Add new traces
    if len(new_traces) > 0:
        new_traces_df = pd.DataFrame(new_traces)
        trace_df = pd.concat([trace_df, new_traces_df], ignore_index=True)
        print(f"\n✅ Created {len(new_traces)} new traces")
    else:
        print(f"\n⚠️  No new traces created")
    
    return trace_df, len(new_traces)


def main():
    """Main execution"""
    print("="*80)
    print("KWD TASK 004: Create Traces for KWD Operations")
    print("="*80)
    
    # Load data
    kwd_ops, kwd_screens, trace_df, kwd_traces = load_data()
    
    # Identify untraced operations
    untraced_ops = identify_untraced_operations(kwd_ops, kwd_traces)
    
    if len(untraced_ops) == 0:
        print("\n✅ All operations already traced!")
        print("="*80)
        return
    
    # Create traces
    updated_trace_df, new_count = create_traces(kwd_ops, kwd_screens, trace_df, untraced_ops)
    
    # Save
    print(f"\n💾 Saving traces...")
    updated_trace_df.to_csv(MASTER_TRACE, index=False, encoding='utf-8-sig')
    print(f"✅ Saved: {MASTER_TRACE.relative_to(REPO_ROOT)}")
    
    # Verification
    print("\n✅ Verification:")
    verify_df = pd.read_csv(MASTER_TRACE, encoding='utf-8-sig', low_memory=False)
    trace_ops_col = 'OperationId' if 'OperationId' in verify_df.columns else 'op_uid'
    kwd_traces_verify = verify_df[verify_df[trace_ops_col].astype(str).str.startswith('KWD:')]
    
    traced_ops_verify = set(kwd_traces_verify[trace_ops_col].dropna().astype(str))
    all_ops = set(kwd_ops['op_uid'].dropna().astype(str))
    untraced_verify = all_ops - traced_ops_verify
    
    print(f"  Total KWD operations: {len(kwd_ops)}")
    print(f"  Traced operations: {len(traced_ops_verify)}")
    print(f"  Untraced operations: {len(untraced_verify)}")
    print(f"  Trace coverage: {len(traced_ops_verify) / len(all_ops) * 100:.1f}%")
    
    if len(untraced_verify) == 0:
        print("\n🏆 SUCCESS - 100% trace coverage achieved!")
    else:
        print(f"\n⚠️  WARNING - {len(untraced_verify)} operations still untraced")
        if len(untraced_verify) <= 5:
            print(f"   Untraced: {list(untraced_verify)}")
    
    print("\n" + "="*80)
    print(f"Task 004 Complete!")
    print(f"Created: {new_count} traces")
    print(f"Coverage: {len(traced_ops_verify)}/{len(all_ops)} ({len(traced_ops_verify) / len(all_ops) * 100:.1f}%)")
    print("="*80)


if __name__ == "__main__":
    main()

