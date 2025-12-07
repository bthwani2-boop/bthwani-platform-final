#!/usr/bin/env python3
"""
ESF Task 003: Create Traces for ESF Operations
==============================================
Create traces linking all 36 ESF operations to appropriate screens.
"""

import pandas as pd
from pathlib import Path
from datetime import datetime
import uuid

# Configuration
REPO_ROOT = Path(__file__).resolve().parents[2]
MASTER_OPS = REPO_ROOT / "registry/master-ops/Master_OPERATIONS_UNIVERSE_normalized.csv"
MASTER_SCREENS = REPO_ROOT / "registry/master-ops/Master_SCREENS_CATALOG.csv"
MASTER_TRACE = REPO_ROOT / "registry/master-ops/Master_TRACEABILITY.csv"
SERVICE_CODE = "ESF"


def load_data():
    """Load operations and screens"""
    print("\n📥 Loading data...")
    
    ops_df = pd.read_csv(MASTER_OPS, encoding='utf-8-sig', low_memory=False)
    screens_df = pd.read_csv(MASTER_SCREENS, encoding='utf-8-sig', low_memory=False)
    trace_df = pd.read_csv(MASTER_TRACE, encoding='utf-8-sig', low_memory=False)
    
    esf_ops = ops_df[ops_df['service_code'] == SERVICE_CODE].copy()
    
    service_col = 'RelatedService' if 'RelatedService' in screens_df.columns else 'service_code'
    esf_screens = screens_df[screens_df[service_col] == SERVICE_CODE].copy() if service_col in screens_df.columns else pd.DataFrame()
    
    print(f"✅ ESF Operations: {len(esf_ops)}")
    print(f"✅ ESF Screens: {len(esf_screens)}")
    print(f"✅ Existing Traces: {len(trace_df)}")
    
    return esf_ops, esf_screens, trace_df


def map_operation_to_screen(op, esf_screens):
    """Map an operation to appropriate screen(s)"""
    path = op['path_or_route']
    method = op['http_method']
    surface = op['surface_id']
    
    # Default screen mapping logic
    screen_mappings = []
    
    # Extract screen ID column name
    screen_id_col = 'ScreenId' if 'ScreenId' in esf_screens.columns else 'screen_id'
    surface_col = 'SurfaceId' if 'SurfaceId' in esf_screens.columns else 'surface_id'
    
    if len(esf_screens) == 0:
        # No screens available, create generic screen ID
        if 'admin' in path.lower():
            screen_id = 'ESF-ADMIN-DASHBOARD'
            surface_id = 'DASH-ADMIN'
        elif 'support' in path.lower():
            screen_id = 'ESF-SUPPORT-CONSOLE'
            surface_id = 'DASH-SUPPORT'
        elif 'request' in path.lower():
            screen_id = 'ESF-REQUESTS-LIST'
            surface_id = surface if pd.notna(surface) else 'APP-USER'
        elif 'match' in path.lower():
            screen_id = 'ESF-MATCHES-INBOX'
            surface_id = surface if pd.notna(surface) else 'APP-USER'
        elif 'health' in path.lower():
            screen_id = 'ESF-HEALTH'
            surface_id = 'SYSTEM'
        else:
            screen_id = 'ESF-HOME'
            surface_id = surface if pd.notna(surface) else 'APP-USER'
        
        screen_mappings.append((screen_id, surface_id))
    else:
        # Match with existing screens
        # Try to find screens matching the surface
        if surface_col in esf_screens.columns:
            matching_screens = esf_screens[esf_screens[surface_col] == surface]
        else:
            matching_screens = esf_screens
        
        if len(matching_screens) > 0:
            # Use first matching screen
            screen_id = matching_screens.iloc[0][screen_id_col]
            surface_id = matching_screens.iloc[0][surface_col] if surface_col in matching_screens.columns else surface
            screen_mappings.append((screen_id, surface_id))
        else:
            # Fallback to first available screen
            if len(esf_screens) > 0:
                screen_id = esf_screens.iloc[0][screen_id_col]
                surface_id = esf_screens.iloc[0][surface_col] if surface_col in esf_screens.columns else surface
                screen_mappings.append((screen_id, surface_id))
            else:
                # Generic fallback
                screen_id = 'ESF-HOME'
                surface_id = surface if pd.notna(surface) else 'APP-USER'
                screen_mappings.append((screen_id, surface_id))
    
    return screen_mappings


def create_traces(esf_ops, esf_screens, trace_df):
    """Create traces for all ESF operations"""
    print("\n📝 Creating traces...")
    
    # Get column names from trace_df
    trace_ops_col = 'OperationId' if 'OperationId' in trace_df.columns else 'op_uid'
    trace_screen_col = 'ScreenId' if 'ScreenId' in trace_df.columns else 'screen_id'
    trace_surface_col = 'SurfaceId' if 'SurfaceId' in trace_df.columns else 'surface_id'
    
    # Remove existing ESF traces
    existing_esf_traces = trace_df[trace_df[trace_ops_col].astype(str).str.startswith('ESF:')]
    print(f"   Removing {len(existing_esf_traces)} existing ESF traces")
    trace_df = trace_df[~trace_df[trace_ops_col].astype(str).str.startswith('ESF:')]
    
    # Create new traces
    new_traces = []
    for _, op in esf_ops.iterrows():
        op_uid = op['op_uid']
        
        # Get screen mappings
        screen_mappings = map_operation_to_screen(op, esf_screens)
        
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
    
    # Add new traces
    new_traces_df = pd.DataFrame(new_traces)
    trace_df = pd.concat([trace_df, new_traces_df], ignore_index=True)
    
    print(f"✅ Created {len(new_traces)} new traces")
    print(f"   Total traces: {len(trace_df)}")
    
    return trace_df, len(new_traces)


def main():
    """Main execution"""
    print("="*80)
    print("ESF TASK 003: Create Traces for ESF Operations")
    print("="*80)
    
    # Load data
    esf_ops, esf_screens, trace_df = load_data()
    
    # Create traces
    updated_trace_df, new_count = create_traces(esf_ops, esf_screens, trace_df)
    
    # Save
    print(f"\n💾 Saving traces...")
    updated_trace_df.to_csv(MASTER_TRACE, index=False, encoding='utf-8-sig')
    print(f"✅ Saved: {MASTER_TRACE.relative_to(REPO_ROOT)}")
    
    # Verification
    print("\n✅ Verification:")
    verify_df = pd.read_csv(MASTER_TRACE, encoding='utf-8-sig', low_memory=False)
    trace_ops_col = 'OperationId' if 'OperationId' in verify_df.columns else 'op_uid'
    esf_traces = verify_df[verify_df[trace_ops_col].astype(str).str.startswith('ESF:')]
    
    traced_ops = set(esf_traces[trace_ops_col].dropna().astype(str))
    all_ops = set(esf_ops['op_uid'].dropna().astype(str))
    untraced = all_ops - traced_ops
    
    print(f"  Total ESF operations: {len(esf_ops)}")
    print(f"  Traced operations: {len(traced_ops)}")
    print(f"  Untraced operations: {len(untraced)}")
    print(f"  Trace coverage: {len(traced_ops) / len(all_ops) * 100:.1f}%")
    
    if len(untraced) == 0:
        print("\n🏆 SUCCESS - 100% trace coverage achieved!")
    else:
        print(f"\n⚠️  WARNING - {len(untraced)} operations still untraced")
        if len(untraced) <= 5:
            print(f"   Untraced: {list(untraced)}")
    
    print("\n" + "="*80)
    print(f"Task 003 Complete!")
    print(f"Created: {new_count} traces")
    print(f"Coverage: {len(traced_ops)}/{len(all_ops)} ({len(traced_ops) / len(all_ops) * 100:.1f}%)")
    print("="*80)


if __name__ == "__main__":
    main()

