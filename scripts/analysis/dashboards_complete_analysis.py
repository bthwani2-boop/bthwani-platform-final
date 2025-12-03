#!/usr/bin/env python3
"""
Dashboards Complete Analysis - Phase C Batch 3.2
================================================
📊 DASHBOARDS GENERAL - All operational dashboards

Complete closure analysis for Dashboard ecosystem:
- DASH-OPS (Operations Hub)
- DASH-SUPPORT (CRM/Tickets)
- DASH-BI (Analytics/Reports)
- DASH-MARKETING, DASH-FLEET, etc.
- Goal: All widgets/KPIs linked to operations + vars
"""

import pandas as pd
import json
from pathlib import Path
from datetime import datetime

# Configuration
REPO_ROOT = Path(__file__).resolve().parents[2]
BATCH_NAME = "Phase C - Batch 3.2 - Dashboards Complete"

# SSoT files
MASTER_OPS = REPO_ROOT / "registry/master-ops/Master_OPERATIONS_UNIVERSE_normalized.csv"
MASTER_OAS = REPO_ROOT / "registry/master-ops/Master_OAS_OPERATIONS.csv"
MASTER_SCREENS = REPO_ROOT / "registry/master-ops/Master_SCREENS_CATALOG.csv"
MASTER_TRACE = REPO_ROOT / "registry/master-ops/Master_TRACEABILITY.csv"
MASTER_VARS = REPO_ROOT / "registry/master-ops/Master_RUNTIME_VARS_CATALOG.csv"

# Output
OUTPUT_JSON = REPO_ROOT / "reports/dashboards_complete_analysis.json"


def print_header():
    """Print header"""
    print("="*80)
    print("DASHBOARDS COMPLETE ANALYSIS - PHASE C BATCH 3.2")
    print("="*80)
    print(f"📊 DASHBOARDS GENERAL - All operational dashboards")
    print(f"Batch: {BATCH_NAME}")
    print(f"Timestamp: {datetime.now().isoformat()}")
    print("="*80)


def load_data():
    """Load data"""
    print("\n📥 Loading SSoT data...")
    
    ops_df = pd.read_csv(MASTER_OPS, encoding='utf-8-sig', low_memory=False)
    oas_df = pd.read_csv(MASTER_OAS, encoding='utf-8-sig', low_memory=False)
    screens_df = pd.read_csv(MASTER_SCREENS, encoding='utf-8-sig', low_memory=False)
    trace_df = pd.read_csv(MASTER_TRACE, encoding='utf-8-sig', low_memory=False)
    vars_df = pd.read_csv(MASTER_VARS, encoding='utf-8-sig', low_memory=False)
    
    print(f"✅ Loaded: {len(ops_df)} ops, {len(oas_df)} OAS, {len(screens_df)} screens, {len(trace_df)} traces, {len(vars_df)} vars")
    
    return ops_df, oas_df, screens_df, trace_df, vars_df


def analyze_all_dashboards(screens_df, ops_df, trace_df):
    """Analyze all dashboard hubs"""
    print("\n" + "="*80)
    print("SECTION 1: ALL DASHBOARD HUBS ANALYSIS")
    print("="*80)
    
    surface_col = 'SurfaceId' if 'SurfaceId' in screens_df.columns else 'surface_id'
    
    # Find all DASH-* surfaces
    all_surfaces = screens_df[surface_col].unique() if surface_col in screens_df.columns else []
    dashboard_surfaces = [s for s in all_surfaces if str(s).startswith('DASH-')]
    
    print(f"\n📊 Total Dashboard Hubs: {len(dashboard_surfaces)}")
    print(f"\n📋 Dashboard Hubs Found:")
    for dash in sorted(dashboard_surfaces):
        print(f"   {dash}")
    
    # Analyze each dashboard
    dashboard_analysis = {}
    
    for dash in sorted(dashboard_surfaces):
        # Get screens
        dash_screens = screens_df[screens_df[surface_col] == dash] if surface_col in screens_df.columns else pd.DataFrame()
        
        # Get operations
        dash_ops = ops_df[ops_df['surface_id'] == dash]
        
        # Get traces
        trace_col = 'OperationId' if 'OperationId' in trace_df.columns else 'op_uid'
        surface_trace_col = 'SurfaceId' if 'SurfaceId' in trace_df.columns else 'surface_id'
        dash_traces = trace_df[trace_df[surface_trace_col] == dash] if surface_trace_col in trace_df.columns else pd.DataFrame()
        
        # Services used
        services = dash_ops['service_code'].value_counts().to_dict() if len(dash_ops) > 0 else {}
        
        dashboard_analysis[dash] = {
            'screens': len(dash_screens),
            'operations': len(dash_ops),
            'traces': len(dash_traces),
            'services': services,
            'screens_without_ops': 0,  # Will calculate below
            'ops_without_traces': 0
        }
        
        # Check screens without operations
        if len(dash_screens) > 0:
            screen_id_col = 'ScreenId' if 'ScreenId' in dash_screens.columns else 'screen_id'
            for idx, screen in dash_screens.iterrows():
                screen_id = screen[screen_id_col]
                screen_ops = ops_df[ops_df['screen_id'] == screen_id] if 'screen_id' in ops_df.columns else pd.DataFrame()
                if len(screen_ops) == 0:
                    dashboard_analysis[dash]['screens_without_ops'] += 1
        
        # Check ops without traces
        dash_op_uids = set(dash_ops['op_uid'].astype(str))
        dash_traced_ops = set(dash_traces[trace_col].astype(str)) if len(dash_traces) > 0 else set()
        dashboard_analysis[dash]['ops_without_traces'] = len(dash_op_uids - dash_traced_ops)
    
    return dashboard_analysis, dashboard_surfaces


def analyze_key_dashboards(dashboard_analysis, ops_df):
    """Deep analysis of key dashboards"""
    print("\n" + "="*80)
    print("SECTION 2: KEY DASHBOARDS DEEP ANALYSIS")
    print("="*80)
    
    key_dashboards = ['DASH-OPS', 'DASH-SUPPORT', 'DASH-BI', 'DASH-MARKETING', 'DASH-FLEET']
    
    key_analysis = {}
    
    for dash in key_dashboards:
        if dash in dashboard_analysis:
            info = dashboard_analysis[dash]
            
            print(f"\n📊 {dash}:")
            print(f"   Screens: {info['screens']}")
            print(f"   Operations: {info['operations']}")
            print(f"   Traces: {info['traces']}")
            print(f"   Services: {len(info['services'])}")
            print(f"   Screens w/o ops: {info['screens_without_ops']} {'⚠️' if info['screens_without_ops'] > 0 else '✅'}")
            print(f"   Ops w/o traces: {info['ops_without_traces']} {'⚠️' if info['ops_without_traces'] > 0 else '✅'}")
            
            if len(info['services']) > 0:
                print(f"   Top Services:")
                for service, count in sorted(info['services'].items(), key=lambda x: x[1], reverse=True)[:5]:
                    print(f"      {service}: {count} ops")
            
            # Analyze widget/KPI operations
            dash_ops = ops_df[ops_df['surface_id'] == dash]
            
            # Keywords for widgets/KPIs/reports
            widget_keywords = ['stats', 'metrics', 'summary', 'overview', 'count', 'list', 'dashboard', 'kpi', 'report']
            pattern = '|'.join(widget_keywords)
            widget_ops = dash_ops[
                dash_ops['path_or_route'].astype(str).str.contains(pattern, na=False, case=False, regex=True) |
                dash_ops['op_uid'].astype(str).str.contains(pattern, na=False, case=False, regex=True)
            ] if len(dash_ops) > 0 else pd.DataFrame()
            
            print(f"   Widget/KPI ops: {len(widget_ops)} {'✅' if len(widget_ops) > 0 else '⚠️'}")
            
            key_analysis[dash] = {
                **info,
                'widget_ops': len(widget_ops),
                'completeness': 'COMPLETE' if info['screens_without_ops'] == 0 and info['ops_without_traces'] == 0 and len(widget_ops) > 0 else 'NEEDS_WORK'
            }
        else:
            print(f"\n⚠️  {dash}: NOT FOUND")
            key_analysis[dash] = {
                'screens': 0,
                'operations': 0,
                'traces': 0,
                'services': {},
                'screens_without_ops': 0,
                'ops_without_traces': 0,
                'widget_ops': 0,
                'completeness': 'NOT_FOUND'
            }
    
    return key_analysis


def analyze_dashboard_vars(vars_df):
    """Analyze dashboard-related variables"""
    print("\n" + "="*80)
    print("SECTION 3: DASHBOARD VARS ANALYSIS")
    print("="*80)
    print("📊 Dashboard configuration, thresholds, filters")
    
    # Dashboard var keywords
    dash_var_keywords = [
        'DASH', 'DASHBOARD', 'WIDGET', 'KPI', 'CHART',
        'REFRESH', 'INTERVAL', 'THRESHOLD', 'FILTER',
        'OVERVIEW', 'CONSOLE', 'MONITORING', 'METRICS'
    ]
    
    pattern = '|'.join(dash_var_keywords)
    
    key_col = 'key' if 'key' in vars_df.columns else 'var_key'
    dash_vars = vars_df[
        vars_df[key_col].astype(str).str.contains(pattern, na=False, case=False, regex=True)
    ].copy()
    
    print(f"\n📊 Dashboard Vars: {len(dash_vars)}")
    
    if len(dash_vars) > 0:
        missing_default = len(dash_vars[dash_vars['default_value'].isna() | (dash_vars['default_value'] == '')])
        missing_service = len(dash_vars[dash_vars['service'].isna() | (dash_vars['service'] == '')]) if 'service' in dash_vars.columns else 0
        
        print(f"   Missing default_value: {missing_default}")
        print(f"   Missing service: {missing_service}")
        
        # Show by category
        refresh_vars = dash_vars[dash_vars[key_col].astype(str).str.contains('REFRESH|INTERVAL', na=False, case=False, regex=True)]
        threshold_vars = dash_vars[dash_vars[key_col].astype(str).str.contains('THRESHOLD', na=False, case=False, regex=True)]
        
        print(f"\n   Refresh/Interval vars: {len(refresh_vars)}")
        print(f"   Threshold vars: {len(threshold_vars)}")
    else:
        missing_default = 0
        missing_service = 0
    
    return {
        'total_vars': len(dash_vars),
        'missing_default': missing_default,
        'missing_service': missing_service
    }


def check_unknown_dashboard_operations(dashboard_analysis):
    """Check for unknown dashboard operations"""
    print("\n" + "="*80)
    print("SECTION 4: UNKNOWN OPERATIONS CHECK")
    print("="*80)
    
    issues = []
    
    for dash, info in dashboard_analysis.items():
        # Screens without operations
        if info['screens_without_ops'] > 0:
            issues.append({
                'dashboard': dash,
                'type': 'SCREENS_WITHOUT_OPS',
                'count': info['screens_without_ops'],
                'severity': 'Medium'
            })
        
        # Operations without traces
        if info['ops_without_traces'] > 0:
            issues.append({
                'dashboard': dash,
                'type': 'OPS_WITHOUT_TRACES',
                'count': info['ops_without_traces'],
                'severity': 'Low'
            })
    
    print(f"\n📊 Unknown/Missing Issues: {len(issues)}")
    
    if len(issues) > 0:
        print(f"\n⚠️  Issues Found:")
        for issue in issues:
            print(f"   {issue['dashboard']}: {issue['type']} ({issue['count']} items)")
    else:
        print(f"   ✅ All dashboards fully documented!")
    
    return issues


def generate_worklist(dashboard_analysis, key_analysis, vars_analysis, issues):
    """Generate worklist"""
    print("\n" + "="*80)
    print("SECTION 5: WORKLIST GENERATION")
    print("="*80)
    
    tasks = []
    task_id = 1
    
    # Dashboard-specific issues
    for dash, info in key_analysis.items():
        if info['completeness'] == 'NEEDS_WORK':
            if info['screens_without_ops'] > 0:
                tasks.append({
                    'id': f'T-DASH-LINK-{task_id:03d}',
                    'type': 'ADD',
                    'risk': 'Medium',
                    'dashboard': dash,
                    'description': f'{dash}: Link {info["screens_without_ops"]} screens to operations',
                    'affected_count': info['screens_without_ops'],
                    'safe_for_auto': False,
                    'needs_manual': True,
                    'note': 'Requires dashboard logic review'
                })
                task_id += 1
            
            if info['ops_without_traces'] > 0:
                tasks.append({
                    'id': f'T-DASH-TRACE-{task_id:03d}',
                    'type': 'ADD',
                    'risk': 'Low',
                    'dashboard': dash,
                    'description': f'{dash}: Create {info["ops_without_traces"]} traces',
                    'affected_count': info['ops_without_traces'],
                    'safe_for_auto': True
                })
                task_id += 1
    
    # Vars gaps
    if vars_analysis['missing_default'] > 0:
        tasks.append({
            'id': f'T-DASH-VARS-ENRICH-{task_id:03d}',
            'type': 'ENRICH',
            'risk': 'Low',
            'description': f'Fill {vars_analysis["missing_default"]} missing dashboard var defaults',
            'affected_count': vars_analysis['missing_default'],
            'safe_for_auto': True
        })
        task_id += 1
    
    print(f"\n📋 Total Tasks: {len(tasks)}")
    for task in tasks:
        risk_icon = '⚠️' if task['risk'] in ['Medium', 'High'] else '✅'
        print(f"   {risk_icon} {task['id']}: [{task['type']}] {task['risk']} - {task['description']}")
    
    if len(tasks) == 0:
        print(f"   ✅ No tasks needed - All dashboards complete!")
    
    return tasks


def main():
    """Main analysis"""
    print_header()
    
    ops_df, oas_df, screens_df, trace_df, vars_df = load_data()
    
    dashboard_analysis, dashboard_surfaces = analyze_all_dashboards(screens_df, ops_df, trace_df)
    key_analysis = analyze_key_dashboards(dashboard_analysis, ops_df)
    vars_analysis = analyze_dashboard_vars(vars_df)
    issues = check_unknown_dashboard_operations(dashboard_analysis)
    worklist = generate_worklist(dashboard_analysis, key_analysis, vars_analysis, issues)
    
    # Exit criteria check
    print("\n" + "="*80)
    print("EXIT CRITERIA VALIDATION")
    print("="*80)
    
    # Criterion 1: All key dashboards have widgets/KPIs
    key_dashboards_complete = all(
        key_analysis[dash]['widget_ops'] > 0 
        for dash in ['DASH-OPS', 'DASH-SUPPORT', 'DASH-BI'] 
        if dash in key_analysis and key_analysis[dash]['completeness'] != 'NOT_FOUND'
    )
    print(f"\n✅ Criterion 1: Key Dashboards Have Widgets/KPIs")
    print(f"   Status: {'PASS ✅' if key_dashboards_complete else 'NEEDS WORK'}")
    
    # Criterion 2: All dashboards have traces
    all_traced = all(info['ops_without_traces'] == 0 for info in dashboard_analysis.values())
    print(f"\n✅ Criterion 2: All Dashboard Ops Traced")
    print(f"   Status: {'PASS ✅' if all_traced else 'NEEDS WORK'}")
    
    # Criterion 3: No unknown operations
    no_unknown = len(issues) == 0
    print(f"\n✅ Criterion 3: No Unknown Dashboard Logic")
    print(f"   Issues: {len(issues)}")
    print(f"   Status: {'PASS ✅' if no_unknown else 'NEEDS WORK'}")
    
    # Summary
    print("\n" + "="*80)
    print("DASHBOARDS SUMMARY")
    print("="*80)
    print(f"\n📊 Total Dashboard Hubs: {len(dashboard_surfaces)}")
    print(f"📊 Total Dashboard Screens: {sum(info['screens'] for info in dashboard_analysis.values())}")
    print(f"📊 Total Dashboard Operations: {sum(info['operations'] for info in dashboard_analysis.values())}")
    print(f"📊 Total Dashboard Traces: {sum(info['traces'] for info in dashboard_analysis.values())}")
    
    print(f"\n📋 Key Dashboards Status:")
    for dash in ['DASH-OPS', 'DASH-SUPPORT', 'DASH-BI', 'DASH-MARKETING', 'DASH-FLEET']:
        if dash in key_analysis:
            status = key_analysis[dash]['completeness']
            icon = '✅' if status == 'COMPLETE' else '⚠️' if status == 'NEEDS_WORK' else '❌'
            print(f"   {icon} {dash}: {status}")
    
    print(f"\n📋 Tasks: {len(worklist)}")
    
    # Save
    results = {
        'batch': BATCH_NAME,
        'is_dashboards': True,
        'timestamp': datetime.now().isoformat(),
        'all_dashboards': dashboard_analysis,
        'dashboard_surfaces': dashboard_surfaces,
        'key_dashboards': key_analysis,
        'vars': vars_analysis,
        'issues': issues,
        'worklist': worklist,
        'exit_criteria': {
            'key_dashboards_complete': key_dashboards_complete,
            'all_traced': all_traced,
            'no_unknown': no_unknown
        },
        'summary': {
            'total_hubs': len(dashboard_surfaces),
            'total_screens': sum(info['screens'] for info in dashboard_analysis.values()),
            'total_operations': sum(info['operations'] for info in dashboard_analysis.values()),
            'total_traces': sum(info['traces'] for info in dashboard_analysis.values())
        }
    }
    
    OUTPUT_JSON.parent.mkdir(parents=True, exist_ok=True)
    with open(OUTPUT_JSON, 'w', encoding='utf-8') as f:
        json.dump(results, f, indent=2, ensure_ascii=False, default=str)
    
    print(f"\n✅ Saved: {OUTPUT_JSON.relative_to(REPO_ROOT)}")
    print("="*80)
    
    return results


if __name__ == "__main__":
    main()

