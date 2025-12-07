#!/usr/bin/env python3
"""
Complete Dashboard Coverage Check
=================================
Verify ALL dashboards are fully covered in SSoT
"""

import pandas as pd
import json
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parents[2]

# SSoT files
MASTER_OPS = REPO_ROOT / "registry/master-ops/Master_OPERATIONS_UNIVERSE_normalized.csv"
MASTER_SCREENS = REPO_ROOT / "registry/master-ops/Master_SCREENS_CATALOG.csv"
MASTER_TRACE = REPO_ROOT / "registry/master-ops/Master_TRACEABILITY.csv"
MASTER_VARS = REPO_ROOT / "registry/master-ops/Master_RUNTIME_VARS_CATALOG.csv"

def main():
    print("="*80)
    print("COMPLETE DASHBOARD COVERAGE CHECK")
    print("="*80)
    print("📊 Verifying ALL dashboards in main dashboard are covered\n")
    
    # Load data
    ops_df = pd.read_csv(MASTER_OPS, encoding='utf-8-sig', low_memory=False)
    screens_df = pd.read_csv(MASTER_SCREENS, encoding='utf-8-sig', low_memory=False)
    trace_df = pd.read_csv(MASTER_TRACE, encoding='utf-8-sig', low_memory=False)
    vars_df = pd.read_csv(MASTER_VARS, encoding='utf-8-sig', low_memory=False)
    
    # Find all dashboard surfaces
    surface_col = 'SurfaceId' if 'SurfaceId' in screens_df.columns else 'surface_id'
    all_surfaces = screens_df[surface_col].unique() if surface_col in screens_df.columns else []
    dashboard_surfaces = sorted([s for s in all_surfaces if str(s).startswith('DASH-')])
    
    print(f"📊 Total Dashboard Hubs Found: {len(dashboard_surfaces)}\n")
    
    # Comprehensive check for each dashboard
    results = []
    
    for dash in dashboard_surfaces:
        # Screens
        dash_screens = screens_df[screens_df[surface_col] == dash] if surface_col in screens_df.columns else pd.DataFrame()
        
        # Operations
        dash_ops = ops_df[ops_df['surface_id'] == dash]
        
        # Traces
        trace_surface_col = 'SurfaceId' if 'SurfaceId' in trace_df.columns else 'surface_id'
        dash_traces = trace_df[trace_df[trace_surface_col] == dash] if trace_surface_col in trace_df.columns else pd.DataFrame()
        
        # Operations by service
        services = dash_ops['service_code'].value_counts().to_dict() if len(dash_ops) > 0 else {}
        
        # Check completeness
        has_screens = len(dash_screens) > 0
        has_ops = len(dash_ops) > 0
        has_traces = len(dash_traces) > 0
        
        # Calculate coverage
        if len(dash_ops) > 0:
            trace_col = 'OperationId' if 'OperationId' in trace_df.columns else 'op_uid'
            dash_op_uids = set(dash_ops['op_uid'].astype(str))
            traced_ops = set(dash_traces[trace_col].astype(str)) if len(dash_traces) > 0 else set()
            ops_traced = len(dash_op_uids & traced_ops)
            trace_pct = ops_traced / len(dash_ops) * 100
        else:
            trace_pct = 0
        
        completeness_score = (
            (50 if has_screens else 0) +
            (30 if has_ops else 0) +
            (20 if trace_pct == 100 else int(trace_pct * 0.2))
        )
        
        status = '🎊' if completeness_score == 100 else '✅' if completeness_score >= 80 else '⚠️' if completeness_score >= 50 else '❌'
        
        results.append({
            'dashboard': dash,
            'screens': len(dash_screens),
            'operations': len(dash_ops),
            'traces': len(dash_traces),
            'trace_pct': round(trace_pct, 1) if len(dash_ops) > 0 else 0,
            'services': len(services),
            'completeness': completeness_score,
            'status': status
        })
        
        print(f"{status} {dash}:")
        print(f"   Screens: {len(dash_screens)}")
        print(f"   Operations: {len(dash_ops)}")
        print(f"   Traces: {len(dash_traces)} ({trace_pct:.0f}%)" if len(dash_ops) > 0 else f"   Traces: 0")
        print(f"   Services: {len(services)} {list(services.keys())[:3]}")
        print(f"   Completeness: {completeness_score}/100")
        print()
    
    # Summary
    print("="*80)
    print("SUMMARY")
    print("="*80)
    
    perfect = sum(1 for r in results if r['completeness'] == 100)
    good = sum(1 for r in results if 80 <= r['completeness'] < 100)
    needs_work = sum(1 for r in results if 50 <= r['completeness'] < 80)
    critical = sum(1 for r in results if r['completeness'] < 50)
    
    print(f"\n📊 Dashboard Coverage Status:")
    print(f"   🎊 Perfect (100):     {perfect}/{len(results)}")
    print(f"   ✅ Good (80-99):      {good}/{len(results)}")
    print(f"   ⚠️  Needs Work (50-79): {needs_work}/{len(results)}")
    print(f"   ❌ Critical (<50):    {critical}/{len(results)}")
    
    print(f"\n📊 Total Statistics:")
    print(f"   Dashboard Hubs: {len(results)}")
    print(f"   Total Screens: {sum(r['screens'] for r in results)}")
    print(f"   Total Operations: {sum(r['operations'] for r in results)}")
    print(f"   Total Traces: {sum(r['traces'] for r in results)}")
    
    # Check key dashboards
    key_dashboards = ['DASH-OPS', 'DASH-SUPPORT', 'DASH-BI', 'DASH-FIN', 'DASH-HR', 
                      'DASH-ADMIN', 'DASH-PARTNER', 'DASH-FLEET', 'DASH-GOV-PLATFORM']
    
    print(f"\n✅ Key Dashboards Check:")
    for dash in key_dashboards:
        dash_result = next((r for r in results if r['dashboard'] == dash), None)
        if dash_result:
            status_icon = dash_result['status']
            print(f"   {status_icon} {dash}: {dash_result['completeness']}/100")
        else:
            print(f"   ❌ {dash}: NOT FOUND")
    
    # Overall platform dashboard status
    all_perfect = perfect == len(results)
    most_perfect = perfect >= len(results) * 0.8
    
    print(f"\n🏆 Overall Dashboard Status:")
    if all_perfect:
        print(f"   🎊 ALL DASHBOARDS PERFECT! ({perfect}/{len(results)})")
    elif most_perfect:
        print(f"   ✅ MOST DASHBOARDS EXCELLENT ({perfect}/{len(results)} perfect)")
    else:
        print(f"   ⚠️  SOME DASHBOARDS NEED WORK ({perfect}/{len(results)} perfect)")
    
    print("\n" + "="*80)
    
    # Save detailed report
    output_file = REPO_ROOT / "reports/dashboards_complete_coverage_report.json"
    with open(output_file, 'w', encoding='utf-8') as f:
        json.dump({
            'dashboards': results,
            'summary': {
                'total': len(results),
                'perfect': perfect,
                'good': good,
                'needs_work': needs_work,
                'critical': critical
            }
        }, f, indent=2, ensure_ascii=False)
    
    print(f"✅ Detailed report saved: {output_file.relative_to(REPO_ROOT)}")
    print("="*80)


if __name__ == "__main__":
    main()

