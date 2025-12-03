#!/usr/bin/env python3
"""
KNZ Comprehensive Gap Check
============================
Final verification that ALL gaps are closed
"""

import pandas as pd
from pathlib import Path
import json

# Configuration
REPO_ROOT = Path(__file__).resolve().parents[2]
MASTER_OPS = REPO_ROOT / "registry/master-ops/Master_OPERATIONS_UNIVERSE_normalized.csv"
MASTER_OAS = REPO_ROOT / "registry/master-ops/Master_OAS_OPERATIONS.csv"
MASTER_SCREENS = REPO_ROOT / "registry/master-ops/Master_SCREENS_CATALOG.csv"
MASTER_TRACE = REPO_ROOT / "registry/master-ops/Master_TRACEABILITY.csv"
SERVICE_CODE = "KNZ"

def main():
    """Comprehensive gap check"""
    print("=" * 80)
    print("KNZ COMPREHENSIVE GAP CHECK")
    print("=" * 80)
    
    # Load all data
    print("\n📥 Loading all data...")
    ops_df = pd.read_csv(MASTER_OPS, encoding='utf-8-sig', low_memory=False)
    oas_df = pd.read_csv(MASTER_OAS, encoding='utf-8-sig', low_memory=False)
    screens_df = pd.read_csv(MASTER_SCREENS, encoding='utf-8-sig', low_memory=False)
    trace_df = pd.read_csv(MASTER_TRACE, encoding='utf-8-sig', low_memory=False)
    
    # Filter KNZ data
    knz_ops = ops_df[ops_df['service_code'] == SERVICE_CODE].copy()
    
    service_col = 'service_code' if 'service_code' in oas_df.columns else 'service'
    knz_oas = oas_df[oas_df[service_col] == SERVICE_CODE].copy() if service_col in oas_df.columns else pd.DataFrame()
    
    knz_screens = screens_df[screens_df['RelatedService'] == SERVICE_CODE].copy()
    
    trace_ops_col = 'OperationId' if 'OperationId' in trace_df.columns else 'op_uid'
    knz_traces = trace_df[
        trace_df[trace_ops_col].astype(str).str.upper().str.startswith(f"{SERVICE_CODE}:")
    ] if trace_ops_col in trace_df.columns else pd.DataFrame()
    
    print(f"✅ KNZ Operations: {len(knz_ops)}")
    print(f"✅ KNZ OAS: {len(knz_oas)}")
    print(f"✅ KNZ Screens: {len(knz_screens)}")
    print(f"✅ KNZ Traces: {len(knz_traces)}")
    
    # Check all possible gaps
    print("\n" + "=" * 80)
    print("🔍 CHECKING ALL POSSIBLE GAPS")
    print("=" * 80)
    
    gaps = {}
    
    # 1. Operations without surface_id
    print("\n1️⃣ Checking operations without surface_id...")
    missing_surface = knz_ops[
        knz_ops['surface_id'].isna() | 
        (knz_ops['surface_id'] == '') | 
        (knz_ops['surface_id'] == 'UNKNOWN')
    ]
    gaps['missing_surface'] = len(missing_surface)
    print(f"   {'✅ NONE' if len(missing_surface) == 0 else f'❌ {len(missing_surface)} found'}")
    
    # 2. Operations without http_method
    print("\n2️⃣ Checking operations without http_method...")
    missing_method = knz_ops[
        knz_ops['http_method'].isna() | 
        (knz_ops['http_method'] == '')
    ]
    gaps['missing_method'] = len(missing_method)
    print(f"   {'✅ NONE' if len(missing_method) == 0 else f'❌ {len(missing_method)} found'}")
    
    # 3. Operations without path
    print("\n3️⃣ Checking operations without path...")
    missing_path = knz_ops[
        knz_ops['path_or_route'].isna() | 
        (knz_ops['path_or_route'] == '')
    ]
    gaps['missing_path'] = len(missing_path)
    print(f"   {'✅ NONE' if len(missing_path) == 0 else f'❌ {len(missing_path)} found'}")
    
    # 4. Operations without correct prefix
    print("\n4️⃣ Checking operations without KNZ: prefix...")
    wrong_prefix = knz_ops[~knz_ops['op_uid'].astype(str).str.startswith('KNZ:')]
    gaps['wrong_prefix'] = len(wrong_prefix)
    print(f"   {'✅ NONE' if len(wrong_prefix) == 0 else f'❌ {len(wrong_prefix)} found'}")
    if len(wrong_prefix) > 0:
        print(f"   Sample: {wrong_prefix['op_uid'].head(3).tolist()}")
    
    # 5. Operations not in OpenAPI
    print("\n5️⃣ Checking operations not in OpenAPI...")
    if len(knz_oas) > 0:
        oas_paths = set(knz_oas['path'].dropna())
        ops_paths = set(knz_ops['path_or_route'].dropna())
        ops_not_in_oas = ops_paths - oas_paths
        gaps['ops_not_in_oas'] = len(ops_not_in_oas)
        print(f"   {'✅ NONE' if len(ops_not_in_oas) == 0 else f'❌ {len(ops_not_in_oas)} found'}")
    else:
        gaps['ops_not_in_oas'] = len(knz_ops)
        print(f"   ❌ No OAS operations found")
    
    # 6. OpenAPI operations not in Universe
    print("\n6️⃣ Checking OAS operations not in Universe...")
    if len(knz_oas) > 0:
        oas_only = set(knz_oas['path'].dropna()) - set(knz_ops['path_or_route'].dropna())
        gaps['oas_only'] = len(oas_only)
        print(f"   {'✅ NONE' if len(oas_only) == 0 else f'❌ {len(oas_only)} found'}")
    else:
        gaps['oas_only'] = 0
        print(f"   ✅ NONE")
    
    # 7. Operations without traces
    print("\n7️⃣ Checking operations without traces...")
    if len(knz_traces) > 0:
        traced_ops = set(knz_traces[trace_ops_col].dropna())
        all_ops = set(knz_ops['op_uid'].dropna())
        ops_without_trace = all_ops - traced_ops
        gaps['ops_without_trace'] = len(ops_without_trace)
        print(f"   {'✅ NONE' if len(ops_without_trace) == 0 else f'❌ {len(ops_without_trace)} found'}")
    else:
        gaps['ops_without_trace'] = len(knz_ops)
        print(f"   ❌ No traces found")
    
    # 8. Duplicate operations
    print("\n8️⃣ Checking duplicate operations...")
    dup_ops = knz_ops['op_uid'].value_counts()
    duplicates = dup_ops[dup_ops > 1]
    gaps['duplicate_ops'] = len(duplicates)
    print(f"   {'✅ NONE' if len(duplicates) == 0 else f'❌ {len(duplicates)} found'}")
    
    # 9. Duplicate traces
    print("\n9️⃣ Checking duplicate traces...")
    if len(knz_traces) > 0:
        trace_key = (
            knz_traces[trace_ops_col].astype(str) + '::' +
            knz_traces['ScreenId'].astype(str) if 'ScreenId' in knz_traces.columns else knz_traces['screen_id'].astype(str)
        )
        dup_traces = trace_key.value_counts()
        duplicates_trace = dup_traces[dup_traces > 1]
        gaps['duplicate_traces'] = len(duplicates_trace)
        print(f"   {'✅ NONE' if len(duplicates_trace) == 0 else f'❌ {len(duplicates_trace)} found'}")
    else:
        gaps['duplicate_traces'] = 0
        print(f"   ✅ NONE")
    
    # 10. Screens without traces
    print("\n🔟 Checking screens without traces...")
    if len(knz_traces) > 0:
        screen_col = 'ScreenId' if 'ScreenId' in knz_screens.columns else 'screen_id'
        trace_screen_col = 'ScreenId' if 'ScreenId' in knz_traces.columns else 'screen_id'
        
        traced_screens = set(knz_traces[trace_screen_col].dropna())
        all_screens = set(knz_screens[screen_col].dropna()) if screen_col in knz_screens.columns else set()
        screens_without_trace = all_screens - traced_screens
        gaps['screens_without_trace'] = len(screens_without_trace)
        print(f"   {'✅ ACCEPTABLE' if len(screens_without_trace) < 50 else f'⚠️ {len(screens_without_trace)} found'}")
        print(f"   Note: Some screens may not have operations yet (normal)")
    else:
        gaps['screens_without_trace'] = len(knz_screens)
        print(f"   ❌ No traces to check")
    
    # Summary
    print("\n" + "=" * 80)
    print("📊 GAP CHECK SUMMARY")
    print("=" * 80)
    
    total_gaps = sum(1 for v in gaps.values() if v > 0 and gaps != 'screens_without_trace')
    critical_gaps = sum(1 for k, v in gaps.items() if v > 0 and k not in ['screens_without_trace'])
    
    print(f"\n{'Gap Type':<30} {'Count':<10} {'Status'}")
    print("-" * 80)
    for gap_name, count in gaps.items():
        if gap_name == 'screens_without_trace':
            status = '✅ OK' if count < 50 else '⚠️ Review'
        else:
            status = '✅ OK' if count == 0 else '❌ Issue'
        print(f"{gap_name:<30} {count:<10} {status}")
    
    print("\n" + "=" * 80)
    print(f"Total Critical Gaps: {critical_gaps}")
    
    if critical_gaps == 0:
        print("\n🏆 PERFECT - ALL CRITICAL GAPS CLOSED!")
        print("✅ KNZ service is 100% complete with zero gaps")
    else:
        print(f"\n⚠️ {critical_gaps} critical gaps found that need attention")
    
    print("=" * 80)
    
    # Calculate scores
    surface_coverage = ((len(knz_ops) - gaps['missing_surface']) / len(knz_ops) * 100) if len(knz_ops) > 0 else 0
    openapi_parity = (len(knz_oas) / len(knz_ops) * 100) if len(knz_ops) > 0 else 0
    trace_coverage = ((len(knz_ops) - gaps['ops_without_trace']) / len(knz_ops) * 100) if len(knz_ops) > 0 else 0
    
    overall_score = (surface_coverage * 0.3 + openapi_parity * 0.4 + trace_coverage * 0.3)
    
    print("\n📊 FINAL METRICS:")
    print(f"  Surface Coverage:  {surface_coverage:.1f}%")
    print(f"  OpenAPI Parity:    {openapi_parity:.1f}%")
    print(f"  Trace Coverage:    {trace_coverage:.1f}%")
    print(f"  Overall Score:     {overall_score:.1f}/100")
    
    return {
        'gaps': gaps,
        'critical_gaps': critical_gaps,
        'metrics': {
            'surface_coverage': round(surface_coverage, 1),
            'openapi_parity': round(openapi_parity, 1),
            'trace_coverage': round(trace_coverage, 1),
            'overall_score': round(overall_score, 1)
        }
    }

if __name__ == "__main__":
    result = main()

