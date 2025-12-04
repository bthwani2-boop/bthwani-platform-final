#!/usr/bin/env python3
"""
Task 6.4.1 - Backend Operations Trace Analysis
===============================================
ANALYSIS ONLY - No modifications

Goal: Analyze 619 operations without traces

Classification:
- [NEEDS_TRACE] - Used in dashboards/internal tools
- [BACKEND_ONLY] - Pure backend APIs, no UI
- [JOBS_WEBHOOKS] - Scheduled/async operations
- [LEGACY] - Unused operations

Evidence sources:
1. Surface_id (if empty = backend-only)
2. Operation type (jobs, webhooks)
3. is_internal_only flag
4. Service context
"""

import pandas as pd
import json
from pathlib import Path
from datetime import datetime

REPO_ROOT = Path(__file__).resolve().parents[2]
OUTPUT_JSON = REPO_ROOT / "reports/task_6_4_1_backend_ops_analysis.json"

# SSoT files
MASTER_OPS = REPO_ROOT / "registry/master-ops/Master_OPERATIONS_UNIVERSE_normalized.csv"
MASTER_TRACE = REPO_ROOT / "registry/master-ops/Master_TRACEABILITY.csv"


def print_section(title):
    print("\n" + "="*80)
    print(title)
    print("="*80)


def classify_backend_operation(row, traced_ops):
    """Classify a backend operation"""
    op_uid = str(row.get('op_uid', '')).lower()
    surface_id = row.get('surface_id', '')
    is_internal = row.get('is_internal_only', False)
    service_code = row.get('service_code', '')
    
    # Already traced?
    if row['op_uid'] in traced_ops:
        return 'TRACED', 'Already has trace'
    
    # Internal-only flag
    if is_internal:
        return 'INTERNAL_ONLY', 'Marked as internal-only'
    
    # No surface = backend-only
    if pd.isna(surface_id) or surface_id == '':
        return 'BACKEND_ONLY', 'No surface_id (pure backend)'
    
    # Jobs/Webhooks
    if any(kw in op_uid for kw in ['job', 'cron', 'webhook', 'callback', 'batch']):
        return 'JOBS_WEBHOOKS', 'Job or webhook operation'
    
    # Has surface but not traced = might need trace
    return 'NEEDS_TRACE', 'Has surface but no trace'


def analyze_backend_operations():
    """Analyze operations without traces"""
    print_section("TASK 6.4.1: BACKEND OPERATIONS ANALYSIS")
    
    # Load data
    ops_df = pd.read_csv(MASTER_OPS, encoding='utf-8-sig', low_memory=False)
    trace_df = pd.read_csv(MASTER_TRACE, encoding='utf-8-sig', low_memory=False)
    
    print(f"\n📊 Total Operations: {len(ops_df)}")
    
    # Get traced operations
    trace_col = 'OperationId' if 'OperationId' in trace_df.columns else 'operation_id'
    traced_ops = set(trace_df[trace_col].dropna().unique())
    
    print(f"📊 Traced Operations: {len(traced_ops)}")
    
    # Find operations without traces
    ops_no_trace = ops_df[~ops_df['op_uid'].isin(traced_ops)].copy()
    
    print(f"\n❌ Operations without Trace: {len(ops_no_trace)}")
    
    # Classify each
    print(f"\n🔍 Classifying {len(ops_no_trace)} operations...")
    
    classifications = []
    for idx, row in ops_no_trace.iterrows():
        category, reason = classify_backend_operation(row, traced_ops)
        classifications.append({
            'op_uid': row['op_uid'],
            'service_code': row.get('service_code', ''),
            'surface_id': row.get('surface_id', ''),
            'category': category,
            'reason': reason,
            'http_method': row.get('http_method', ''),
            'path': row.get('path_or_route', '')
        })
    
    # Count by category
    class_df = pd.DataFrame(classifications)
    category_counts = class_df['category'].value_counts()
    
    print_section("CLASSIFICATION RESULTS")
    
    print(f"\n📊 Operations by Category:")
    for category, count in category_counts.items():
        print(f"   {category}: {count}")
    
    # Show samples for NEEDS_TRACE
    needs_trace = class_df[class_df['category'] == 'NEEDS_TRACE']
    if len(needs_trace) > 0:
        print(f"\n📋 NEEDS_TRACE Samples (top 10):")
        for idx, op in needs_trace.head(10).iterrows():
            print(f"   {op['op_uid']}")
            print(f"      Service: {op['service_code']} | Surface: {op['surface_id']}")
            print(f"      {op['http_method']} {op['path']}")
    
    # Breakdown by service for NEEDS_TRACE
    if len(needs_trace) > 0:
        print(f"\n📊 NEEDS_TRACE by Service:")
        service_dist = needs_trace['service_code'].value_counts()
        for service, count in service_dist.items():
            print(f"   {service}: {count}")
    
    # Results
    results = {
        'timestamp': datetime.now().isoformat(),
        'total_without_trace': len(ops_no_trace),
        'classifications': classifications,
        'category_counts': category_counts.to_dict(),
        'needs_trace_count': len(needs_trace),
        'backend_only_count': len(class_df[class_df['category'] == 'BACKEND_ONLY']),
        'internal_only_count': len(class_df[class_df['category'] == 'INTERNAL_ONLY']),
        'jobs_webhooks_count': len(class_df[class_df['category'] == 'JOBS_WEBHOOKS'])
    }
    
    # Save
    with open(OUTPUT_JSON, 'w', encoding='utf-8') as f:
        json.dump(results, f, indent=2, ensure_ascii=False, default=str)
    
    print(f"\n✅ Saved: {OUTPUT_JSON.relative_to(REPO_ROOT)}")
    
    return results


def main():
    """Main analysis"""
    print("="*80)
    print("TASK 6.4.1 - BACKEND OPERATIONS TRACE ANALYSIS")
    print("="*80)
    print("🔍 ANALYSIS ONLY - No modifications")
    print(f"Timestamp: {datetime.now().isoformat()}")
    print("="*80)
    
    results = analyze_backend_operations()
    
    # Summary
    print_section("TASK 6.4.1 SUMMARY")
    
    print(f"\n📊 Backend Operations Analysis:")
    print(f"   Without Trace: {results['total_without_trace']}")
    print(f"   NEEDS_TRACE: {results['needs_trace_count']}")
    print(f"   BACKEND_ONLY: {results['backend_only_count']}")
    print(f"   INTERNAL_ONLY: {results['internal_only_count']}")
    print(f"   JOBS/WEBHOOKS: {results['jobs_webhooks_count']}")
    
    print(f"\n✅ Next:")
    print(f"   Task 6.4.2: Create traces for NEEDS_TRACE")
    print(f"   Task 6.4.3: Mark backend-only operations")
    
    print("="*80)


if __name__ == "__main__":
    main()

