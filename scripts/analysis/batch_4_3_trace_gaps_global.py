#!/usr/bin/env python3
"""
Batch 4.3 - TRACE_GAPS_GLOBAL Analysis
======================================
🔍 Goal: Every user-facing operation under control

Scope:
- All operations with surface_id in: APP-*, DASH-*, WEBAPP, WEBSITE

Exit Criteria:
- Every user-facing operation has:
  1. Valid trace in Master_TRACEABILITY
  2. OR explicit exception in TRACE_EXCEPTIONS.yaml with reason
"""

import pandas as pd
import json
from pathlib import Path
from datetime import datetime
import yaml

REPO_ROOT = Path(__file__).resolve().parents[2]
OUTPUT_JSON = REPO_ROOT / "reports/batch_4_3_trace_gaps_analysis.json"

# SSoT files
MASTER_OPS = REPO_ROOT / "registry/master-ops/Master_OPERATIONS_UNIVERSE_normalized.csv"
MASTER_TRACE = REPO_ROOT / "registry/master-ops/Master_TRACEABILITY.csv"
TRACE_EXCEPTIONS = REPO_ROOT / "traces/TRACE_EXCEPTIONS.yaml"


def print_section(title):
    print("\n" + "="*80)
    print(title)
    print("="*80)


def load_trace_exceptions():
    """Load trace exceptions from YAML"""
    if not TRACE_EXCEPTIONS.exists():
        return []
    
    try:
        with open(TRACE_EXCEPTIONS, 'r', encoding='utf-8') as f:
            data = yaml.safe_load(f)
            return data.get('exceptions', []) if data else []
    except:
        return []


def analyze_user_facing_operations():
    """Analyze all user-facing operations"""
    print_section("BATCH 4.3 - TRACE_GAPS_GLOBAL ANALYSIS")
    
    # Load data
    ops_df = pd.read_csv(MASTER_OPS, encoding='utf-8-sig', low_memory=False)
    trace_df = pd.read_csv(MASTER_TRACE, encoding='utf-8-sig', low_memory=False)
    exceptions = load_trace_exceptions()
    
    print(f"\n📊 Data Loaded:")
    print(f"   Operations: {len(ops_df)}")
    print(f"   Traces: {len(trace_df)}")
    print(f"   Exceptions: {len(exceptions)}")
    
    # Define user-facing surfaces
    user_facing_patterns = [
        'APP-USER', 'APP-PARTNER', 'APP-CAPTAIN', 'APP-FIELD',
        'DASH-', 'WEBAPP', 'WEBSITE'
    ]
    
    # Filter user-facing operations
    user_facing = ops_df[
        ops_df['surface_id'].astype(str).str.startswith(tuple(user_facing_patterns), na=False)
    ].copy()
    
    print(f"\n🎯 User-Facing Operations: {len(user_facing)}")
    
    # Break down by surface type
    surface_breakdown = {}
    for pattern in ['APP-', 'DASH-', 'WEBAPP', 'WEBSITE']:
        count = len(user_facing[user_facing['surface_id'].astype(str).str.startswith(pattern, na=False)])
        surface_breakdown[pattern.rstrip('-')] = count
        print(f"   {pattern}: {count}")
    
    # Check traces
    print_section("TRACE COVERAGE ANALYSIS")
    
    # Get operation IDs with traces
    trace_col = 'OperationId' if 'OperationId' in trace_df.columns else 'operation_id'
    traced_ops = set(trace_df[trace_col].dropna().unique())
    
    # Get exception operation IDs
    exception_ops = set()
    for exc in exceptions:
        if isinstance(exc, dict):
            op_id = exc.get('operation_id', exc.get('op_uid', ''))
            if op_id:
                exception_ops.add(op_id)
        elif isinstance(exc, str):
            exception_ops.add(exc)
    
    # Check each user-facing operation
    gaps = []
    covered = []
    excepted = []
    
    for idx, row in user_facing.iterrows():
        op_uid = row.get('op_uid', row.get('OperationId', ''))
        surface_id = row.get('surface_id', '')
        service_code = row.get('service_code', '')
        
        if pd.isna(op_uid) or op_uid == '':
            continue
        
        has_trace = op_uid in traced_ops
        has_exception = op_uid in exception_ops
        
        if has_trace:
            covered.append({
                'op_uid': op_uid,
                'surface_id': surface_id,
                'service_code': service_code,
                'status': 'TRACED'
            })
        elif has_exception:
            excepted.append({
                'op_uid': op_uid,
                'surface_id': surface_id,
                'service_code': service_code,
                'status': 'EXCEPTION'
            })
        else:
            gaps.append({
                'op_uid': op_uid,
                'surface_id': surface_id,
                'service_code': service_code,
                'path': row.get('path', ''),
                'method': row.get('http_method', ''),
                'status': 'MISSING_TRACE'
            })
    
    # Summary
    print(f"\n📊 Coverage Summary:")
    print(f"   ✅ Traced: {len(covered)}")
    print(f"   ⚠️  Excepted: {len(excepted)}")
    print(f"   ❌ Missing: {len(gaps)}")
    
    total = len(covered) + len(excepted) + len(gaps)
    coverage = ((len(covered) + len(excepted)) / total * 100) if total > 0 else 0
    print(f"\n🎯 Coverage: {coverage:.1f}%")
    
    # Show gaps by surface
    if gaps:
        print(f"\n❌ Missing Traces by Surface:")
        gaps_df = pd.DataFrame(gaps)
        by_surface = gaps_df.groupby('surface_id').size().sort_values(ascending=False)
        for surface, count in by_surface.items():
            print(f"   {surface}: {count}")
        
        # Show top 10 gaps
        print(f"\n❌ Top 10 Missing Traces:")
        for i, gap in enumerate(gaps[:10], 1):
            print(f"   {i}. {gap['op_uid']}")
            print(f"      Surface: {gap['surface_id']}")
            print(f"      Service: {gap['service_code']}")
    
    # Results
    results = {
        'timestamp': datetime.now().isoformat(),
        'total_user_facing': len(user_facing),
        'surface_breakdown': surface_breakdown,
        'traced': len(covered),
        'excepted': len(excepted),
        'missing': len(gaps),
        'coverage_percent': round(coverage, 2),
        'gaps': gaps[:100],  # Limit to 100
        'status': 'COMPLETE' if len(gaps) == 0 else 'GAPS_FOUND'
    }
    
    # Save
    with open(OUTPUT_JSON, 'w', encoding='utf-8') as f:
        json.dump(results, f, indent=2, ensure_ascii=False)
    
    print(f"\n✅ Saved: {OUTPUT_JSON.relative_to(REPO_ROOT)}")
    
    return results


def main():
    """Main analysis"""
    print("="*80)
    print("BATCH 4.3 - TRACE_GAPS_GLOBAL")
    print("="*80)
    print("🎯 Goal: Every user-facing operation traced or excepted")
    print(f"Timestamp: {datetime.now().isoformat()}")
    print("="*80)
    
    results = analyze_user_facing_operations()
    
    # Final status
    print_section("FINAL STATUS")
    
    if results['status'] == 'COMPLETE':
        print("\n🎊 SUCCESS: All user-facing operations covered!")
        print(f"   Traced: {results['traced']}")
        print(f"   Excepted: {results['excepted']}")
        print(f"   Coverage: 100%")
    else:
        print(f"\n⚠️  GAPS FOUND: {results['missing']} operations")
        print(f"   Traced: {results['traced']}")
        print(f"   Excepted: {results['excepted']}")
        print(f"   Missing: {results['missing']}")
        print(f"   Coverage: {results['coverage_percent']}%")
        print(f"\n📋 Action: Create traces or add exceptions")
    
    print("="*80)
    
    return results


if __name__ == "__main__":
    main()

