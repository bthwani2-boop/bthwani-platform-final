#!/usr/bin/env python3
"""
Batch 1.4 - Remaining Verticals Validation
==========================================
Validate and ensure consistency for:
- ARB (Escrow & Booking)
- ESF (Blood Donation)
- MRF (Lost & Found)
- SND (Specialized Services)
- KWD (KoWADER Jobs)

Goal: Confirm all are at "Excellent" status with consistent metrics.
"""

import pandas as pd
import json
from pathlib import Path
from datetime import datetime

# Configuration
REPO_ROOT = Path(__file__).resolve().parents[2]
BATCH_NAME = "Batch 1.4 - Remaining Verticals"
SERVICES = ['ARB', 'ESF', 'MRF', 'SND', 'KWD']

# SSoT files
MASTER_OPS = REPO_ROOT / "registry/master-ops/Master_OPERATIONS_UNIVERSE_normalized.csv"
MASTER_OAS = REPO_ROOT / "registry/master-ops/Master_OAS_OPERATIONS.csv"
MASTER_SCREENS = REPO_ROOT / "registry/master-ops/Master_SCREENS_CATALOG.csv"
MASTER_TRACE = REPO_ROOT / "registry/master-ops/Master_TRACEABILITY.csv"
MASTER_VARS = REPO_ROOT / "registry/master-ops/Master_RUNTIME_VARS_CATALOG.csv"

# Output
OUTPUT_JSON = REPO_ROOT / "reports/batch_1_4_verticals_validation.json"


def print_header():
    """Print header"""
    print("="*80)
    print("BATCH 1.4 - REMAINING VERTICALS VALIDATION")
    print("="*80)
    print(f"Services: {', '.join(SERVICES)}")
    print(f"Goal: Final validation & consistency check")
    print(f"Timestamp: {datetime.now().isoformat()}")
    print("="*80)


def load_data():
    """Load data"""
    print("\n📥 Loading SSoT data...")
    
    ops_df = pd.read_csv(MASTER_OPS, encoding='utf-8-sig', low_memory=False)
    oas_df = pd.read_csv(MASTER_OAS, encoding='utf-8-sig', low_memory=False)
    screens_df = pd.read_csv(MASTER_SCREENS, encoding='utf-8-sig', low_memory=False)
    trace_df = pd.read_csv(MASTER_TRACE, encoding='utf-8-sig', low_memory=False)
    
    print(f"✅ Loaded: {len(ops_df)} ops, {len(oas_df)} OAS, {len(screens_df)} screens, {len(trace_df)} traces")
    
    return ops_df, oas_df, screens_df, trace_df


def analyze_service(ops_df, oas_df, trace_df, service_code):
    """Analyze one service"""
    print(f"\n" + "-"*80)
    print(f"SERVICE: {service_code}")
    print("-"*80)
    
    # Filter operations
    svc_ops = ops_df[ops_df['service_code'] == service_code].copy()
    svc_oas = oas_df[oas_df['service_code'] == service_code].copy()
    
    print(f"\n📊 Operations: {len(svc_ops)}")
    print(f"📊 OAS: {len(svc_oas)}")
    
    # Check trace coverage
    trace_col = 'OperationId' if 'OperationId' in trace_df.columns else 'op_uid'
    all_svc_ops = set(svc_ops['op_uid'].astype(str))
    all_traced = set(trace_df[trace_col].astype(str))
    svc_traced = all_svc_ops & all_traced
    
    # Calculate metrics
    surface_coverage = len(svc_ops[svc_ops['surface_id'].notna() & (svc_ops['surface_id'] != '')]) / len(svc_ops) * 100 if len(svc_ops) > 0 else 0
    oas_parity = len(svc_oas) / len(svc_ops) * 100 if len(svc_ops) > 0 else 0
    trace_coverage = len(svc_traced) / len(svc_ops) * 100 if len(svc_ops) > 0 else 0
    overall_score = (surface_coverage * 0.3 + oas_parity * 0.4 + trace_coverage * 0.3)
    
    print(f"\n📊 Metrics:")
    print(f"   Surface: {surface_coverage:.1f}%")
    print(f"   OAS Parity: {oas_parity:.1f}%")
    print(f"   Trace: {trace_coverage:.1f}%")
    print(f"   Score: {overall_score:.1f}/100")
    
    # Identify gaps
    gaps = []
    if oas_parity < 100:
        gaps.append(f"OAS parity: {100 - oas_parity:.1f}% gap")
    if trace_coverage < 100:
        gaps.append(f"Trace coverage: {100 - trace_coverage:.1f}% gap")
    if surface_coverage < 100:
        gaps.append(f"Surface coverage: {100 - surface_coverage:.1f}% gap")
    
    if len(gaps) > 0:
        print(f"\n⚠️  Gaps found: {len(gaps)}")
        for gap in gaps:
            print(f"   - {gap}")
    else:
        print(f"\n✅ No gaps - PERFECT!")
    
    return {
        'service_code': service_code,
        'operations': len(svc_ops),
        'oas_operations': len(svc_oas),
        'traced_operations': len(svc_traced),
        'surface_coverage': round(surface_coverage, 1),
        'oas_parity': round(oas_parity, 1),
        'trace_coverage': round(trace_coverage, 1),
        'overall_score': round(overall_score, 1),
        'gaps': gaps
    }


def generate_batch_worklist(services_analysis):
    """Generate worklist for batch"""
    print("\n" + "="*80)
    print("BATCH WORKLIST GENERATION")
    print("="*80)
    
    tasks = []
    task_id = 1
    
    for svc in services_analysis:
        service_code = svc['service_code']
        
        # OAS gaps
        if svc['oas_parity'] < 100:
            missing = svc['operations'] - svc['oas_operations']
            tasks.append({
                'id': f'T-{service_code}-OAS-ADD-{task_id:03d}',
                'service': service_code,
                'type': 'ADD',
                'risk': 'Low',
                'description': f'Add {missing} operations to OAS',
                'affected_count': missing,
                'safe_for_auto': True
            })
            task_id += 1
        
        # Trace gaps
        if svc['trace_coverage'] < 100:
            missing = svc['operations'] - svc['traced_operations']
            tasks.append({
                'id': f'T-{service_code}-TRACE-ADD-{task_id:03d}',
                'service': service_code,
                'type': 'ADD',
                'risk': 'Low',
                'description': f'Create {missing} traces',
                'affected_count': missing,
                'safe_for_auto': True
            })
            task_id += 1
    
    print(f"\n📋 Total Tasks: {len(tasks)}")
    for task in tasks:
        print(f"   {task['id']}: {task['description']}")
    
    return tasks


def main():
    """Main validation"""
    print_header()
    
    ops_df, oas_df, screens_df, trace_df = load_data()
    
    # Analyze each service
    print("\n" + "="*80)
    print("SERVICE-BY-SERVICE ANALYSIS")
    print("="*80)
    
    services_analysis = []
    for service_code in SERVICES:
        analysis = analyze_service(ops_df, oas_df, trace_df, service_code)
        services_analysis.append(analysis)
    
    # Generate worklist
    worklist = generate_batch_worklist(services_analysis)
    
    # Summary
    print("\n" + "="*80)
    print("BATCH 1.4 SUMMARY")
    print("="*80)
    
    total_ops = sum(s['operations'] for s in services_analysis)
    avg_score = sum(s['overall_score'] for s in services_analysis) / len(services_analysis)
    services_perfect = sum(1 for s in services_analysis if s['overall_score'] >= 99.9)
    
    print(f"\n📊 Batch Metrics:")
    print(f"   Services: {len(SERVICES)}")
    print(f"   Total Operations: {total_ops}")
    print(f"   Average Score: {avg_score:.1f}/100")
    print(f"   Perfect (100): {services_perfect}/{len(SERVICES)}")
    print(f"   Tasks Needed: {len(worklist)}")
    
    # Save
    results = {
        'batch': BATCH_NAME,
        'services': SERVICES,
        'timestamp': datetime.now().isoformat(),
        'services_analysis': services_analysis,
        'worklist': worklist,
        'summary': {
            'total_operations': total_ops,
            'average_score': round(avg_score, 1),
            'services_perfect': services_perfect,
            'total_tasks': len(worklist)
        }
    }
    
    OUTPUT_JSON.parent.mkdir(parents=True, exist_ok=True)
    with open(OUTPUT_JSON, 'w', encoding='utf-8') as f:
        json.dump(results, f, indent=2, ensure_ascii=False, default=str)
    
    print(f"\n✅ Saved: {OUTPUT_JSON.relative_to(REPO_ROOT)}")
    print("="*80)
    
    return results


if __name__ == "__main__":
    main()

