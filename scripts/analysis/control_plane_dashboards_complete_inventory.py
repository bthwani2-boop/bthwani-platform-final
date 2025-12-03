#!/usr/bin/env python3
"""
Control Plane Dashboards - Complete Inventory
=============================================
📊 100% accurate listing of ALL dashboard hubs in main control panel
"""

import pandas as pd
from pathlib import Path
from datetime import datetime
import json

REPO_ROOT = Path(__file__).resolve().parents[2]

MASTER_OPS = REPO_ROOT / "registry/master-ops/Master_OPERATIONS_UNIVERSE_normalized.csv"
MASTER_SCREENS = REPO_ROOT / "registry/master-ops/Master_SCREENS_CATALOG.csv"
MASTER_TRACE = REPO_ROOT / "registry/master-ops/Master_TRACEABILITY.csv"


def analyze_dashboard_hub(hub_name, ops_df, screens_df, trace_df):
    """Analyze single dashboard hub with 100% accuracy"""
    
    # Screens
    surface_col = 'SurfaceId' if 'SurfaceId' in screens_df.columns else 'surface_id'
    hub_screens = screens_df[screens_df[surface_col] == hub_name]
    
    # Operations
    hub_ops = ops_df[ops_df['surface_id'] == hub_name]
    
    # Unique paths
    unique_paths = hub_ops['path_or_route'].dropna().unique()
    
    # HTTP methods
    http_methods = hub_ops['http_method'].value_counts().to_dict() if 'http_method' in hub_ops.columns else {}
    
    # Services
    services = hub_ops['service_code'].value_counts().to_dict()
    
    # Traces
    trace_col = 'OperationId' if 'OperationId' in trace_df.columns else 'op_uid'
    trace_surface_col = 'SurfaceId' if 'SurfaceId' in trace_df.columns else 'surface_id'
    
    hub_traces = trace_df[trace_df[trace_surface_col] == hub_name] if trace_surface_col in trace_df.columns else pd.DataFrame()
    
    # Calculate trace coverage for operations
    hub_op_uids = set(hub_ops['op_uid'].astype(str))
    all_traced = set(trace_df[trace_col].astype(str))
    hub_ops_traced = hub_op_uids & all_traced
    trace_coverage = len(hub_ops_traced) / len(hub_ops) * 100 if len(hub_ops) > 0 else 0
    
    # Screen IDs
    screen_id_col = 'ScreenId' if 'ScreenId' in hub_screens.columns else 'screen_id'
    screen_ids = hub_screens[screen_id_col].tolist() if screen_id_col in hub_screens.columns else []
    
    return {
        'hub_name': hub_name,
        'screens_count': len(hub_screens),
        'screen_ids': screen_ids,
        'operations_count': len(hub_ops),
        'unique_paths_count': len(unique_paths),
        'unique_paths': unique_paths.tolist(),
        'http_methods': http_methods,
        'services_count': len(services),
        'services': services,
        'traces_count': len(hub_traces),
        'operations_traced': len(hub_ops_traced),
        'trace_coverage_pct': round(trace_coverage, 1),
        'operation_ids': hub_ops['op_uid'].tolist()
    }


def main():
    print("="*80)
    print("CONTROL PLANE DASHBOARDS - COMPLETE INVENTORY")
    print("="*80)
    print("📊 100% accurate listing of ALL dashboard hubs")
    print(f"Timestamp: {datetime.now().isoformat()}")
    print("="*80)
    
    # Load
    ops_df = pd.read_csv(MASTER_OPS, encoding='utf-8-sig', low_memory=False)
    screens_df = pd.read_csv(MASTER_SCREENS, encoding='utf-8-sig', low_memory=False)
    trace_df = pd.read_csv(MASTER_TRACE, encoding='utf-8-sig', low_memory=False)
    
    print(f"\n✅ Loaded: {len(ops_df)} ops, {len(screens_df)} screens, {len(trace_df)} traces")
    
    # Find all dashboard surfaces
    surface_col = 'SurfaceId' if 'SurfaceId' in screens_df.columns else 'surface_id'
    all_surfaces = screens_df[surface_col].unique() if surface_col in screens_df.columns else []
    dashboard_hubs = sorted([s for s in all_surfaces if str(s).startswith('DASH-')])
    
    print(f"\n📊 Total Dashboard Hubs in Control Plane: {len(dashboard_hubs)}")
    print("="*80)
    
    # Analyze each hub
    all_hub_data = []
    
    for idx, hub in enumerate(dashboard_hubs, 1):
        hub_data = analyze_dashboard_hub(hub, ops_df, screens_df, trace_df)
        all_hub_data.append(hub_data)
        
        print(f"\n{'='*80}")
        print(f"Hub #{idx}: {hub}")
        print(f"{'='*80}")
        
        print(f"\n📊 الإحصائيات:")
        print(f"   الشاشات (Screens): {hub_data['screens_count']}")
        print(f"   العمليات (Operations): {hub_data['operations_count']}")
        print(f"   المسارات الفريدة (Unique Paths): {hub_data['unique_paths_count']}")
        print(f"   Traces: {hub_data['operations_traced']}/{hub_data['operations_count']} ({hub_data['trace_coverage_pct']:.0f}%)")
        print(f"   الخدمات (Services): {hub_data['services_count']}")
        
        if hub_data['http_methods']:
            print(f"\n📊 HTTP Methods:")
            for method, count in sorted(hub_data['http_methods'].items()):
                print(f"   {method}: {count}")
        
        if hub_data['services']:
            print(f"\n📊 الخدمات المستخدمة:")
            for service, count in sorted(hub_data['services'].items(), key=lambda x: x[1], reverse=True):
                print(f"   {service}: {count} ops")
        
        if hub_data['screens_count'] > 0 and hub_data['screens_count'] <= 10:
            print(f"\n📋 Screen IDs:")
            for screen_id in hub_data['screen_ids']:
                print(f"   - {screen_id}")
        elif hub_data['screens_count'] > 10:
            print(f"\n📋 Screen IDs (first 10 of {hub_data['screens_count']}):")
            for screen_id in hub_data['screen_ids'][:10]:
                print(f"   - {screen_id}")
            print(f"   ... (+{hub_data['screens_count'] - 10} more)")
        
        if 0 < hub_data['operations_count'] <= 15:
            print(f"\n📋 Operation IDs:")
            for op_id in hub_data['operation_ids']:
                print(f"   - {op_id}")
        elif hub_data['operations_count'] > 15:
            print(f"\n📋 Operation IDs (first 15 of {hub_data['operations_count']}):")
            for op_id in hub_data['operation_ids'][:15]:
                print(f"   - {op_id}")
            print(f"   ... (+{hub_data['operations_count'] - 15} more)")
        
        # Status
        status = '🎊 PERFECT' if hub_data['trace_coverage_pct'] == 100 and hub_data['operations_count'] > 0 else \
                 '✅ GOOD' if hub_data['trace_coverage_pct'] >= 80 else \
                 '⚠️ NEEDS WORK' if hub_data['operations_count'] == 0 else \
                 '❌ CRITICAL'
        
        print(f"\n🏆 Status: {status}")
    
    # Grand summary
    print(f"\n{'='*80}")
    print("GRAND SUMMARY - ALL DASHBOARDS")
    print(f"{'='*80}")
    
    total_screens = sum(h['screens_count'] for h in all_hub_data)
    total_ops = sum(h['operations_count'] for h in all_hub_data)
    total_paths = sum(h['unique_paths_count'] for h in all_hub_data)
    total_ops_traced = sum(h['operations_traced'] for h in all_hub_data)
    
    print(f"\n📊 الإجماليات:")
    print(f"   عدد اللوحات (Dashboard Hubs): {len(dashboard_hubs)}")
    print(f"   إجمالي الشاشات (Total Screens): {total_screens}")
    print(f"   إجمالي العمليات (Total Operations): {total_ops}")
    print(f"   إجمالي المسارات الفريدة (Unique Paths): {total_paths}")
    print(f"   إجمالي Traces: {total_ops_traced} ({total_ops_traced/total_ops*100:.1f}%)")
    
    print(f"\n📊 التوزيع:")
    perfect_count = sum(1 for h in all_hub_data if h['trace_coverage_pct'] == 100 and h['operations_count'] > 0)
    good_count = sum(1 for h in all_hub_data if 80 <= h['trace_coverage_pct'] < 100)
    needs_work = sum(1 for h in all_hub_data if h['operations_count'] == 0 or h['trace_coverage_pct'] < 80)
    
    print(f"   🎊 Perfect (100%): {perfect_count}/{len(dashboard_hubs)}")
    print(f"   ✅ Good (80-99%): {good_count}/{len(dashboard_hubs)}")
    print(f"   ⚠️ Needs Work: {needs_work}/{len(dashboard_hubs)}")
    
    print(f"\n🏆 FINAL STATUS:")
    if perfect_count == len(dashboard_hubs):
        print(f"   🎊 ALL {len(dashboard_hubs)} DASHBOARDS PERFECT!")
    else:
        print(f"   ✅ {perfect_count}/{len(dashboard_hubs)} DASHBOARDS PERFECT")
        print(f"   ✅ {good_count} GOOD, {needs_work} NEEDS WORK")
    
    # Save JSON
    output_file = REPO_ROOT / "reports/control_plane_dashboards_complete_inventory.json"
    output_file.parent.mkdir(parents=True, exist_ok=True)
    
    with open(output_file, 'w', encoding='utf-8') as f:
        json.dump({
            'timestamp': datetime.now().isoformat(),
            'total_hubs': len(dashboard_hubs),
            'dashboard_hubs': all_hub_data,
            'summary': {
                'total_screens': total_screens,
                'total_operations': total_ops,
                'total_unique_paths': total_paths,
                'total_traced': total_ops_traced,
                'trace_coverage_pct': round(total_ops_traced/total_ops*100, 1),
                'perfect_count': perfect_count,
                'good_count': good_count,
                'needs_work_count': needs_work
            }
        }, f, indent=2, ensure_ascii=False, default=str)
    
    print(f"\n✅ Detailed JSON saved: {output_file.relative_to(REPO_ROOT)}")
    print("="*80)


if __name__ == "__main__":
    main()

