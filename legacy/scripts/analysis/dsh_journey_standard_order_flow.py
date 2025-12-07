#!/usr/bin/env python3
"""
DSH Journey Analysis: Standard Order Flow
=========================================
Analyze complete user journey across all surfaces for DSH Standard Order Flow.

Journey Steps:
1. USER (APP-USER): Browse → Cart → Create Order → Pay
2. PARTNER (APP-PARTNER): Receive → Accept → Prepare → Ready
3. CAPTAIN (APP-CAPTAIN): Accept Task → Pickup → Deliver → Complete
4. OPERATIONS (DASH-OPS/DASH-SUPPORT): Monitor → Track → Handle Issues
"""

import pandas as pd
import json
from pathlib import Path
from datetime import datetime
from collections import defaultdict

# Configuration
REPO_ROOT = Path(__file__).resolve().parents[2]
TARGET_CODE = "DSH"
JOURNEY_NAME = "Standard Order Flow"

# SSoT files
MASTER_OPS = REPO_ROOT / "registry/master-ops/Master_OPERATIONS_UNIVERSE_normalized.csv"
MASTER_SCREENS = REPO_ROOT / "registry/master-ops/Master_SCREENS_CATALOG.csv"
MASTER_TRACE = REPO_ROOT / "registry/master-ops/Master_TRACEABILITY.csv"

# Output
OUTPUT_JSON = REPO_ROOT / "reports/dsh_journey_standard_order_flow.json"
OUTPUT_MD = REPO_ROOT / "reports/DSH_JOURNEY_STANDARD_ORDER_FLOW.md"


def print_header():
    """Print header"""
    print("="*80)
    print("DSH JOURNEY ANALYSIS: STANDARD ORDER FLOW")
    print("="*80)
    print(f"Service: {TARGET_CODE}")
    print(f"Journey: {JOURNEY_NAME}")
    print(f"Surfaces: APP-USER → APP-PARTNER → APP-CAPTAIN → DASH-OPS/SUPPORT")
    print(f"Timestamp: {datetime.now().isoformat()}")
    print("="*80)


def load_data():
    """Load data"""
    print("\n📥 Loading data...")
    ops_df = pd.read_csv(MASTER_OPS, encoding='utf-8-sig', low_memory=False)
    screens_df = pd.read_csv(MASTER_SCREENS, encoding='utf-8-sig', low_memory=False)
    trace_df = pd.read_csv(MASTER_TRACE, encoding='utf-8-sig', low_memory=False)
    
    print(f"✅ Loaded: {len(ops_df)} ops, {len(screens_df)} screens, {len(trace_df)} traces")
    return ops_df, screens_df, trace_df


def analyze_journey_step(ops_df, screens_df, trace_df, surface_id, step_name, keywords):
    """Analyze one journey step"""
    print(f"\n" + "-"*80)
    print(f"STEP: {step_name} ({surface_id})")
    print("-"*80)
    
    # Filter DSH operations for this surface
    dsh_surface_ops = ops_df[
        (ops_df['service_code'] == TARGET_CODE) &
        (ops_df['surface_id'] == surface_id)
    ].copy()
    
    print(f"\n📊 Total DSH operations on {surface_id}: {len(dsh_surface_ops)}")
    
    # Filter by journey keywords
    journey_ops = dsh_surface_ops[
        dsh_surface_ops['path_or_route'].astype(str).str.contains('|'.join(keywords), na=False, case=False, regex=True) |
        dsh_surface_ops['op_uid'].astype(str).str.contains('|'.join(keywords), na=False, case=False, regex=True)
    ].copy()
    
    print(f"📊 Journey-relevant operations: {len(journey_ops)}")
    
    if len(journey_ops) > 0:
        print(f"\n📋 Key Operations (top 10):")
        for idx, op in journey_ops.head(10).iterrows():
            print(f"   {op['http_method']:6s} {op['path_or_route']}")
    
    # Find related screens
    service_col = 'RelatedService' if 'RelatedService' in screens_df.columns else 'service_code'
    surface_col = 'SurfaceId' if 'SurfaceId' in screens_df.columns else 'surface_id'
    
    related_screens = screens_df[
        (screens_df[service_col] == TARGET_CODE) &
        (screens_df[surface_col] == surface_id)
    ].copy() if service_col in screens_df.columns and surface_col in screens_df.columns else pd.DataFrame()
    
    print(f"\n📱 Related Screens: {len(related_screens)}")
    
    # Check trace coverage
    trace_col = 'OperationId' if 'OperationId' in trace_df.columns else 'op_uid'
    journey_op_uids = set(journey_ops['op_uid'].astype(str))
    all_traced = set(trace_df[trace_col].astype(str))
    traced_journey_ops = journey_op_uids & all_traced
    
    trace_coverage = (len(traced_journey_ops) / len(journey_ops) * 100) if len(journey_ops) > 0 else 0
    
    print(f"\n📊 Trace Coverage: {trace_coverage:.1f}% ({len(traced_journey_ops)}/{len(journey_ops)})")
    
    results = {
        'surface_id': surface_id,
        'step_name': step_name,
        'total_operations': len(dsh_surface_ops),
        'journey_operations': len(journey_ops),
        'related_screens': len(related_screens),
        'traced_operations': len(traced_journey_ops),
        'trace_coverage': round(trace_coverage, 1),
        'key_operations': journey_ops[['op_uid', 'http_method', 'path_or_route']].head(10).to_dict('records') if len(journey_ops) > 0 else []
    }
    
    return results


def main():
    """Main journey analysis"""
    print_header()
    
    ops_df, screens_df, trace_df = load_data()
    
    # Define journey steps
    journey_steps = [
        {
            'surface': 'APP-USER',
            'step': 'Step 1: User Browse & Order',
            'keywords': ['store', 'product', 'cart', 'order', 'checkout', 'payment']
        },
        {
            'surface': 'APP-PARTNER',
            'step': 'Step 2: Partner Receive & Prepare',
            'keywords': ['order', 'accept', 'prepare', 'ready', 'inbound']
        },
        {
            'surface': 'APP-CAPTAIN',
            'step': 'Step 3: Captain Pickup & Deliver',
            'keywords': ['task', 'accept', 'pickup', 'deliver', 'complete', 'trip']
        },
        {
            'surface': 'DASH-OPS',
            'step': 'Step 4: Operations Monitor (DASH-OPS)',
            'keywords': ['order', 'trip', 'monitor', 'track', 'status']
        }
    ]
    
    # Analyze each step
    print("\n" + "="*80)
    print("JOURNEY STEP-BY-STEP ANALYSIS")
    print("="*80)
    
    step_results = []
    for step_config in journey_steps:
        result = analyze_journey_step(
            ops_df, screens_df, trace_df,
            step_config['surface'],
            step_config['step'],
            step_config['keywords']
        )
        step_results.append(result)
    
    # Overall journey metrics
    print("\n" + "="*80)
    print("JOURNEY OVERALL METRICS")
    print("="*80)
    
    total_journey_ops = sum(r['journey_operations'] for r in step_results)
    total_traced = sum(r['traced_operations'] for r in step_results)
    total_screens = sum(r['related_screens'] for r in step_results)
    
    journey_trace_coverage = (total_traced / total_journey_ops * 100) if total_journey_ops > 0 else 0
    
    print(f"\n📊 Journey Summary:")
    print(f"   Total journey operations: {total_journey_ops}")
    print(f"   Traced: {total_traced} ({journey_trace_coverage:.1f}%)")
    print(f"   Related screens: {total_screens}")
    print(f"   Steps covered: {len(step_results)}/4")
    
    # Quality assessment
    print(f"\n🏆 Journey Quality Assessment:")
    if journey_trace_coverage >= 99:
        print(f"   ✅ EXCELLENT - Complete journey traceability!")
    elif journey_trace_coverage >= 90:
        print(f"   ✅ GOOD - Most journey steps traced")
    elif journey_trace_coverage >= 70:
        print(f"   ⚠️  FAIR - Some gaps in journey")
    else:
        print(f"   🔴 NEEDS WORK - Major gaps in journey")
    
    # Compile results
    analysis_results = {
        'journey_name': JOURNEY_NAME,
        'service_code': TARGET_CODE,
        'timestamp': datetime.now().isoformat(),
        'steps': step_results,
        'summary': {
            'total_journey_operations': total_journey_ops,
            'total_traced': total_traced,
            'journey_trace_coverage': round(journey_trace_coverage, 1),
            'total_screens': total_screens,
            'steps_covered': len(step_results)
        }
    }
    
    # Save JSON
    OUTPUT_JSON.parent.mkdir(parents=True, exist_ok=True)
    with open(OUTPUT_JSON, 'w', encoding='utf-8') as f:
        json.dump(analysis_results, f, indent=2, ensure_ascii=False, default=str)
    
    print(f"\n✅ Analysis saved: {OUTPUT_JSON.relative_to(REPO_ROOT)}")
    
    # Generate markdown report
    generate_markdown_report(analysis_results)
    
    print(f"\n✅ Report saved: {OUTPUT_MD.relative_to(REPO_ROOT)}")
    print("="*80)
    
    return analysis_results


def generate_markdown_report(results):
    """Generate markdown report"""
    with open(OUTPUT_MD, 'w', encoding='utf-8') as f:
        f.write(f"# DSH Journey Analysis: {results['journey_name']}\n\n")
        f.write(f"**Date:** {datetime.now().strftime('%Y-%m-%d %H:%M')}\n")
        f.write(f"**Service:** {results['service_code']}\n\n")
        f.write(f"---\n\n")
        
        f.write(f"## Journey Summary\n\n")
        summary = results['summary']
        f.write(f"| Metric | Value |\n")
        f.write(f"|--------|-------|\n")
        f.write(f"| **Total Journey Operations** | {summary['total_journey_operations']} |\n")
        f.write(f"| **Traced Operations** | {summary['total_traced']} |\n")
        f.write(f"| **Trace Coverage** | {summary['journey_trace_coverage']}% |\n")
        f.write(f"| **Related Screens** | {summary['total_screens']} |\n")
        f.write(f"| **Steps Covered** | {summary['steps_covered']}/4 |\n\n")
        
        f.write(f"---\n\n")
        f.write(f"## Step-by-Step Breakdown\n\n")
        
        for idx, step in enumerate(results['steps'], 1):
            f.write(f"### {step['step_name']}\n\n")
            f.write(f"**Surface:** {step['surface_id']}\n\n")
            f.write(f"- Total Operations: {step['total_operations']}\n")
            f.write(f"- Journey Operations: {step['journey_operations']}\n")
            f.write(f"- Related Screens: {step['related_screens']}\n")
            f.write(f"- Trace Coverage: {step['trace_coverage']}%\n\n")
            
            if len(step['key_operations']) > 0:
                f.write(f"**Key Operations:**\n")
                for op in step['key_operations'][:5]:
                    f.write(f"- `{op['http_method']} {op['path_or_route']}`\n")
                f.write(f"\n")
            
            f.write(f"---\n\n")
        
        f.write(f"\n**Status:** {'✅ COMPLETE' if summary['journey_trace_coverage'] >= 99 else '⚠️ NEEDS WORK'}\n")


if __name__ == "__main__":
    main()

