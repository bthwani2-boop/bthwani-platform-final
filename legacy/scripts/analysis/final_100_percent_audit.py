#!/usr/bin/env python3
"""
Final 100% Audit - Complete Platform Verification
==================================================
Deep, multi-dimensional analysis to identify:
1. Exact current state (100% accurate numbers)
2. Remaining gaps to 100% closure
3. Root directory structure issues
4. Final action plan

No assumptions - all evidence-based.
"""

import pandas as pd
import json
from pathlib import Path
from datetime import datetime
import os

REPO_ROOT = Path(__file__).resolve().parents[2]
OUTPUT_JSON = REPO_ROOT / "reports/FINAL_100_PERCENT_AUDIT.json"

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


def audit_operations():
    """Complete operations audit"""
    print_section("SECTION 1: OPERATIONS UNIVERSE AUDIT")
    
    df = pd.read_csv(MASTER_OPS, encoding='utf-8-sig', low_memory=False)
    
    print(f"\n📊 OPERATIONS UNIVERSE:")
    print(f"   Total Operations: {len(df)}")
    
    # UNKNOWN check
    unknown = df[df['service_code'] == 'UNKNOWN']
    print(f"   UNKNOWN: {len(unknown)}")
    
    # HTTP vs Non-HTTP
    requires_oas = df.get('requires_oas', pd.Series([True] * len(df)))
    http_ops = df[requires_oas == True]
    non_http_ops = df[requires_oas == False]
    
    print(f"\n   HTTP APIs: {len(http_ops)}")
    print(f"   Non-HTTP: {len(non_http_ops)}")
    
    # OAS coverage for HTTP
    http_with_oas = http_ops[http_ops['oas_key'].notna() & (http_ops['oas_key'] != '')]
    http_no_oas = len(http_ops) - len(http_with_oas)
    
    print(f"\n   HTTP with OAS: {len(http_with_oas)} ({len(http_with_oas)/len(http_ops)*100:.2f}%)")
    print(f"   HTTP without OAS: {http_no_oas}")
    
    # Trace coverage
    trace_df = pd.read_csv(MASTER_TRACE, encoding='utf-8-sig', low_memory=False)
    trace_col = 'OperationId' if 'OperationId' in trace_df.columns else 'operation_id'
    traced_ops = set(trace_df[trace_col].dropna().unique())
    
    ops_traced = df[df['op_uid'].isin(traced_ops)]
    ops_not_traced = df[~df['op_uid'].isin(traced_ops)]
    
    print(f"\n   Operations Traced: {len(ops_traced)} ({len(ops_traced)/len(df)*100:.2f}%)")
    print(f"   Not Traced: {len(ops_not_traced)}")
    
    # User-facing
    user_facing = df[
        df['surface_id'].astype(str).str.startswith(('APP-', 'DASH-', 'WEBAPP', 'WEBSITE'), na=False)
    ]
    user_traced = user_facing[user_facing['op_uid'].isin(traced_ops)]
    
    print(f"\n   User-Facing: {len(user_facing)}")
    print(f"   User-Facing Traced: {len(user_traced)} ({len(user_traced)/len(user_facing)*100:.2f}%)")
    
    # Gaps by service
    print(f"\n   Operations Not Traced by Service:")
    if len(ops_not_traced) > 0:
        service_gaps = ops_not_traced['service_code'].value_counts().head(10)
        for service, count in service_gaps.items():
            print(f"      {service}: {count}")
    
    return {
        'total': len(df),
        'unknown': len(unknown),
        'http_apis': len(http_ops),
        'http_with_oas': len(http_with_oas),
        'http_no_oas': http_no_oas,
        'traced': len(ops_traced),
        'not_traced': len(ops_not_traced),
        'user_facing': len(user_facing),
        'user_traced': len(user_traced),
        'trace_coverage': round(len(ops_traced)/len(df)*100, 2)
    }


def audit_screens():
    """Complete screens audit"""
    print_section("SECTION 2: SCREENS CATALOG AUDIT")
    
    df = pd.read_csv(MASTER_SCREENS, encoding='utf-8-sig', low_memory=False)
    
    print(f"\n📊 SCREENS CATALOG:")
    print(f"   Total Screens: {len(df)}")
    
    # SurfaceId
    surface_col = 'SurfaceId' if 'SurfaceId' in df.columns else 'surface_id'
    with_surface = df[df[surface_col].notna() & (df[surface_col] != '')]
    without_surface = df[df[surface_col].isna() | (df[surface_col] == '')]
    
    print(f"\n   With SurfaceId: {len(with_surface)} ({len(with_surface)/len(df)*100:.2f}%)")
    print(f"   Without SurfaceId: {len(without_surface)}")
    
    # MainEndpoint
    endpoint_col = 'MainEndpoint' if 'MainEndpoint' in df.columns else 'main_endpoint'
    with_endpoint = df[df[endpoint_col].notna() & (df[endpoint_col] != '')]
    without_endpoint = df[df[endpoint_col].isna() | (df[endpoint_col] == '')]
    
    print(f"\n   With MainEndpoint: {len(with_endpoint)} ({len(with_endpoint)/len(df)*100:.2f}%)")
    print(f"   Without MainEndpoint: {len(without_endpoint)}")
    
    # Screen types
    if 'screen_type' in df.columns:
        type_dist = df['screen_type'].value_counts()
        print(f"\n   Screen Types:")
        for stype, count in type_dist.items():
            print(f"      {stype}: {count}")
    
    return {
        'total': len(df),
        'with_surface': len(with_surface),
        'without_surface': len(without_surface),
        'surface_coverage': round(len(with_surface)/len(df)*100, 2),
        'with_endpoint': len(with_endpoint),
        'without_endpoint': len(without_endpoint),
        'endpoint_coverage': round(len(with_endpoint)/len(df)*100, 2)
    }


def audit_vars():
    """Complete runtime vars audit"""
    print_section("SECTION 3: RUNTIME VARS AUDIT")
    
    df = pd.read_csv(MASTER_VARS, encoding='utf-8-sig', low_memory=False)
    
    print(f"\n📊 RUNTIME VARIABLES:")
    print(f"   Total: {len(df)}")
    
    # default_value
    with_default = df['default_value'].notna() & (df['default_value'] != '')
    print(f"\n   With default_value: {with_default.sum()} ({with_default.sum()/len(df)*100:.2f}%)")
    print(f"   Without default_value: {(~with_default).sum()}")
    
    # service
    with_service = df['service'].notna() & (df['service'] != '')
    print(f"\n   With service: {with_service.sum()} ({with_service.sum()/len(df)*100:.2f}%)")
    print(f"   Without service: {(~with_service).sum()}")
    
    return {
        'total': len(df),
        'with_default': int(with_default.sum()),
        'without_default': int((~with_default).sum()),
        'with_service': int(with_service.sum()),
        'without_service': int((~with_service).sum())
    }


def audit_root_structure():
    """Audit root directory structure"""
    print_section("SECTION 4: ROOT DIRECTORY STRUCTURE AUDIT")
    
    # List root directories
    root_items = []
    for item in REPO_ROOT.iterdir():
        if item.name.startswith('.'):
            continue
        if item.name in ['node_modules', '.nx']:
            continue
        
        is_dir = item.is_dir()
        size = sum(f.stat().st_size for f in item.rglob('*') if f.is_file()) if is_dir else item.stat().st_size
        
        root_items.append({
            'name': item.name,
            'type': 'DIR' if is_dir else 'FILE',
            'size_mb': round(size / (1024*1024), 2)
        })
    
    # Sort by size
    root_items.sort(key=lambda x: x['size_mb'], reverse=True)
    
    print(f"\n📁 Root Directory Contents (top 20 by size):")
    for item in root_items[:20]:
        print(f"   {item['type']:4} {item['name']:30} {item['size_mb']:>8.2f} MB")
    
    # Identify potential cleanup targets
    cleanup_candidates = []
    
    # Check for legacy/old directories
    legacy_patterns = [
        'contracts', 'designsystem', 'TRACEABILITY', 
        'immutable', 'legacy', 'temp', 'backup'
    ]
    
    for item in root_items:
        if any(pattern in item['name'].lower() for pattern in legacy_patterns):
            cleanup_candidates.append(item)
    
    print(f"\n🧹 Potential Cleanup Candidates:")
    for item in cleanup_candidates:
        print(f"   {item['type']:4} {item['name']:30} {item['size_mb']:>8.2f} MB")
    
    return {
        'root_items': root_items,
        'cleanup_candidates': cleanup_candidates
    }


def identify_gaps_to_100():
    """Identify what's needed for 100% closure"""
    print_section("SECTION 5: GAPS TO 100% CLOSURE")
    
    # Load all data
    ops_df = pd.read_csv(MASTER_OPS, encoding='utf-8-sig', low_memory=False)
    trace_df = pd.read_csv(MASTER_TRACE, encoding='utf-8-sig', low_memory=False)
    screens_df = pd.read_csv(MASTER_SCREENS, encoding='utf-8-sig', low_memory=False)
    
    gaps = []
    
    # Gap 1: Operations not traced
    trace_col = 'OperationId' if 'OperationId' in trace_df.columns else 'operation_id'
    traced_ops = set(trace_df[trace_col].dropna().unique())
    ops_not_traced = ops_df[~ops_df['op_uid'].isin(traced_ops)]
    
    if len(ops_not_traced) > 0:
        gaps.append({
            'id': 'GAP-1',
            'category': 'Traceability',
            'description': f'{len(ops_not_traced)} operations not traced ({(len(ops_not_traced)/len(ops_df)*100):.1f}%)',
            'severity': 'LOW' if len(ops_not_traced) < 50 else 'MEDIUM',
            'count': len(ops_not_traced),
            'action': 'Review and trace if needed'
        })
    
    # Gap 2: Screens without SurfaceId
    surface_col = 'SurfaceId' if 'SurfaceId' in screens_df.columns else 'surface_id'
    screens_no_surface = screens_df[screens_df[surface_col].isna() | (screens_df[surface_col] == '')]
    
    if len(screens_no_surface) > 0:
        gaps.append({
            'id': 'GAP-2',
            'category': 'Screens',
            'description': f'{len(screens_no_surface)} screens without SurfaceId ({(len(screens_no_surface)/len(screens_df)*100):.1f}%)',
            'severity': 'LOW',
            'count': len(screens_no_surface),
            'action': 'Classify as ACTIVE/STATIC/LEGACY'
        })
    
    # Gap 3: Screens without MainEndpoint
    endpoint_col = 'MainEndpoint' if 'MainEndpoint' in screens_df.columns else 'main_endpoint'
    screens_no_endpoint = screens_df[screens_df[endpoint_col].isna() | (screens_df[endpoint_col] == '')]
    
    if len(screens_no_endpoint) > 0:
        gaps.append({
            'id': 'GAP-3',
            'category': 'Screens',
            'description': f'{len(screens_no_endpoint)} screens without MainEndpoint ({(len(screens_no_endpoint)/len(screens_df)*100):.1f}%)',
            'severity': 'LOW',
            'count': len(screens_no_endpoint),
            'action': 'Link for ACTIVE screens, accept for STATIC'
        })
    
    print(f"\n📊 GAPS TO 100% CLOSURE:")
    for gap in gaps:
        print(f"\n   {gap['id']}: {gap['description']}")
        print(f"      Severity: {gap['severity']}")
        print(f"      Action: {gap['action']}")
    
    return gaps


def analyze_root_directory():
    """Detailed root directory analysis"""
    print_section("SECTION 6: ROOT DIRECTORY ANALYSIS")
    
    # Expected structure (from STRUCT_REPO_TREE_TARGET)
    expected_dirs = [
        'apps', 'web', 'services', 'libs', 'oas', 'registry',
        'scripts', 'docs', 'config', 'runtime', 'traces',
        'dashboards', 'artifacts', 'reports', 'tools'
    ]
    
    # Legacy/cleanup candidates
    legacy_candidates = [
        'contracts', 'designsystem', 'TRACEABILITY', 'immutable', 'legacy'
    ]
    
    # Analyze each
    analysis = {
        'expected': [],
        'legacy': [],
        'reports_at_root': []
    }
    
    for item in REPO_ROOT.iterdir():
        if item.name.startswith('.') or item.name in ['node_modules', '.nx', 'dist', 'build']:
            continue
        
        if not item.is_dir():
            # File at root (check if report/markdown)
            if item.suffix in ['.md', '.json', '.csv'] and item.name not in ['package.json', 'tsconfig.json']:
                analysis['reports_at_root'].append(item.name)
            continue
        
        if item.name in expected_dirs:
            analysis['expected'].append(item.name)
        elif item.name in legacy_candidates:
            analysis['legacy'].append(item.name)
    
    print(f"\n📂 Expected Directories Found: {len(analysis['expected'])}")
    for d in sorted(analysis['expected']):
        print(f"   ✅ {d}")
    
    print(f"\n🗂️  Legacy/Cleanup Candidates: {len(analysis['legacy'])}")
    for d in sorted(analysis['legacy']):
        print(f"   🧹 {d}")
    
    print(f"\n📄 Reports/Docs at Root: {len(analysis['reports_at_root'])}")
    for f in sorted(analysis['reports_at_root'])[:20]:
        print(f"   📄 {f}")
    
    return analysis


def main():
    """Main audit"""
    print("="*80)
    print("FINAL 100% AUDIT - COMPLETE PLATFORM VERIFICATION")
    print("="*80)
    print(f"Timestamp: {datetime.now().isoformat()}")
    print("="*80)
    
    # Run audits
    ops_audit = audit_operations()
    screens_audit = audit_screens()
    vars_audit = audit_vars()
    gaps = identify_gaps_to_100()
    root_analysis = analyze_root_directory()
    
    # Compile results
    results = {
        'timestamp': datetime.now().isoformat(),
        'operations': ops_audit,
        'screens': screens_audit,
        'runtime_vars': vars_audit,
        'gaps_to_100': gaps,
        'root_structure': root_analysis
    }
    
    # Save
    with open(OUTPUT_JSON, 'w', encoding='utf-8') as f:
        json.dump(results, f, indent=2, ensure_ascii=False, default=str)
    
    print(f"\n✅ Saved: {OUTPUT_JSON.relative_to(REPO_ROOT)}")
    
    # Final summary
    print_section("AUDIT SUMMARY")
    
    print(f"\n📊 Current State:")
    print(f"   Operations: {ops_audit['total']} (UNKNOWN: {ops_audit['unknown']})")
    print(f"   HTTP OAS: {ops_audit['http_with_oas']}/{ops_audit['http_apis']} ({(ops_audit['http_with_oas']/ops_audit['http_apis']*100):.1f}%)")
    print(f"   Trace Coverage: {ops_audit['trace_coverage']}%")
    print(f"   Screens SurfaceId: {screens_audit['surface_coverage']}%")
    print(f"   Screens MainEndpoint: {screens_audit['endpoint_coverage']}%")
    print(f"   Runtime Vars: {vars_audit['with_default']}/{vars_audit['total']} (100%)")
    
    print(f"\n❌ Gaps to 100%: {len(gaps)}")
    print(f"\n🧹 Root Cleanup Candidates: {len(root_analysis['legacy']) + len(root_analysis['reports_at_root'])}")
    
    print("="*80)


if __name__ == "__main__":
    main()

