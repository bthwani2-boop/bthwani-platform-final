#!/usr/bin/env python3
"""
MRF Comprehensive Gap Check
============================
Final verification that ALL gaps are closed - 10 dimensions
"""

import pandas as pd
from pathlib import Path

# Configuration
REPO_ROOT = Path(__file__).resolve().parents[2]
MASTER_OPS = REPO_ROOT / "registry/master-ops/Master_OPERATIONS_UNIVERSE_normalized.csv"
MASTER_OAS = REPO_ROOT / "registry/master-ops/Master_OAS_OPERATIONS.csv"
MASTER_SCREENS = REPO_ROOT / "registry/master-ops/Master_SCREENS_CATALOG.csv"
MASTER_TRACE = REPO_ROOT / "registry/master-ops/Master_TRACEABILITY.csv"
SERVICE_CODE = "MRF"


def main():
    """Comprehensive gap check"""
    print("=" * 80)
    print("MRF COMPREHENSIVE GAP CHECK - 10 Dimensions")
    print("=" * 80)
    
    # Load data
    print("\n📥 Loading all data...")
    ops_df = pd.read_csv(MASTER_OPS, encoding='utf-8-sig', low_memory=False)
    oas_df = pd.read_csv(MASTER_OAS, encoding='utf-8-sig', low_memory=False)
    screens_df = pd.read_csv(MASTER_SCREENS, encoding='utf-8-sig', low_memory=False)
    trace_df = pd.read_csv(MASTER_TRACE, encoding='utf-8-sig', low_memory=False)
    
    # Filter MRF data
    mrf_ops = ops_df[ops_df['service_code'] == SERVICE_CODE].copy()
    
    service_col = 'service_code' if 'service_code' in oas_df.columns else 'service'
    mrf_oas = oas_df[oas_df[service_col] == SERVICE_CODE].copy() if service_col in oas_df.columns else pd.DataFrame()
    
    mrf_screens = screens_df[screens_df['RelatedService'] == SERVICE_CODE].copy()
    
    trace_ops_col = 'OperationId' if 'OperationId' in trace_df.columns else 'op_uid'
    mrf_traces = trace_df[
        trace_df[trace_ops_col].astype(str).str.startswith('MRF:')
    ] if trace_ops_col in trace_df.columns else pd.DataFrame()
    
    print(f"✅ MRF Operations: {len(mrf_ops)}")
    print(f"✅ MRF OAS: {len(mrf_oas)}")
    print(f"✅ MRF Screens: {len(mrf_screens)}")
    print(f"✅ MRF Traces: {len(mrf_traces)}")
    
    # Check all possible gaps
    print("\n" + "=" * 80)
    print("🔍 CHECKING ALL POSSIBLE GAPS (10 Dimensions)")
    print("=" * 80)
    
    gaps = {}
    
    # 1. Operations without surface_id
    print("\n1️⃣ Checking operations without surface_id...")
    missing_surface = mrf_ops[
        mrf_ops['surface_id'].isna() | 
        (mrf_ops['surface_id'] == '') | 
        (mrf_ops['surface_id'] == 'UNKNOWN')
    ]
    gaps['missing_surface'] = len(missing_surface)
    print(f"   {'✅ NONE' if len(missing_surface) == 0 else f'❌ {len(missing_surface)} found'}")
    
    # 2. Operations without http_method
    print("\n2️⃣ Checking operations without http_method...")
    missing_method = mrf_ops[
        mrf_ops['http_method'].isna() | 
        (mrf_ops['http_method'] == '')
    ]
    gaps['missing_method'] = len(missing_method)
    print(f"   {'✅ NONE' if len(missing_method) == 0 else f'❌ {len(missing_method)} found'}")
    
    # 3. Operations without path
    print("\n3️⃣ Checking operations without path...")
    missing_path = mrf_ops[
        mrf_ops['path_or_route'].isna() | 
        (mrf_ops['path_or_route'] == '')
    ]
    gaps['missing_path'] = len(missing_path)
    print(f"   {'✅ NONE' if len(missing_path) == 0 else f'❌ {len(missing_path)} found'}")
    
    # 4. Operations without correct prefix
    print("\n4️⃣ Checking operations without MRF: prefix...")
    wrong_prefix = mrf_ops[~mrf_ops['op_uid'].astype(str).str.startswith('MRF:')]
    gaps['wrong_prefix'] = len(wrong_prefix)
    print(f"   {'✅ NONE' if len(wrong_prefix) == 0 else f'❌ {len(wrong_prefix)} found'}")
    
    # 5. Operations not in OpenAPI
    print("\n5️⃣ Checking operations not in OpenAPI...")
    if len(mrf_oas) > 0:
        oas_paths = set(mrf_oas['path'].dropna())
        ops_paths = set(mrf_ops['path_or_route'].dropna())
        ops_not_in_oas = ops_paths - oas_paths
        gaps['ops_not_in_oas'] = len(ops_not_in_oas)
        print(f"   {'✅ NONE' if len(ops_not_in_oas) == 0 else f'❌ {len(ops_not_in_oas)} found'}")
    else:
        gaps['ops_not_in_oas'] = len(mrf_ops)
        print(f"   ❌ No OAS operations")
    
    # 6. OpenAPI operations not in Universe
    print("\n6️⃣ Checking OAS operations not in Universe...")
    if len(mrf_oas) > 0:
        oas_only = set(mrf_oas['path'].dropna()) - set(mrf_ops['path_or_route'].dropna())
        gaps['oas_only'] = len(oas_only)
        print(f"   {'✅ NONE' if len(oas_only) == 0 else f'❌ {len(oas_only)} found'}")
    else:
        gaps['oas_only'] = 0
        print(f"   ✅ NONE")
    
    # 7. Operations without traces
    print("\n7️⃣ Checking operations without traces...")
    if len(mrf_traces) > 0:
        traced_ops = set(mrf_traces[trace_ops_col].dropna())
        all_ops = set(mrf_ops['op_uid'].dropna())
        ops_without_trace = all_ops - traced_ops
        gaps['ops_without_trace'] = len(ops_without_trace)
        print(f"   {'✅ NONE' if len(ops_without_trace) == 0 else f'❌ {len(ops_without_trace)} found'}")
    else:
        gaps['ops_without_trace'] = len(mrf_ops)
        print(f"   ❌ No traces")
    
    # 8. Duplicate operations
    print("\n8️⃣ Checking duplicate operations...")
    dup_ops = mrf_ops['op_uid'].value_counts()
    duplicates = dup_ops[dup_ops > 1]
    gaps['duplicate_ops'] = len(duplicates)
    print(f"   {'✅ NONE' if len(duplicates) == 0 else f'❌ {len(duplicates)} found'}")
    
    # 9. Duplicate traces
    print("\n9️⃣ Checking duplicate traces...")
    if len(mrf_traces) > 0:
        screen_col = 'ScreenId' if 'ScreenId' in mrf_traces.columns else 'screen_id'
        if screen_col in mrf_traces.columns:
            trace_key = (
                mrf_traces[trace_ops_col].astype(str) + '::' +
                mrf_traces[screen_col].astype(str)
            )
            dup_traces = trace_key.value_counts()
            duplicates_trace = dup_traces[dup_traces > 1]
            gaps['duplicate_traces'] = len(duplicates_trace)
            print(f"   {'✅ NONE' if len(duplicates_trace) == 0 else f'❌ {len(duplicates_trace)} found'}")
        else:
            gaps['duplicate_traces'] = 0
            print(f"   ✅ NONE")
    else:
        gaps['duplicate_traces'] = 0
        print(f"   ✅ NONE")
    
    # 10. Screens without traces
    print("\n🔟 Checking screens without traces...")
    if len(mrf_traces) > 0:
        screen_id_col = 'ScreenId' if 'ScreenId' in mrf_screens.columns else 'screen_id'
        trace_screen_col = 'ScreenId' if 'ScreenId' in mrf_traces.columns else 'screen_id'
        
        if screen_id_col in mrf_screens.columns and trace_screen_col in mrf_traces.columns:
            traced_screens = set(mrf_traces[trace_screen_col].dropna())
            all_screens = set(mrf_screens[screen_id_col].dropna())
            screens_without_trace = all_screens - traced_screens
            gaps['screens_without_trace'] = len(screens_without_trace)
            print(f"   {len(screens_without_trace)} screens (some may not need traces - normal)")
        else:
            gaps['screens_without_trace'] = len(mrf_screens)
    else:
        gaps['screens_without_trace'] = len(mrf_screens)
    
    # Summary
    print("\n" + "=" * 80)
    print("📊 GAP CHECK SUMMARY")
    print("=" * 80)
    
    critical_gaps = sum(1 for k, v in gaps.items() if v > 0 and k != 'screens_without_trace')
    
    print(f"\n{'Gap Type':<30} {'Count':<10} {'Status'}")
    print("-" * 80)
    for gap_name, count in gaps.items():
        if gap_name == 'screens_without_trace':
            status = '✅ OK' if count < 20 else '⚠️ Review'
        else:
            status = '✅ OK' if count == 0 else '❌ Issue'
        print(f"{gap_name:<30} {count:<10} {status}")
    
    print("\n" + "=" * 80)
    print(f"Total Critical Gaps: {critical_gaps}")
    
    if critical_gaps == 0:
        print("\n🏆 PERFECT - ALL CRITICAL GAPS CLOSED!")
        print("✅ MRF service is 100% complete with zero gaps")
    else:
        print(f"\n⚠️ {critical_gaps} critical gaps found")
    
    print("=" * 80)
    
    # Calculate scores
    surface_coverage = ((len(mrf_ops) - gaps['missing_surface']) / len(mrf_ops) * 100) if len(mrf_ops) > 0 else 0
    openapi_parity = (len(mrf_oas) / len(mrf_ops) * 100) if len(mrf_ops) > 0 else 0
    trace_coverage = ((len(mrf_ops) - gaps['ops_without_trace']) / len(mrf_ops) * 100) if len(mrf_ops) > 0 else 0
    
    overall_score = (surface_coverage * 0.3 + openapi_parity * 0.4 + trace_coverage * 0.3)
    
    print("\n📊 FINAL METRICS:")
    print(f"  Surface Coverage:  {surface_coverage:.1f}%")
    print(f"  OpenAPI Parity:    {openapi_parity:.1f}%")
    print(f"  Trace Coverage:    {trace_coverage:.1f}%")
    print(f"  Overall Score:     {overall_score:.1f}/100")
    
    if overall_score >= 100:
        print(f"\n🏆 PERFECT - 100/100 score with zero gaps!")
    
    return {
        'gaps': gaps,
        'critical_gaps': critical_gaps,
        'scores': {
            'surface': round(surface_coverage, 1),
            'openapi': round(openapi_parity, 1),
            'trace': round(trace_coverage, 1),
            'overall': round(overall_score, 1)
        }
    }


if __name__ == "__main__":
    main()

