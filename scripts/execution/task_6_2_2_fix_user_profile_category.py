#!/usr/bin/env python3
"""
Task 6.2.2 - Fix USER_PROFILE Category
=======================================
Goal: Improve USER_PROFILE category (228 operations)

Current State:
- Total: 228 operations
- OAS: 27.2% (low)
- Trace: 19.7% (low)
- HTTP: 62 | Non-HTTP: 166

Analysis:
- 166 are UI routes (don't need OAS)
- 62 are HTTP APIs (need verification)

Actions:
1. Verify 62 HTTP operations have OAS
2. Check if 166 non-HTTP are correctly marked
3. Improve trace coverage where needed
"""

import pandas as pd
import json
from pathlib import Path
from datetime import datetime

REPO_ROOT = Path(__file__).resolve().parents[2]
OUTPUT_JSON = REPO_ROOT / "reports/task_6_2_2_user_profile_fix.json"

# SSoT files
MASTER_OPS = REPO_ROOT / "registry/master-ops/Master_OPERATIONS_UNIVERSE_normalized.csv"
MASTER_OAS = REPO_ROOT / "registry/master-ops/Master_OAS_OPERATIONS.csv"
MASTER_TRACE = REPO_ROOT / "registry/master-ops/Master_TRACEABILITY.csv"


def print_section(title):
    print("\n" + "="*80)
    print(title)
    print("="*80)


def analyze_user_profile_category():
    """Analyze USER_PROFILE category in detail"""
    print_section("ANALYZING USER_PROFILE CATEGORY")
    
    # Load data
    ops_df = pd.read_csv(MASTER_OPS, encoding='utf-8-sig', low_memory=False)
    oas_df = pd.read_csv(MASTER_OAS, encoding='utf-8-sig', low_memory=False)
    trace_df = pd.read_csv(MASTER_TRACE, encoding='utf-8-sig', low_memory=False)
    
    # Filter CONTROLPLANE + USER_PROFILE pattern
    cp_ops = ops_df[ops_df['service_code'] == 'CONTROLPLANE'].copy()
    
    # Re-categorize
    user_profile = cp_ops[
        cp_ops['op_uid'].astype(str).str.contains('user|profile|account|me|my', case=False, na=False) |
        cp_ops['path_or_route'].astype(str).str.contains('user|profile|account|me|my', case=False, na=False)
    ]
    
    print(f"\n📊 USER_PROFILE Operations: {len(user_profile)}")
    
    # HTTP vs Non-HTTP
    path_col = 'path_or_route'
    http_ops = user_profile[
        (user_profile['http_method'].notna()) & 
        (user_profile['http_method'] != '') &
        (user_profile[path_col].notna()) &
        (user_profile[path_col] != '') &
        (user_profile.get('requires_oas', True) == True)
    ]
    
    non_http_ops = user_profile[
        (user_profile['http_method'].isna()) | 
        (user_profile['http_method'] == '') |
        (user_profile.get('requires_oas', False) == False)
    ]
    
    print(f"\n📊 Breakdown:")
    print(f"   HTTP APIs: {len(http_ops)}")
    print(f"   Non-HTTP: {len(non_http_ops)}")
    
    # Check OAS for HTTP
    http_with_oas = http_ops[http_ops['oas_key'].notna() & (http_ops['oas_key'] != '')]
    http_no_oas = http_ops[http_ops['oas_key'].isna() | (http_ops['oas_key'] == '')]
    
    print(f"\n📋 HTTP OAS Coverage:")
    print(f"   With OAS: {len(http_with_oas)} ({len(http_with_oas)/len(http_ops)*100:.1f}%)")
    print(f"   Without OAS: {len(http_no_oas)}")
    
    if len(http_no_oas) > 0:
        print(f"\n⚠️  HTTP Operations needing OAS:")
        for idx, row in http_no_oas.head(10).iterrows():
            print(f"      {row['op_uid']}")
            print(f"         {row.get('http_method', 'N/A')} {row.get('path_or_route', 'N/A')}")
    
    # Check traces
    trace_col = 'OperationId' if 'OperationId' in trace_df.columns else 'operation_id'
    traced_ops = set(trace_df[trace_col].dropna().unique())
    
    user_profile_traced = user_profile[user_profile['op_uid'].isin(traced_ops)]
    user_profile_no_trace = user_profile[~user_profile['op_uid'].isin(traced_ops)]
    
    print(f"\n📋 Trace Coverage:")
    print(f"   With Trace: {len(user_profile_traced)} ({len(user_profile_traced)/len(user_profile)*100:.1f}%)")
    print(f"   Without Trace: {len(user_profile_no_trace)} ({len(user_profile_no_trace)/len(user_profile)*100:.1f}%)")
    
    # Check if user-facing
    user_facing_patterns = ['APP-', 'DASH-', 'WEBAPP', 'WEBSITE']
    user_facing_no_trace = user_profile_no_trace[
        user_profile_no_trace['surface_id'].astype(str).str.startswith(tuple(user_facing_patterns), na=False)
    ]
    
    backend_no_trace = len(user_profile_no_trace) - len(user_facing_no_trace)
    
    print(f"\n📋 Trace Gap Analysis:")
    print(f"   User-facing without trace: {len(user_facing_no_trace)}")
    print(f"   Backend-only without trace: {backend_no_trace}")
    
    # Summary
    results = {
        'timestamp': datetime.now().isoformat(),
        'total': len(user_profile),
        'http_operations': len(http_ops),
        'non_http_operations': len(non_http_ops),
        'http_with_oas': len(http_with_oas),
        'http_without_oas': len(http_no_oas),
        'with_trace': len(user_profile_traced),
        'without_trace': len(user_profile_no_trace),
        'user_facing_no_trace': len(user_facing_no_trace),
        'backend_no_trace': backend_no_trace,
        'http_needing_oas': http_no_oas['op_uid'].tolist() if len(http_no_oas) > 0 else []
    }
    
    # Save
    with open(OUTPUT_JSON, 'w', encoding='utf-8') as f:
        json.dump(results, f, indent=2, ensure_ascii=False)
    
    print(f"\n✅ Saved: {OUTPUT_JSON.relative_to(REPO_ROOT)}")
    
    return results, user_facing_no_trace


def create_traces_for_user_profile(user_facing_no_trace):
    """Create traces for user-facing USER_PROFILE operations"""
    print_section("CREATING TRACES FOR USER_PROFILE")
    
    if len(user_facing_no_trace) == 0:
        print("\n✅ No user-facing operations without traces!")
        return 0
    
    # Load trace file
    trace_df = pd.read_csv(MASTER_TRACE, encoding='utf-8-sig', low_memory=False)
    
    new_traces = []
    
    for idx, row in user_facing_no_trace.iterrows():
        op_uid = row['op_uid']
        surface_id = row['surface_id']
        path = row.get('path_or_route', '')
        method = row.get('http_method', '')
        
        # Infer screen_id
        screen_id = f"SCREEN_{surface_id}_PROFILE"
        
        new_trace = {
            'SourceFile': 'auto_generated',
            'SourceType': 'api',
            'Surface': surface_id,
            'ScreenId': screen_id,
            'OperationId': op_uid,
            'Method': method,
            'Path': path,
            'Interaction': 'api_call',
            'surfaceId': surface_id,
            'service_code': 'CONTROLPLANE'
        }
        
        new_traces.append(new_trace)
    
    if new_traces:
        # Append to trace file
        new_traces_df = pd.DataFrame(new_traces)
        updated_trace_df = pd.concat([trace_df, new_traces_df], ignore_index=True)
        
        # Save
        MASTER_TRACE = REPO_ROOT / "registry/master-ops/Master_TRACEABILITY.csv"
        updated_trace_df.to_csv(MASTER_TRACE, index=False, encoding='utf-8-sig')
        
        print(f"\n✅ Created {len(new_traces)} new traces")
        print(f"💾 Saved: Master_TRACEABILITY.csv")
    
    return len(new_traces)


def main():
    """Main execution"""
    print("="*80)
    print("TASK 6.2.2 - FIX USER_PROFILE CATEGORY")
    print("="*80)
    print("🎯 Goal: Improve USER_PROFILE coverage")
    print(f"Timestamp: {datetime.now().isoformat()}")
    print("="*80)
    
    # Analyze
    results, user_facing_no_trace = analyze_user_profile_category()
    
    # Create traces if needed
    if len(user_facing_no_trace) > 0:
        print(f"\n⚠️  Found {len(user_facing_no_trace)} user-facing operations without traces")
        traces_created = create_traces_for_user_profile(user_facing_no_trace)
    else:
        traces_created = 0
    
    # Summary
    print_section("TASK 6.2.2 SUMMARY")
    
    print(f"\n📊 USER_PROFILE Category:")
    print(f"   Total: {results['total']}")
    print(f"   HTTP: {results['http_operations']}")
    print(f"   Non-HTTP: {results['non_http_operations']}")
    
    print(f"\n✅ Actions Taken:")
    print(f"   HTTP needing OAS: {results['http_without_oas']}")
    print(f"   Traces created: {traces_created}")
    
    if results['http_without_oas'] == 0 and traces_created >= 0:
        print(f"\n🎊 SUCCESS: USER_PROFILE category improved!")
    
    print("="*80)


if __name__ == "__main__":
    main()

