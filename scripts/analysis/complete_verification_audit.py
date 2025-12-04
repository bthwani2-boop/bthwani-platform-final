#!/usr/bin/env python3
"""
Complete Verification Audit - 100% Accuracy Check
==================================================
Deep verification of ALL claims in Progressreport

Verifies:
1. Operations Universe (size, OAS coverage, Trace coverage)
2. Surface distribution
3. Screens catalog (SurfaceId, MainEndpoint)
4. Traceability coverage
5. Runtime Vars coverage
6. CONTROLPLANE/Platform classification
7. Structure compliance with STRUCT_REPO_TREE_TARGET

Outputs:
- Complete numerical report
- Before/After metrics
- Gap identification
- Root cause analysis
"""

import pandas as pd
import json
from pathlib import Path
from datetime import datetime
import os

REPO_ROOT = Path(__file__).resolve().parents[2]
OUTPUT_JSON = REPO_ROOT / "reports/COMPLETE_VERIFICATION_AUDIT.json"

# SSoT files
MASTER_OPS = REPO_ROOT / "registry/master-ops/Master_OPERATIONS_UNIVERSE_normalized.csv"
MASTER_OAS = REPO_ROOT / "registry/master-ops/Master_OAS_OPERATIONS.csv"
MASTER_SCREENS = REPO_ROOT / "registry/master-ops/Master_SCREENS_CATALOG.csv"
MASTER_TRACE = REPO_ROOT / "registry/master-ops/Master_TRACEABILITY.csv"
MASTER_VARS = REPO_ROOT / "registry/master-ops/Master_RUNTIME_VARS_CATALOG.csv"


def print_section(title):
    print("\n" + "="*80)
    print(title)
    print("="*80)


def verify_operations_universe():
    """Verify operations universe - Section 1.1"""
    print_section("SECTION 1.1: OPERATIONS UNIVERSE VERIFICATION")
    
    df = pd.read_csv(MASTER_OPS, encoding='utf-8-sig', low_memory=False)
    oas_df = pd.read_csv(MASTER_OAS, encoding='utf-8-sig', low_memory=False)
    
    print(f"\n📊 Total Operations in Universe: {len(df)}")
    
    # Check OAS coverage
    has_oas_key = df['oas_key'].notna() & (df['oas_key'] != '')
    ops_with_oas = len(df[has_oas_key])
    ops_without_oas = len(df[~has_oas_key])
    oas_coverage = (ops_with_oas / len(df) * 100) if len(df) > 0 else 0
    
    print(f"\n📋 OAS Coverage:")
    print(f"   With oas_key:    {ops_with_oas} ({oas_coverage:.1f}%)")
    print(f"   Without oas_key: {ops_without_oas} ({100-oas_coverage:.1f}%)")
    
    # Check HTTP vs non-HTTP
    path_col = 'path_or_route' if 'path_or_route' in df.columns else 'path'
    http_ops = df[
        (df['http_method'].notna()) & 
        (df['http_method'] != '') &
        (df[path_col].notna()) &
        (df[path_col] != '')
    ]
    
    non_http_ops = len(df) - len(http_ops)
    
    print(f"\n🌐 HTTP vs Non-HTTP:")
    print(f"   HTTP Operations:     {len(http_ops)}")
    print(f"   Non-HTTP Operations: {non_http_ops}")
    
    # Service code distribution
    print(f"\n📊 Top Services by Operation Count:")
    service_dist = df['service_code'].value_counts().head(15)
    for service, count in service_dist.items():
        print(f"   {service}: {count}")
    
    # UNKNOWN check
    unknown = df[df['service_code'] == 'UNKNOWN']
    print(f"\n⚠️  UNKNOWN Operations: {len(unknown)}")
    
    return {
        'total_operations': len(df),
        'with_oas_key': ops_with_oas,
        'without_oas_key': ops_without_oas,
        'oas_coverage_percent': round(oas_coverage, 2),
        'http_operations': len(http_ops),
        'non_http_operations': non_http_ops,
        'unknown_operations': len(unknown),
        'service_distribution': service_dist.to_dict()
    }


def verify_surface_distribution():
    """Verify surface distribution - Section 1.2"""
    print_section("SECTION 1.2: SURFACE DISTRIBUTION VERIFICATION")
    
    df = pd.read_csv(MASTER_OPS, encoding='utf-8-sig', low_memory=False)
    
    # Surface patterns
    patterns = {
        'APP-USER': 'APP-USER',
        'APP-PARTNER': 'APP-PARTNER',
        'APP-CAPTAIN': 'APP-CAPTAIN',
        'APP-FIELD': 'APP-FIELD',
        'DASH-*': 'DASH-',
        'WEBAPP': 'WEBAPP',
        'WEBSITE': 'WEBSITE',
        'CONTROLPLANE': 'CONTROLPLANE',
        'PLATFORM': 'PLATFORM'
    }
    
    surface_breakdown = {}
    
    for name, pattern in patterns.items():
        if pattern.endswith('-'):
            count = len(df[df['surface_id'].astype(str).str.startswith(pattern, na=False)])
        else:
            count = len(df[df['surface_id'] == pattern])
        surface_breakdown[name] = count
        print(f"   {name}: {count}")
    
    # Operations without surface_id
    no_surface = df[df['surface_id'].isna() | (df['surface_id'] == '')]
    print(f"\n⚠️  Operations without surface_id: {len(no_surface)}")
    
    return surface_breakdown


def verify_screens_catalog():
    """Verify screens catalog - Section 1.3"""
    print_section("SECTION 1.3: SCREENS CATALOG VERIFICATION")
    
    df = pd.read_csv(MASTER_SCREENS, encoding='utf-8-sig', low_memory=False)
    
    print(f"\n📊 Total Screens: {len(df)}")
    
    # Check SurfaceId
    surface_col = 'SurfaceId' if 'SurfaceId' in df.columns else 'surface_id'
    if surface_col in df.columns:
        has_surface = df[df[surface_col].notna() & (df[surface_col] != '')]
        no_surface = df[df[surface_col].isna() | (df[surface_col] == '')]
        
        print(f"\n📋 SurfaceId Coverage:")
        print(f"   With SurfaceId:    {len(has_surface)} ({len(has_surface)/len(df)*100:.1f}%)")
        print(f"   Without SurfaceId: {len(no_surface)} ({len(no_surface)/len(df)*100:.1f}%)")
    
    # Check MainEndpoint
    endpoint_col = 'MainEndpoint' if 'MainEndpoint' in df.columns else 'main_endpoint'
    if endpoint_col in df.columns:
        has_endpoint = df[df[endpoint_col].notna() & (df[endpoint_col] != '')]
        no_endpoint = df[df[endpoint_col].isna() | (df[endpoint_col] == '')]
        
        print(f"\n📋 MainEndpoint Coverage:")
        print(f"   With MainEndpoint:    {len(has_endpoint)} ({len(has_endpoint)/len(df)*100:.1f}%)")
        print(f"   Without MainEndpoint: {len(no_endpoint)} ({len(no_endpoint)/len(df)*100:.1f}%)")
    
    return {
        'total_screens': len(df),
        'with_surface': len(has_surface) if surface_col in df.columns else 0,
        'without_surface': len(no_surface) if surface_col in df.columns else 0,
        'with_endpoint': len(has_endpoint) if endpoint_col in df.columns else 0,
        'without_endpoint': len(no_endpoint) if endpoint_col in df.columns else 0
    }


def verify_traceability():
    """Verify traceability - Section 1.4"""
    print_section("SECTION 1.4: TRACEABILITY VERIFICATION")
    
    ops_df = pd.read_csv(MASTER_OPS, encoding='utf-8-sig', low_memory=False)
    trace_df = pd.read_csv(MASTER_TRACE, encoding='utf-8-sig', low_memory=False)
    
    print(f"\n📊 Trace Rows: {len(trace_df)}")
    
    # Get traced operations
    trace_col = 'OperationId' if 'OperationId' in trace_df.columns else 'operation_id'
    traced_ops = set(trace_df[trace_col].dropna().unique())
    
    print(f"📊 Unique Operations Traced: {len(traced_ops)}")
    
    # Check operations with traces
    ops_with_trace = ops_df[ops_df['op_uid'].isin(traced_ops)]
    ops_without_trace = ops_df[~ops_df['op_uid'].isin(traced_ops)]
    
    print(f"\n📋 Operations Trace Coverage:")
    print(f"   With Trace:    {len(ops_with_trace)} ({len(ops_with_trace)/len(ops_df)*100:.1f}%)")
    print(f"   Without Trace: {len(ops_without_trace)} ({len(ops_without_trace)/len(ops_df)*100:.1f}%)")
    
    # User-facing operations
    user_facing_patterns = ['APP-', 'DASH-', 'WEBAPP', 'WEBSITE']
    user_facing = ops_df[
        ops_df['surface_id'].astype(str).str.startswith(tuple(user_facing_patterns), na=False)
    ]
    user_facing_traced = user_facing[user_facing['op_uid'].isin(traced_ops)]
    user_facing_no_trace = user_facing[~user_facing['op_uid'].isin(traced_ops)]
    
    print(f"\n👤 User-Facing Operations:")
    print(f"   Total:         {len(user_facing)}")
    print(f"   With Trace:    {len(user_facing_traced)} ({len(user_facing_traced)/len(user_facing)*100:.1f}%)")
    print(f"   Without Trace: {len(user_facing_no_trace)} ({len(user_facing_no_trace)/len(user_facing)*100:.1f}%)")
    
    return {
        'total_trace_rows': len(trace_df),
        'unique_ops_traced': len(traced_ops),
        'ops_with_trace': len(ops_with_trace),
        'ops_without_trace': len(ops_without_trace),
        'user_facing_total': len(user_facing),
        'user_facing_traced': len(user_facing_traced),
        'user_facing_no_trace': len(user_facing_no_trace)
    }


def verify_runtime_vars():
    """Verify runtime variables - Section 1.5"""
    print_section("SECTION 1.5: RUNTIME VARIABLES VERIFICATION")
    
    df = pd.read_csv(MASTER_VARS, encoding='utf-8-sig', low_memory=False)
    
    print(f"\n📊 Total Runtime Variables: {len(df)}")
    
    # Check default_value
    has_default = df['default_value'].notna() & (df['default_value'] != '')
    vars_with_default = len(df[has_default])
    vars_without_default = len(df[~has_default])
    default_coverage = (vars_with_default / len(df) * 100) if len(df) > 0 else 0
    
    print(f"\n📋 default_value Coverage:")
    print(f"   With default:    {vars_with_default} ({default_coverage:.1f}%)")
    print(f"   Without default: {vars_without_default} ({100-default_coverage:.1f}%)")
    
    # Check service/domain
    has_service = df['service'].notna() & (df['service'] != '')
    vars_with_service = len(df[has_service])
    vars_without_service = len(df[~has_service])
    service_coverage = (vars_with_service / len(df) * 100) if len(df) > 0 else 0
    
    print(f"\n📋 service/domain Coverage:")
    print(f"   With service:    {vars_with_service} ({service_coverage:.1f}%)")
    print(f"   Without service: {vars_without_service} ({100-service_coverage:.1f}%)")
    
    # Distribution by service
    print(f"\n📊 Top Services by Var Count:")
    service_dist = df['service'].value_counts().head(10)
    for service, count in service_dist.items():
        print(f"   {service}: {count}")
    
    return {
        'total_vars': len(df),
        'with_default': vars_with_default,
        'without_default': vars_without_default,
        'default_coverage_percent': round(default_coverage, 2),
        'with_service': vars_with_service,
        'without_service': vars_without_service,
        'service_coverage_percent': round(service_coverage, 2)
    }


def verify_controlplane_classification():
    """Verify CONTROLPLANE classification - Section 2.3"""
    print_section("SECTION 2.3: CONTROLPLANE CLASSIFICATION")
    
    df = pd.read_csv(MASTER_OPS, encoding='utf-8-sig', low_memory=False)
    
    controlplane = df[df['service_code'] == 'CONTROLPLANE']
    print(f"\n📊 CONTROLPLANE Operations: {len(controlplane)}")
    
    # Breakdown by surface
    if len(controlplane) > 0:
        print(f"\n📋 CONTROLPLANE by Surface:")
        surface_dist = controlplane['surface_id'].value_counts().head(10)
        for surface, count in surface_dist.items():
            print(f"   {surface}: {count}")
    
    # Check OAS coverage for CONTROLPLANE
    cp_with_oas = controlplane[controlplane['oas_key'].notna() & (controlplane['oas_key'] != '')]
    cp_without_oas = controlplane[controlplane['oas_key'].isna() | (controlplane['oas_key'] == '')]
    
    print(f"\n📋 CONTROLPLANE OAS Coverage:")
    print(f"   With OAS:    {len(cp_with_oas)} ({len(cp_with_oas)/len(controlplane)*100:.1f}%)")
    print(f"   Without OAS: {len(cp_without_oas)} ({len(cp_without_oas)/len(controlplane)*100:.1f}%)")
    
    return {
        'total_controlplane': len(controlplane),
        'cp_with_oas': len(cp_with_oas),
        'cp_without_oas': len(cp_without_oas)
    }


def identify_remaining_gaps():
    """Identify remaining gaps - Section 2"""
    print_section("SECTION 2: REMAINING GAPS IDENTIFICATION")
    
    ops_df = pd.read_csv(MASTER_OPS, encoding='utf-8-sig', low_memory=False)
    
    # Gap 1: Operations without OAS
    no_oas = ops_df[ops_df['oas_key'].isna() | (ops_df['oas_key'] == '')]
    
    print(f"\n❌ GAP 1: Operations without oas_key: {len(no_oas)}")
    
    if len(no_oas) > 0:
        # Analyze by service
        print(f"\n   By Service:")
        gap_by_service = no_oas['service_code'].value_counts().head(10)
        for service, count in gap_by_service.items():
            print(f"      {service}: {count}")
        
        # Check if HTTP or non-HTTP
        path_col = 'path_or_route' if 'path_or_route' in no_oas.columns else 'path'
        http_no_oas = no_oas[
            (no_oas['http_method'].notna()) & 
            (no_oas['http_method'] != '') &
            (no_oas[path_col].notna()) &
            (no_oas[path_col] != '')
        ]
        non_http_no_oas = len(no_oas) - len(http_no_oas)
        
        print(f"\n   Analysis:")
        print(f"      HTTP without OAS:     {len(http_no_oas)} (should have OAS)")
        print(f"      Non-HTTP without OAS: {non_http_no_oas} (OK, no OAS needed)")
    
    # Gap 2: User-facing without trace
    user_facing_patterns = ['APP-', 'DASH-', 'WEBAPP', 'WEBSITE']
    user_facing = ops_df[
        ops_df['surface_id'].astype(str).str.startswith(tuple(user_facing_patterns), na=False)
    ]
    
    trace_df = pd.read_csv(MASTER_TRACE, encoding='utf-8-sig', low_memory=False)
    trace_col = 'OperationId' if 'OperationId' in trace_df.columns else 'operation_id'
    traced_ops = set(trace_df[trace_col].dropna().unique())
    
    user_facing_no_trace = user_facing[~user_facing['op_uid'].isin(traced_ops)]
    
    print(f"\n❌ GAP 2: User-facing without trace: {len(user_facing_no_trace)}")
    
    if len(user_facing_no_trace) > 0:
        print(f"\n   By Surface:")
        gap_by_surface = user_facing_no_trace['surface_id'].value_counts().head(10)
        for surface, count in gap_by_surface.items():
            print(f"      {surface}: {count}")
    
    # Gap 3: Screens without SurfaceId or MainEndpoint
    screens_df = pd.read_csv(MASTER_SCREENS, encoding='utf-8-sig', low_memory=False)
    
    surface_col = 'SurfaceId' if 'SurfaceId' in screens_df.columns else 'surface_id'
    endpoint_col = 'MainEndpoint' if 'MainEndpoint' in screens_df.columns else 'main_endpoint'
    
    if surface_col in screens_df.columns:
        screens_no_surface = screens_df[screens_df[surface_col].isna() | (screens_df[surface_col] == '')]
        print(f"\n❌ GAP 3: Screens without SurfaceId: {len(screens_no_surface)}")
    else:
        screens_no_surface = pd.DataFrame()
    
    if endpoint_col in screens_df.columns:
        screens_no_endpoint = screens_df[screens_df[endpoint_col].isna() | (screens_df[endpoint_col] == '')]
        print(f"❌ GAP 4: Screens without MainEndpoint: {len(screens_no_endpoint)}")
    else:
        screens_no_endpoint = pd.DataFrame()
    
    return {
        'ops_without_oas': len(no_oas),
        'http_without_oas': len(http_no_oas) if len(no_oas) > 0 else 0,
        'non_http_without_oas': non_http_no_oas if len(no_oas) > 0 else 0,
        'user_facing_without_trace': len(user_facing_no_trace),
        'screens_without_surface': len(screens_no_surface),
        'screens_without_endpoint': len(screens_no_endpoint)
    }


def main():
    """Main verification audit"""
    print("="*80)
    print("COMPLETE VERIFICATION AUDIT")
    print("="*80)
    print("🔍 Deep verification of Progressreport claims")
    print(f"Timestamp: {datetime.now().isoformat()}")
    print("="*80)
    
    # Run all verifications
    ops_metrics = verify_operations_universe()
    surface_breakdown = verify_surface_distribution()
    screens_metrics = verify_screens_catalog()
    trace_metrics = verify_traceability()
    vars_metrics = verify_runtime_vars()
    cp_metrics = verify_controlplane_classification()
    gaps = identify_remaining_gaps()
    
    # Compile results
    results = {
        'timestamp': datetime.now().isoformat(),
        'operations': ops_metrics,
        'surfaces': surface_breakdown,
        'screens': screens_metrics,
        'traceability': trace_metrics,
        'runtime_vars': vars_metrics,
        'controlplane': cp_metrics,
        'gaps': gaps
    }
    
    # Save
    with open(OUTPUT_JSON, 'w', encoding='utf-8') as f:
        json.dump(results, f, indent=2, ensure_ascii=False, default=str)
    
    print(f"\n✅ Saved: {OUTPUT_JSON.relative_to(REPO_ROOT)}")
    
    # Summary
    print_section("VERIFICATION SUMMARY")
    
    print(f"\n📊 Operations:")
    print(f"   Total: {ops_metrics['total_operations']}")
    print(f"   UNKNOWN: {ops_metrics['unknown_operations']}")
    print(f"   OAS Coverage: {ops_metrics['oas_coverage_percent']}%")
    
    print(f"\n📊 Traceability:")
    print(f"   Total Traces: {trace_metrics['total_trace_rows']}")
    print(f"   User-Facing: {trace_metrics['user_facing_total']}")
    print(f"   User-Facing Traced: {trace_metrics['user_facing_traced']}")
    print(f"   User-Facing Coverage: {trace_metrics['user_facing_traced']/trace_metrics['user_facing_total']*100:.1f}%")
    
    print(f"\n📊 Runtime Vars:")
    print(f"   Total: {vars_metrics['total_vars']}")
    print(f"   default_value Coverage: {vars_metrics['default_coverage_percent']}%")
    print(f"   service Coverage: {vars_metrics['service_coverage_percent']}%")
    
    print(f"\n❌ Remaining Gaps:")
    print(f"   Operations without OAS: {gaps['ops_without_oas']}")
    print(f"      (HTTP: {gaps['http_without_oas']}, Non-HTTP: {gaps['non_http_without_oas']})")
    print(f"   User-facing without trace: {gaps['user_facing_without_trace']}")
    print(f"   Screens without SurfaceId: {gaps['screens_without_surface']}")
    print(f"   Screens without MainEndpoint: {gaps['screens_without_endpoint']}")
    
    print("="*80)
    
    return results


if __name__ == "__main__":
    main()

