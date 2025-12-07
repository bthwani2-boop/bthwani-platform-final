#!/usr/bin/env python3
"""
Dashboards Deep Architecture Analysis
=====================================
🏗️ COMPLETE DASHBOARD IA REDESIGN - Evidence-Based

Deep analysis of ALL dashboard hubs:
1. Code reality (React components)
2. SSoT reality (Master tables)
3. File reality (HUB_DASH_* CSVs)
4. Naming conflicts and duplications
5. Operations linkage
6. Final IA design recommendation
"""

import pandas as pd
import json
from pathlib import Path
from datetime import datetime
import os

REPO_ROOT = Path(__file__).resolve().parents[2]
OUTPUT_JSON = REPO_ROOT / "reports/dashboards_architecture_analysis.json"

# SSoT files
MASTER_OPS = REPO_ROOT / "registry/master-ops/Master_OPERATIONS_UNIVERSE_normalized.csv"
MASTER_SCREENS = REPO_ROOT / "registry/master-ops/Master_SCREENS_CATALOG.csv"
MASTER_TRACE = REPO_ROOT / "registry/master-ops/Master_TRACEABILITY.csv"


def print_section(title):
    """Print section header"""
    print("\n" + "="*80)
    print(title)
    print("="*80)


def analyze_code_hubs():
    """Analyze actual React dashboard components"""
    print_section("SECTION 1: CODE REALITY - React Dashboard Components")
    
    hubs_path = REPO_ROOT / "web/dashboards/src/components/dashboards/hubs"
    
    if not hubs_path.exists():
        print("⚠️  Hubs directory not found")
        return {}
    
    code_hubs = {}
    
    # List all hub directories
    for item in hubs_path.iterdir():
        if item.is_dir() and not item.name.startswith('_'):
            hub_name = item.name
            dashboard_file = item / f"{hub_name.capitalize()}Dashboard.tsx"
            
            if not dashboard_file.exists():
                # Try other patterns
                dashboard_file = list(item.glob("*Dashboard.tsx"))
                dashboard_file = dashboard_file[0] if dashboard_file else None
            
            code_hubs[hub_name] = {
                'path': str(item.relative_to(REPO_ROOT)),
                'component_file': str(dashboard_file.relative_to(REPO_ROOT)) if dashboard_file and dashboard_file.exists() else 'NOT_FOUND',
                'exists': dashboard_file.exists() if dashboard_file else False
            }
    
    print(f"\n📊 Code Hubs Found: {len(code_hubs)}")
    for hub, info in sorted(code_hubs.items()):
        status = '✅' if info['exists'] else '❌'
        print(f"   {status} {hub}: {info['component_file']}")
    
    return code_hubs


def analyze_csv_hubs():
    """Analyze HUB_DASH_* CSV files"""
    print_section("SECTION 2: FILE REALITY - HUB_DASH_* CSV Files")
    
    dashboards_path = REPO_ROOT / "dashboards"
    
    if not dashboards_path.exists():
        print("⚠️  Dashboards directory not found")
        return {}
    
    csv_hubs = {}
    
    # Find all HUB_DASH_*_SCREENS_CATALOG.csv files
    for screens_file in dashboards_path.rglob("HUB_DASH_*_SCREENS_CATALOG.csv"):
        hub_name = screens_file.stem.replace('_SCREENS_CATALOG', '')
        
        # Find corresponding trace file
        trace_file = screens_file.parent / f"{hub_name}_TRACEABILITY.csv"
        
        # Count screens
        try:
            df = pd.read_csv(screens_file, encoding='utf-8-sig')
            screen_count = len(df)
        except:
            screen_count = 0
        
        # Count traces
        try:
            trace_df = pd.read_csv(trace_file, encoding='utf-8-sig')
            trace_count = len(trace_df)
        except:
            trace_count = 0
        
        csv_hubs[hub_name] = {
            'screens_file': str(screens_file.relative_to(REPO_ROOT)),
            'trace_file': str(trace_file.relative_to(REPO_ROOT)) if trace_file.exists() else 'NOT_FOUND',
            'screen_count': screen_count,
            'trace_count': trace_count
        }
    
    print(f"\n📊 CSV Hubs Found: {len(csv_hubs)}")
    for hub, info in sorted(csv_hubs.items()):
        print(f"   {hub}:")
        print(f"      Screens: {info['screen_count']}")
        print(f"      Traces: {info['trace_count']}")
    
    return csv_hubs


def analyze_ssot_surfaces():
    """Analyze DASH-* surfaces in Master SSoT"""
    print_section("SECTION 3: SSOT REALITY - DASH-* Surfaces")
    
    ops_df = pd.read_csv(MASTER_OPS, encoding='utf-8-sig', low_memory=False)
    screens_df = pd.read_csv(MASTER_SCREENS, encoding='utf-8-sig', low_memory=False)
    trace_df = pd.read_csv(MASTER_TRACE, encoding='utf-8-sig', low_memory=False)
    
    # Find all DASH-* surfaces
    dash_ops = ops_df[ops_df['surface_id'].astype(str).str.startswith('DASH-', na=False)]
    
    surface_col = 'SurfaceId' if 'SurfaceId' in screens_df.columns else 'surface_id'
    dash_screens = screens_df[screens_df[surface_col].astype(str).str.startswith('DASH-', na=False)] if surface_col in screens_df.columns else pd.DataFrame()
    
    trace_surface_col = 'SurfaceId' if 'SurfaceId' in trace_df.columns else 'surface_id'
    dash_traces = trace_df[trace_df[trace_surface_col].astype(str).str.startswith('DASH-', na=False)] if trace_surface_col in trace_df.columns else pd.DataFrame()
    
    # Get unique surfaces
    ssot_surfaces = {}
    
    for surface in dash_ops['surface_id'].unique():
        surface_ops = dash_ops[dash_ops['surface_id'] == surface]
        surface_screens = dash_screens[dash_screens[surface_col] == surface] if surface_col in dash_screens.columns else pd.DataFrame()
        surface_traces = dash_traces[dash_traces[trace_surface_col] == surface] if trace_surface_col in dash_traces.columns else pd.DataFrame()
        
        ssot_surfaces[surface] = {
            'operations': len(surface_ops),
            'screens': len(surface_screens),
            'traces': len(surface_traces),
            'services': surface_ops['service_code'].value_counts().to_dict()
        }
    
    print(f"\n📊 SSOT DASH-* Surfaces: {len(ssot_surfaces)}")
    for surface, info in sorted(ssot_surfaces.items()):
        print(f"   {surface}:")
        print(f"      Operations: {info['operations']}")
        print(f"      Screens: {info['screens']}")
        print(f"      Traces: {info['traces']}")
        print(f"      Services: {list(info['services'].keys())[:3]}")
    
    return ssot_surfaces


def identify_conflicts_and_gaps(code_hubs, csv_hubs, ssot_surfaces):
    """Identify naming conflicts and gaps"""
    print_section("SECTION 4: CONFLICTS & GAPS ANALYSIS")
    
    conflicts = {
        'naming_conflicts': [],
        'missing_in_code': [],
        'missing_in_csv': [],
        'missing_in_ssot': [],
        'duplications': []
    }
    
    # Standard mapping
    standard_mapping = {
        'admin': 'HUB_DASH_ADMIN',
        'ops': 'HUB_DASH_OPS',
        'finance': 'HUB_DASH_FINANCE',
        'fleet': 'HUB_DASH_FLEET',
        'hr': 'HUB_DASH_HR',
        'marketing': 'HUB_DASH_MARKETING',
        'observability': 'HUB_DASH_OBSERVABILITY',
        'partner': 'HUB_DASH_PARTNER',
        'platform': 'HUB_DASH_PLATFORM',
        'products': 'HUB_DASH_PRODUCTS',
        'repository': 'HUB_DASH_REPOSITORY',
        'security': 'HUB_DASH_SECURITY',
        'services': 'HUB_DASH_SERVICES',
        'ssot': 'HUB_DASH_SSOT',
        'support': 'HUB_DASH_SUPPORT_AND_CRM',
        'data': 'HUB_DASH_DATA',
        'developer': 'HUB_DASH_TECH_XP'
    }
    
    # Check code vs CSV
    print(f"\n🔍 Code Hubs vs CSV Hubs:")
    for code_hub in sorted(code_hubs.keys()):
        expected_csv = standard_mapping.get(code_hub, f'HUB_DASH_{code_hub.upper()}')
        
        if expected_csv not in csv_hubs:
            conflicts['missing_in_csv'].append({
                'code_hub': code_hub,
                'expected_csv': expected_csv,
                'status': 'CSV files missing'
            })
            print(f"   ⚠️  {code_hub} → {expected_csv}: CSV files NOT FOUND")
        else:
            print(f"   ✅ {code_hub} → {expected_csv}: OK")
    
    # Check CSV vs Code
    print(f"\n🔍 CSV Hubs vs Code:")
    for csv_hub in sorted(csv_hubs.keys()):
        # Find corresponding code hub
        found = False
        for code_hub, expected in standard_mapping.items():
            if expected == csv_hub:
                found = True
                break
        
        if not found:
            conflicts['missing_in_code'].append({
                'csv_hub': csv_hub,
                'status': 'Code component missing'
            })
            print(f"   ⚠️  {csv_hub}: No matching code component")
    
    # Check SSOT surfaces
    print(f"\n🔍 SSOT Surfaces vs Hubs:")
    for surface in sorted(ssot_surfaces.keys()):
        # Try to match to hub
        hub_match = surface.replace('DASH-', '').lower()
        
        code_exists = hub_match in code_hubs
        csv_pattern = f'HUB_DASH_{surface.replace("DASH-", "")}'
        csv_exists = any(csv_pattern in csv_hub for csv_hub in csv_hubs.keys())
        
        status = '✅' if code_exists and csv_exists else '⚠️' if code_exists or csv_exists else '❌'
        print(f"   {status} {surface}: Code={code_exists}, CSV={csv_exists}")
    
    return conflicts


def main():
    """Main deep analysis"""
    print("="*80)
    print("DASHBOARDS DEEP ARCHITECTURE ANALYSIS")
    print("="*80)
    print("🏗️ Evidence-based complete dashboard IA redesign")
    print(f"Timestamp: {datetime.now().isoformat()}")
    print("="*80)
    
    # Analyze all three sources
    code_hubs = analyze_code_hubs()
    csv_hubs = analyze_csv_hubs()
    ssot_surfaces = analyze_ssot_surfaces()
    conflicts = identify_conflicts_and_gaps(code_hubs, csv_hubs, ssot_surfaces)
    
    # Summary
    print_section("SUMMARY")
    print(f"\n📊 Dashboard Hubs Inventory:")
    print(f"   Code Components: {len(code_hubs)}")
    print(f"   CSV Hub Files: {len(csv_hubs)}")
    print(f"   SSOT Surfaces: {len(ssot_surfaces)}")
    
    print(f"\n⚠️  Conflicts Found:")
    print(f"   Missing in CSV: {len(conflicts['missing_in_csv'])}")
    print(f"   Missing in Code: {len(conflicts['missing_in_code'])}")
    
    # Save
    results = {
        'timestamp': datetime.now().isoformat(),
        'code_hubs': code_hubs,
        'csv_hubs': csv_hubs,
        'ssot_surfaces': ssot_surfaces,
        'conflicts': conflicts,
        'summary': {
            'code_count': len(code_hubs),
            'csv_count': len(csv_hubs),
            'ssot_count': len(ssot_surfaces)
        }
    }
    
    with open(OUTPUT_JSON, 'w', encoding='utf-8') as f:
        json.dump(results, f, indent=2, ensure_ascii=False, default=str)
    
    print(f"\n✅ Saved: {OUTPUT_JSON.relative_to(REPO_ROOT)}")
    print("="*80)
    
    return results


if __name__ == "__main__":
    main()

