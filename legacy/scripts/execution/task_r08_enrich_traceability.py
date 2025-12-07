#!/usr/bin/env python3
"""
Task R08: Enrich Master_TRACEABILITY.csv
Fill empty Method and Path columns using data from Master_OPERATIONS

SAFE EXECUTION:
- Only fills EMPTY columns (no overwriting existing data)
- Creates backup before modification
- Validates all changes
- Provides detailed logging
"""

import pandas as pd
from pathlib import Path
from datetime import datetime
import shutil

print("=" * 80)
print("🎯 TASK R08: ENRICH MASTER_TRACEABILITY")
print("=" * 80)
print()

# Paths
master_trace_path = Path("registry/master-ops/Master_TRACEABILITY.csv")
master_ops_path = Path("registry/master-ops/Master_OPERATIONS_UNIVERSE_normalized.csv")

# Backup paths
backup_dir = Path("legacy/backups/phase2")
backup_dir.mkdir(parents=True, exist_ok=True)
timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
backup_trace_path = backup_dir / f"Master_TRACEABILITY_before_r08_{timestamp}.csv"

print("📂 Loading files...")
print()

# Load files
df_trace = pd.read_csv(master_trace_path, encoding='utf-8-sig', comment='#')
df_ops = pd.read_csv(master_ops_path, encoding='utf-8-sig', comment='#')

print(f"✅ Loaded Master_TRACEABILITY: {len(df_trace):,} rows")
print(f"✅ Loaded Master_OPERATIONS: {len(df_ops):,} rows")
print()

# Create backup
print("💾 Creating backup...")
shutil.copy2(master_trace_path, backup_trace_path)
print(f"✅ Backup saved to: {backup_trace_path}")
print()

# Build a lookup dictionary from OPERATIONS for faster matching
print("🔧 Building operations lookup dictionary...")
ops_lookup = {}

for idx, op_row in df_ops.iterrows():
    # Create multiple possible keys for matching
    op_uid = op_row['op_uid']
    method = op_row['http_method']
    path = op_row['path_or_route']
    
    if pd.notna(op_uid) and pd.notna(method) and pd.notna(path):
        # Key 1: op_uid
        ops_lookup[op_uid] = {'method': method, 'path': path}
        
        # Key 2: lowercase op_uid
        ops_lookup[op_uid.lower()] = {'method': method, 'path': path}
        
        # Key 3: extract simple operation name from path
        # e.g., AMN:GET:/api/amn/trips -> amn_trips_list
        if ':' in op_uid:
            parts = op_uid.split(':')
            if len(parts) >= 3:
                service = parts[0]
                simple_path = parts[2].replace('/api/', '').replace('/', '_').replace('{', '').replace('}', '').replace('-', '_').strip('_')
                simple_key = f"{service.lower()}_{simple_path}".lower()
                ops_lookup[simple_key] = {'method': method, 'path': path}

print(f"✅ Built lookup dictionary with {len(ops_lookup):,} entries")
print()

# Find traces that need enrichment
print("🔍 Finding traces that need enrichment...")
traces_need_enrichment = df_trace[
    (df_trace['OperationId'].notna()) & 
    ((df_trace['Method'].isna()) | (df_trace['Path'].isna()))
].copy()

print(f"📊 Found {len(traces_need_enrichment):,} traces with OperationId but missing Method/Path")
print()

# Enrich traces
print("✨ Enriching traces...")
enriched_count = 0
skipped_count = 0
not_found_count = 0

for idx, trace_row in traces_need_enrichment.iterrows():
    operation_id = trace_row['OperationId']
    current_method = trace_row['Method']
    current_path = trace_row['Path']
    
    # Try to find matching operation
    matched_op = None
    
    # Strategy 1: Exact match on operation_id
    if operation_id in ops_lookup:
        matched_op = ops_lookup[operation_id]
    
    # Strategy 2: Lowercase match
    elif operation_id.lower() in ops_lookup:
        matched_op = ops_lookup[operation_id.lower()]
    
    # Strategy 3: Try to find in ops by substring matching
    else:
        for key, value in ops_lookup.items():
            if operation_id.lower() in key.lower():
                matched_op = value
                break
    
    # If found, enrich ONLY if current values are empty
    if matched_op:
        changed = False
        
        # Fill Method only if empty
        if pd.isna(current_method) and matched_op['method']:
            df_trace.at[idx, 'Method'] = matched_op['method']
            changed = True
        
        # Fill Path only if empty
        if pd.isna(current_path) and matched_op['path']:
            df_trace.at[idx, 'Path'] = matched_op['path']
            changed = True
        
        if changed:
            enriched_count += 1
        else:
            skipped_count += 1
    else:
        not_found_count += 1

print(f"   ✅ Enriched: {enriched_count:,} traces")
print(f"   ⏭️  Skipped (already has data): {skipped_count:,} traces")
print(f"   ⚠️  Not found in OPERATIONS: {not_found_count:,} traces")
print()

# Validation
print("🔍 Validating changes...")
print()

# Check: No overwrites of existing data
original_df = pd.read_csv(backup_trace_path, encoding='utf-8-sig', comment='#')
overwrites = 0
for idx in traces_need_enrichment.index:
    orig_method = original_df.at[idx, 'Method']
    orig_path = original_df.at[idx, 'Path']
    new_method = df_trace.at[idx, 'Method']
    new_path = df_trace.at[idx, 'Path']
    
    # Check if we overwrote existing non-empty data
    if pd.notna(orig_method) and orig_method != new_method:
        overwrites += 1
        print(f"   ⚠️  WARNING: Overwrote Method at row {idx}: {orig_method} -> {new_method}")
    
    if pd.notna(orig_path) and orig_path != new_path:
        overwrites += 1
        print(f"   ⚠️  WARNING: Overwrote Path at row {idx}: {orig_path} -> {new_path}")

if overwrites == 0:
    print("   ✅ Validation passed: No overwrites detected")
else:
    print(f"   🔴 WARNING: {overwrites} overwrites detected!")
    print("   🛑 STOPPING - Will not save changes")
    exit(1)

print()

# Save enriched file
if enriched_count > 0:
    print("💾 Saving enriched Master_TRACEABILITY...")
    df_trace.to_csv(master_trace_path, index=False, encoding='utf-8-sig')
    print(f"✅ Saved {len(df_trace):,} rows to {master_trace_path}")
    print()
else:
    print("ℹ️  No changes to save (no traces were enriched)")
    print()

# Summary
print("=" * 80)
print("📊 EXECUTION SUMMARY")
print("=" * 80)
print()
print(f"Total traces in file:          {len(df_trace):,}")
print(f"Traces needing enrichment:     {len(traces_need_enrichment):,}")
print(f"Successfully enriched:         {enriched_count:,}")
print(f"Skipped (already has data):    {skipped_count:,}")
print(f"Not found in OPERATIONS:       {not_found_count:,}")
print()
print(f"Enrichment success rate:       {enriched_count/len(traces_need_enrichment)*100 if len(traces_need_enrichment) > 0 else 0:.1f}%")
print()
print(f"Backup location:               {backup_trace_path}")
print()

# Sample enriched traces
if enriched_count > 0:
    print("📋 Sample enriched traces (first 10):")
    enriched_traces = df_trace[df_trace.index.isin(traces_need_enrichment.index)].head(10)
    for idx, row in enriched_traces.iterrows():
        op_id = row['OperationId'] if pd.notna(row['OperationId']) else 'N/A'
        method = row['Method'] if pd.notna(row['Method']) else 'N/A'
        path = row['Path'] if pd.notna(row['Path']) else 'N/A'
        print(f"   {op_id:40} | {method:6} | {path}")
    print()

print("=" * 80)
print("✅ TASK R08 COMPLETE")
print("=" * 80)

