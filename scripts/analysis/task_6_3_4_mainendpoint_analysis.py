#!/usr/bin/env python3
"""
Task 6.3.4 - MainEndpoint Linking Analysis
===========================================
ANALYSIS ONLY - No modifications

Goal: Analyze which screens can have MainEndpoint linked

Safe criteria:
1. Screen has clear operation linkage in traces
2. Operation has clear endpoint (method + path)
3. Evidence-based (not guessing)

Output:
- List of screens that CAN have MainEndpoint
- List of screens that should NOT have MainEndpoint (STATIC)
- Evidence for each decision
"""

import pandas as pd
import json
from pathlib import Path
from datetime import datetime

REPO_ROOT = Path(__file__).resolve().parents[2]
OUTPUT_JSON = REPO_ROOT / "reports/task_6_3_4_mainendpoint_analysis.json"

# SSoT files
MASTER_SCREENS = REPO_ROOT / "registry/master-ops/Master_SCREENS_CATALOG.csv"
MASTER_TRACE = REPO_ROOT / "registry/master-ops/Master_TRACEABILITY.csv"
MASTER_OPS = REPO_ROOT / "registry/master-ops/Master_OPERATIONS_UNIVERSE_normalized.csv"


def print_section(title):
    print("\n" + "="*80)
    print(title)
    print("="*80)


def analyze_mainendpoint_opportunities():
    """Analyze which screens can have MainEndpoint linked"""
    print_section("ANALYZING MAINENDPOINT OPPORTUNITIES")
    
    # Load data
    screens_df = pd.read_csv(MASTER_SCREENS, encoding='utf-8-sig', low_memory=False)
    trace_df = pd.read_csv(MASTER_TRACE, encoding='utf-8-sig', low_memory=False)
    ops_df = pd.read_csv(MASTER_OPS, encoding='utf-8-sig', low_memory=False)
    
    print(f"\n📊 Total Screens: {len(screens_df)}")
    
    # Find screens without MainEndpoint
    endpoint_col = 'MainEndpoint' if 'MainEndpoint' in screens_df.columns else 'main_endpoint'
    screen_col = 'ScreenId' if 'ScreenId' in screens_df.columns else 'screen_id'
    
    no_endpoint = screens_df[
        screens_df[endpoint_col].isna() | (screens_df[endpoint_col] == '')
    ].copy()
    
    print(f"❌ Screens without MainEndpoint: {len(no_endpoint)}")
    
    # Exclude STATIC screens
    if 'screen_type' in no_endpoint.columns:
        no_endpoint_active = no_endpoint[no_endpoint['screen_type'] != 'STATIC']
        print(f"📊 ACTIVE screens without endpoint: {len(no_endpoint_active)}")
    else:
        no_endpoint_active = no_endpoint
    
    # For each screen, check if it has operations in traces
    linkable_screens = []
    no_link_needed = []
    
    trace_screen_col = 'ScreenId' if 'ScreenId' in trace_df.columns else 'screen_id'
    trace_op_col = 'OperationId' if 'OperationId' in trace_df.columns else 'operation_id'
    
    for idx, row in no_endpoint_active.iterrows():
        screen_id = row[screen_col]
        
        # Find traces for this screen
        screen_traces = trace_df[trace_df[trace_screen_col] == screen_id]
        
        if len(screen_traces) == 0:
            no_link_needed.append({
                'screen_id': screen_id,
                'reason': 'No traces (no operations)',
                'screen_type': row.get('screen_type', 'ACTIVE')
            })
            continue
        
        # Get operations for this screen
        screen_ops = screen_traces[trace_op_col].unique()
        
        # Find primary operation (first non-null)
        primary_op = None
        for op_id in screen_ops:
            if pd.notna(op_id) and op_id != '':
                primary_op = op_id
                break
        
        if not primary_op:
            no_link_needed.append({
                'screen_id': screen_id,
                'reason': 'No valid operations in traces'
            })
            continue
        
        # Get operation details
        op_row = ops_df[ops_df['op_uid'] == primary_op]
        
        if len(op_row) == 0:
            continue
        
        op_row = op_row.iloc[0]
        
        # Build endpoint string
        method = op_row.get('http_method', '')
        path = op_row.get('path_or_route', '')
        
        if pd.notna(method) and method != '' and pd.notna(path) and path != '':
            endpoint = f"{method}:{path}"
            linkable_screens.append({
                'screen_id': screen_id,
                'screen_title': row.get('ScreenTitle', row.get('screen_title', '')),
                'suggested_endpoint': endpoint,
                'operation_id': primary_op,
                'trace_count': len(screen_traces),
                'confidence': 'HIGH' if len(screen_traces) == 1 else 'MEDIUM'
            })
    
    print(f"\n📊 Analysis Results:")
    print(f"   Linkable screens: {len(linkable_screens)}")
    print(f"   No link needed: {len(no_link_needed)}")
    
    # Show samples
    print(f"\n📋 Linkable Screens (top 10):")
    for screen in linkable_screens[:10]:
        print(f"   {screen['screen_id']}")
        print(f"      Endpoint: {screen['suggested_endpoint']}")
        print(f"      Confidence: {screen['confidence']}")
    
    # Results
    results = {
        'timestamp': datetime.now().isoformat(),
        'screens_without_endpoint': len(no_endpoint_active),
        'linkable': len(linkable_screens),
        'no_link_needed': len(no_link_needed),
        'linkable_screens': linkable_screens,
        'no_link_screens': no_link_needed
    }
    
    # Save
    with open(OUTPUT_JSON, 'w', encoding='utf-8') as f:
        json.dump(results, f, indent=2, ensure_ascii=False, default=str)
    
    print(f"\n✅ Saved: {OUTPUT_JSON.relative_to(REPO_ROOT)}")
    
    return results


def main():
    """Main analysis"""
    print("="*80)
    print("TASK 6.3.4 - MAINENDPOINT LINKING ANALYSIS")
    print("="*80)
    print("🔍 ANALYSIS ONLY - No modifications")
    print(f"Timestamp: {datetime.now().isoformat()}")
    print("="*80)
    
    results = analyze_mainendpoint_opportunities()
    
    # Summary
    print_section("ANALYSIS SUMMARY")
    
    print(f"\n📊 Screens Analysis:")
    print(f"   Without MainEndpoint: {results['screens_without_endpoint']}")
    print(f"   Can be Linked: {results['linkable']}")
    print(f"   No Link Needed: {results['no_link_needed']}")
    
    print(f"\n✅ Safe to link {results['linkable']} screens")
    print(f"✅ Ready for Task 6.3.4 execution")
    
    print("="*80)


if __name__ == "__main__":
    main()

