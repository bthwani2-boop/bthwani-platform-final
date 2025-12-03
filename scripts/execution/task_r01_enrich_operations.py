#!/usr/bin/env python3
"""
Task-R01: Enrich Master_OPERATIONS - fill surface_id and action_id
Safe to execute: YES
Risk: LOW
Estimated rows: ~587
"""

import pandas as pd
import sys
from pathlib import Path

def enrich_operations():
    """Enrich Master_OPERATIONS with surface_id and action_id from Master_TRACEABILITY"""
    
    print("=" * 60)
    print("Task-R01: Enrich Master_OPERATIONS")
    print("=" * 60)
    
    # Paths
    master_ops_path = Path("registry/master-ops/Master_OPERATIONS_UNIVERSE_normalized.csv")
    master_trace_path = Path("registry/master-ops/Master_TRACEABILITY.csv")
    
    if not master_ops_path.exists():
        print(f"❌ Error: {master_ops_path} not found")
        return False
    
    if not master_trace_path.exists():
        print(f"❌ Error: {master_trace_path} not found")
        return False
    
    print(f"📖 Reading {master_ops_path}...")
    try:
        df_ops = pd.read_csv(master_ops_path, encoding='utf-8-sig', comment='#')
    except:
        df_ops = pd.read_csv(master_ops_path, encoding='latin1', comment='#')
    
    print(f"   Total operations: {len(df_ops)}")
    
    # Count empty surface_id and action_id
    empty_surface = df_ops['surface_id'].isna() | (df_ops['surface_id'] == '')
    empty_action = df_ops['action_id'].isna() | (df_ops['action_id'] == '')
    
    print(f"   Empty surface_id: {empty_surface.sum()}")
    print(f"   Empty action_id: {empty_action.sum()}")
    
    if empty_surface.sum() == 0 and empty_action.sum() == 0:
        print("✅ All operations already have surface_id and action_id!")
        return True
    
    print(f"\n📖 Reading {master_trace_path}...")
    try:
        df_trace = pd.read_csv(master_trace_path, encoding='utf-8-sig', comment='#')
    except:
        df_trace = pd.read_csv(master_trace_path, encoding='latin1', comment='#')
    
    print(f"   Total traces: {len(df_trace)}")
    
    # Create mapping from OperationId to surface/screen
    if 'OperationId' in df_trace.columns and 'surfaceId' in df_trace.columns:
        # Group by OperationId and take the first valid surface_id
        trace_mapping = df_trace.groupby('OperationId').first().reset_index()
        trace_dict = dict(zip(trace_mapping['OperationId'], trace_mapping['surfaceId']))
        
        print(f"   Created mapping for {len(trace_dict)} operations")
    else:
        print("⚠️  Warning: Expected columns not found in Master_TRACEABILITY")
        trace_dict = {}
    
    # Enrich surface_id
    enriched_count = 0
    for idx, row in df_ops.iterrows():
        if pd.isna(row['surface_id']) or row['surface_id'] == '':
            # Try to get from trace_key or op_uid
            op_key = row.get('trace_key') or row.get('op_uid') or row.get('operation_key')
            if op_key and op_key in trace_dict:
                df_ops.at[idx, 'surface_id'] = trace_dict[op_key]
                enriched_count += 1
    
    print(f"\n✅ Enriched {enriched_count} operations with surface_id")
    
    # For action_id, we can derive from operation_key or path
    # This is a simple heuristic - you may need to adjust
    action_enriched = 0
    for idx, row in df_ops.iterrows():
        if pd.isna(row['action_id']) or row['action_id'] == '':
            # Derive action_id from path (e.g., /api/users/:id/profile → user_profile_view)
            path = row.get('path_or_route', '')
            method = row.get('http_method', '')
            
            # Skip if path or method is NaN
            if pd.isna(path) or pd.isna(method) or not path or not method:
                continue
                
            # Simple heuristic: extract last path segment + method
            path_parts = str(path).strip('/').split('/')
            action_name = '_'.join([p for p in path_parts[-2:] if ':' not in p])
            action_id = f"{str(method).lower()}_{action_name}"
            df_ops.at[idx, 'action_id'] = action_id
            action_enriched += 1
    
    print(f"✅ Enriched {action_enriched} operations with action_id (heuristic)")
    
    # Save
    output_path = master_ops_path
    print(f"\n💾 Saving to {output_path}...")
    df_ops.to_csv(output_path, index=False, encoding='utf-8-sig')
    
    print("\n" + "=" * 60)
    print("✅ Task-R01 COMPLETE")
    print("=" * 60)
    print(f"Total enriched: {enriched_count + action_enriched} cells")
    
    return True

if __name__ == "__main__":
    try:
        success = enrich_operations()
        sys.exit(0 if success else 1)
    except Exception as e:
        print(f"❌ Error: {e}")
        import traceback
        traceback.print_exc()
        sys.exit(1)

