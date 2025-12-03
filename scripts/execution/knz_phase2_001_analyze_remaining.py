#!/usr/bin/env python3
"""
KNZ Phase 2 - Task 001: Analyze Remaining Untraced Operations
==============================================================
Identify and categorize the 154 remaining operations
"""

import pandas as pd
from pathlib import Path
import json

# Configuration
REPO_ROOT = Path(__file__).resolve().parents[2]
MASTER_OPS = REPO_ROOT / "registry/master-ops/Master_OPERATIONS_UNIVERSE_normalized.csv"
MASTER_TRACE = REPO_ROOT / "registry/master-ops/Master_TRACEABILITY.csv"
OUTPUT_FILE = REPO_ROOT / "reports/knz_phase2_remaining_operations.json"
SERVICE_CODE = "KNZ"


def main():
    """Main analysis"""
    print("=" * 80)
    print("KNZ PHASE 2 - TASK 001: Analyze Remaining Untraced Operations")
    print("=" * 80)
    
    # Load data
    print("\n📥 Loading data...")
    ops_df = pd.read_csv(MASTER_OPS, encoding='utf-8-sig', low_memory=False)
    trace_df = pd.read_csv(MASTER_TRACE, encoding='utf-8-sig', low_memory=False)
    
    # Filter KNZ
    knz_ops = ops_df[ops_df['service_code'] == SERVICE_CODE].copy()
    print(f"✅ Total KNZ operations: {len(knz_ops)}")
    
    # Get traced operations
    trace_ops_col = 'OperationId' if 'OperationId' in trace_df.columns else 'op_uid'
    knz_traces = trace_df[
        trace_df[trace_ops_col].astype(str).str.upper().str.startswith(f"{SERVICE_CODE}:")
    ] if trace_ops_col in trace_df.columns else pd.DataFrame()
    
    traced_ops = set(knz_traces[trace_ops_col].dropna()) if len(knz_traces) > 0 else set()
    print(f"✅ Traced operations: {len(traced_ops)}")
    
    # Find untraced
    untraced_ops = knz_ops[~knz_ops['op_uid'].isin(traced_ops)].copy()
    print(f"🎯 Untraced operations: {len(untraced_ops)}")
    
    # Categorize by path patterns
    print("\n🔍 Categorizing untraced operations...")
    
    categories = {
        'categories': [],
        'listings': [],
        'orders': [],
        'favorites': [],
        'chat': [],
        'admin': [],
        'reporting': [],
        'other': []
    }
    
    for idx, row in untraced_ops.iterrows():
        op_uid = row['op_uid']
        path = row['path_or_route']
        method = row['http_method']
        surface = row['surface_id']
        
        if '/categories' in path:
            categories['categories'].append({
                'op_uid': op_uid,
                'method': method,
                'path': path,
                'surface': surface
            })
        elif '/listings' in path:
            categories['listings'].append({
                'op_uid': op_uid,
                'method': method,
                'path': path,
                'surface': surface
            })
        elif '/orders' in path:
            categories['orders'].append({
                'op_uid': op_uid,
                'method': method,
                'path': path,
                'surface': surface
            })
        elif '/favorites' in path:
            categories['favorites'].append({
                'op_uid': op_uid,
                'method': method,
                'path': path,
                'surface': surface
            })
        elif '/chat' in path or '/messages' in path:
            categories['chat'].append({
                'op_uid': op_uid,
                'method': method,
                'path': path,
                'surface': surface
            })
        elif '/admin' in path or '/fees' in path or '/abuse' in path:
            categories['admin'].append({
                'op_uid': op_uid,
                'method': method,
                'path': path,
                'surface': surface
            })
        elif '/reporting' in path or '/reports' in path:
            categories['reporting'].append({
                'op_uid': op_uid,
                'method': method,
                'path': path,
                'surface': surface
            })
        else:
            categories['other'].append({
                'op_uid': op_uid,
                'method': method,
                'path': path,
                'surface': surface
            })
    
    # Print summary
    print("\n📊 Categorization Summary:")
    for category, ops in categories.items():
        if ops:
            print(f"  {category:15} {len(ops):3} operations")
    
    # Save results
    OUTPUT_FILE.parent.mkdir(parents=True, exist_ok=True)
    results = {
        'total_untraced': len(untraced_ops),
        'categories': {k: len(v) for k, v in categories.items()},
        'operations_by_category': categories
    }
    
    with open(OUTPUT_FILE, 'w', encoding='utf-8') as f:
        json.dump(results, f, ensure_ascii=False, indent=2)
    
    print(f"\n💾 Saved analysis to: {OUTPUT_FILE}")
    
    # Summary
    print("\n" + "=" * 80)
    print("✅ ANALYSIS COMPLETE")
    print("=" * 80)
    print(f"\n📊 RESULTS:")
    print(f"  Total KNZ Operations:    {len(knz_ops)}")
    print(f"  Traced:                  {len(traced_ops)}")
    print(f"  Untraced:                {len(untraced_ops)}")
    print(f"  Categories Identified:   {len([c for c in categories.values() if c])}")
    print("\n" + "=" * 80)
    
    return results


if __name__ == "__main__":
    main()

