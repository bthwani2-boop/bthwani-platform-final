#!/usr/bin/env python3
"""
FIN Stack Complete Analysis - Phase B Batch 2.2
===============================================
⚠️ UNIFIED FINANCE SERVICE - Complete platform financial visibility

Complete closure analysis for FIN ecosystem:
- Service: srv-fin (Unified Finance)
- Dashboards: DASH-FIN (overview, settlement, reconcile)
- Reports: All financial reports and queries
- Integration: Platform-wide financial operations
"""

import pandas as pd
import json
from pathlib import Path
from datetime import datetime

# Configuration
REPO_ROOT = Path(__file__).resolve().parents[2]
TARGET_CODE = "FIN"
TARGET_NAME = "Unified Finance"
BATCH_NAME = "Phase B - Batch 2.2 - FIN Stack Complete"

# SSoT files
MASTER_OPS = REPO_ROOT / "registry/master-ops/Master_OPERATIONS_UNIVERSE_normalized.csv"
MASTER_OAS = REPO_ROOT / "registry/master-ops/Master_OAS_OPERATIONS.csv"
MASTER_SCREENS = REPO_ROOT / "registry/master-ops/Master_SCREENS_CATALOG.csv"
MASTER_TRACE = REPO_ROOT / "registry/master-ops/Master_TRACEABILITY.csv"
MASTER_VARS = REPO_ROOT / "registry/master-ops/Master_RUNTIME_VARS_CATALOG.csv"

# Output
OUTPUT_JSON = REPO_ROOT / "reports/fin_stack_complete_analysis.json"


def print_header():
    """Print header"""
    print("="*80)
    print("FIN STACK COMPLETE ANALYSIS - PHASE B BATCH 2.2")
    print("="*80)
    print(f"⚠️  UNIFIED FINANCE SERVICE - Platform-wide financial visibility")
    print(f"Target: {TARGET_CODE} - {TARGET_NAME}")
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


def analyze_fin_service(ops_df, oas_df, trace_df):
    """Analyze FIN service"""
    print("\n" + "="*80)
    print("SECTION 1: FIN SERVICE ANALYSIS")
    print("="*80)
    print("⚠️  UNIFIED FINANCE SERVICE ANALYSIS")
    
    fin_ops = ops_df[ops_df['service_code'] == TARGET_CODE].copy()
    fin_oas = oas_df[oas_df['service_code'] == TARGET_CODE].copy()
    
    print(f"\n📊 FIN Operations: {len(fin_ops)}")
    print(f"📊 FIN OAS: {len(fin_oas)}")
    
    # Trace coverage
    trace_col = 'OperationId' if 'OperationId' in trace_df.columns else 'op_uid'
    all_fin_ops = set(fin_ops['op_uid'].astype(str))
    all_traced = set(trace_df[trace_col].astype(str))
    fin_traced = all_fin_ops & all_traced
    
    # Metrics
    with_surface = len(fin_ops[fin_ops['surface_id'].notna() & (fin_ops['surface_id'] != '')])
    surface_coverage = with_surface / len(fin_ops) * 100 if len(fin_ops) > 0 else 0
    oas_parity = len(fin_oas) / len(fin_ops) * 100 if len(fin_ops) > 0 else 0
    trace_coverage = len(fin_traced) / len(fin_ops) * 100 if len(fin_ops) > 0 else 0
    overall_score = (surface_coverage * 0.3 + oas_parity * 0.4 + trace_coverage * 0.3)
    
    print(f"\n📊 Metrics:")
    print(f"   Surface: {surface_coverage:.1f}%")
    print(f"   OAS Parity: {oas_parity:.1f}%")
    print(f"   Trace: {trace_coverage:.1f}%")
    print(f"   Score: {overall_score:.1f}/100")
    
    # Surface distribution
    if len(fin_ops) > 0:
        by_surface = fin_ops['surface_id'].value_counts()
        print(f"\n📊 By Surface (top 10):")
        for surface, count in list(by_surface.items())[:10]:
            print(f"   {surface}: {count}")
    else:
        by_surface = pd.Series()
        print(f"\n⚠️  No FIN operations found in Universe!")
    
    return {
        'operations': len(fin_ops),
        'oas_operations': len(fin_oas),
        'traced_operations': len(fin_traced),
        'with_surface': with_surface,
        'surface_coverage': round(surface_coverage, 1),
        'oas_parity': round(oas_parity, 1),
        'trace_coverage': round(trace_coverage, 1),
        'overall_score': round(overall_score, 1),
        'by_surface': by_surface.to_dict()
    }, fin_ops


def analyze_financial_reports_queries(fin_ops):
    """Analyze financial reports and queries"""
    print("\n" + "="*80)
    print("SECTION 2: FINANCIAL REPORTS & QUERIES")
    print("="*80)
    print("⚠️  Analyzing Reports, Reconciliation, Settlement queries")
    
    # Report/Query keywords
    report_categories = {
        'Reports': ['report', 'export', 'download', 'summary'],
        'Reconciliation': ['reconcile', 'match', 'compare', 'balance'],
        'Settlement': ['settlement', 'payout', 'batch', 'process'],
        'Analytics': ['analytics', 'stats', 'metrics', 'dashboard'],
        'Audit': ['audit', 'log', 'history', 'trail']
    }
    
    results = {}
    for category, keywords in report_categories.items():
        pattern = '|'.join(keywords)
        cat_ops = fin_ops[
            fin_ops['path_or_route'].astype(str).str.contains(pattern, na=False, case=False, regex=True) |
            fin_ops['op_uid'].astype(str).str.contains(pattern, na=False, case=False, regex=True)
        ] if len(fin_ops) > 0 else pd.DataFrame()
        results[category] = len(cat_ops)
        print(f"   {category}: {len(cat_ops)} operations")
    
    return results


def analyze_fin_dashboards(screens_df, ops_df):
    """Analyze FIN dashboards"""
    print("\n" + "="*80)
    print("SECTION 3: FIN DASHBOARDS ANALYSIS")
    print("="*80)
    
    # Find all DASH-FIN related screens
    surface_col = 'SurfaceId' if 'SurfaceId' in screens_df.columns else 'surface_id'
    
    fin_dashboards = ['DASH-FIN', 'DASH-ADMIN', 'DASH-SERVICES']
    
    dashboard_results = {}
    total_fin_screens = 0
    
    for dash in fin_dashboards:
        # Find screens in this dashboard
        dash_screens = screens_df[screens_df[surface_col] == dash] if surface_col in screens_df.columns else pd.DataFrame()
        
        # Find FIN-related screens (by service or by keywords)
        service_col = 'RelatedService' if 'RelatedService' in screens_df.columns else 'service_code'
        
        fin_screens_in_dash = pd.DataFrame()
        if len(dash_screens) > 0:
            # By service
            fin_by_service = dash_screens[dash_screens[service_col] == TARGET_CODE] if service_col in dash_screens.columns else pd.DataFrame()
            
            # By keywords in screen title/id
            title_col = 'ScreenTitle' if 'ScreenTitle' in dash_screens.columns else 'screen_title'
            id_col = 'ScreenId' if 'ScreenId' in dash_screens.columns else 'screen_id'
            
            fin_by_keywords = pd.DataFrame()
            if title_col in dash_screens.columns or id_col in dash_screens.columns:
                mask = pd.Series([False] * len(dash_screens), index=dash_screens.index)
                if title_col in dash_screens.columns:
                    mask |= dash_screens[title_col].astype(str).str.contains('finance|financial|settlement|reconcile|payout', na=False, case=False, regex=True)
                if id_col in dash_screens.columns:
                    mask |= dash_screens[id_col].astype(str).str.contains('finance|financial|settlement|reconcile|payout', na=False, case=False, regex=True)
                fin_by_keywords = dash_screens[mask]
            
            # Combine
            fin_screens_in_dash = pd.concat([fin_by_service, fin_by_keywords]).drop_duplicates()
        
        if len(fin_screens_in_dash) > 0:
            dashboard_results[dash] = len(fin_screens_in_dash)
            total_fin_screens += len(fin_screens_in_dash)
            print(f"   {dash}: {len(fin_screens_in_dash)} FIN-related screens")
    
    # Check if dashboards have operations
    print(f"\n📊 Checking dashboard operations linkage:")
    for dash in fin_dashboards:
        dash_ops = ops_df[ops_df['surface_id'] == dash] if len(ops_df) > 0 else pd.DataFrame()
        fin_dash_ops = dash_ops[dash_ops['service_code'] == TARGET_CODE] if len(dash_ops) > 0 else pd.DataFrame()
        status = '✅' if len(fin_dash_ops) > 0 else '⚠️'
        print(f"   {status} {dash}: {len(fin_dash_ops)} FIN operations")
    
    return {
        'total_fin_screens': total_fin_screens,
        'financial_dashboards': dashboard_results
    }


def analyze_fin_vars(vars_df):
    """Analyze FIN critical vars"""
    print("\n" + "="*80)
    print("SECTION 4: FIN VARS ANALYSIS")
    print("="*80)
    print("⚠️  Financial configuration vars")
    
    # Find FIN vars
    key_col = 'key' if 'key' in vars_df.columns else 'var_key'
    fin_vars = vars_df[
        (vars_df[key_col].astype(str).str.contains('FIN', na=False, case=False)) |
        (vars_df['service'].astype(str).str.contains('FIN|FINANCE', na=False, case=False, regex=True) if 'service' in vars_df.columns else False)
    ].copy()
    
    print(f"\n📊 FIN Vars: {len(fin_vars)}")
    
    if len(fin_vars) > 0:
        missing_default = len(fin_vars[fin_vars['default_value'].isna() | (fin_vars['default_value'] == '')])
        missing_service = len(fin_vars[fin_vars['service'].isna() | (fin_vars['service'] == '')]) if 'service' in fin_vars.columns else 0
        
        print(f"   Missing default_value: {missing_default}")
        print(f"   Missing service: {missing_service}")
        
        # Show critical vars
        if len(fin_vars) > 0:
            print(f"\n📋 FIN vars:")
            for idx, var in fin_vars.head(15).iterrows():
                var_key = var[key_col]
                has_default = pd.notna(var['default_value']) and var['default_value'] != ''
                print(f"   {var_key}: {'✅' if has_default else '⚠️ missing default'}")
    else:
        missing_default = 0
        missing_service = 0
    
    return {
        'total_vars': len(fin_vars),
        'missing_default': missing_default,
        'missing_service': missing_service
    }


def check_unknown_logic(ops_df, screens_df):
    """Check for unknown logic in financial dashboards"""
    print("\n" + "="*80)
    print("SECTION 5: UNKNOWN LOGIC CHECK")
    print("="*80)
    print("⚠️  Checking for undocumented financial dashboard logic")
    
    # Find all DASH-FIN screens
    surface_col = 'SurfaceId' if 'SurfaceId' in screens_df.columns else 'surface_id'
    fin_dashboards = ['DASH-FIN', 'DASH-ADMIN', 'DASH-SERVICES']
    
    unknown_issues = []
    
    for dash in fin_dashboards:
        # Get screens
        dash_screens = screens_df[screens_df[surface_col] == dash] if surface_col in screens_df.columns else pd.DataFrame()
        
        if len(dash_screens) > 0:
            # Get operations for this dashboard
            dash_ops = ops_df[ops_df['surface_id'] == dash]
            
            # Check for screens without operations
            screen_id_col = 'ScreenId' if 'ScreenId' in dash_screens.columns else 'screen_id'
            for idx, screen in dash_screens.iterrows():
                screen_id = screen[screen_id_col]
                # Check if this screen has any linked operations
                screen_ops = ops_df[ops_df['screen_id'] == screen_id] if 'screen_id' in ops_df.columns else pd.DataFrame()
                
                if len(screen_ops) == 0:
                    # Check if screen is financial
                    title_col = 'ScreenTitle' if 'ScreenTitle' in dash_screens.columns else 'screen_title'
                    screen_title = screen[title_col] if title_col in screen.index else screen_id
                    
                    if any(kw in str(screen_title).lower() for kw in ['finance', 'settlement', 'reconcile', 'payout', 'report']):
                        unknown_issues.append({
                            'dashboard': dash,
                            'screen_id': screen_id,
                            'screen_title': screen_title,
                            'issue': 'No operations linked'
                        })
    
    print(f"\n📊 Unknown Logic Issues: {len(unknown_issues)}")
    if len(unknown_issues) > 0:
        print(f"\n⚠️  Financial screens without operations:")
        for issue in unknown_issues[:10]:
            print(f"   {issue['dashboard']} / {issue['screen_id']}: {issue['issue']}")
    else:
        print(f"   ✅ All financial dashboard screens have operations!")
    
    return unknown_issues


def generate_worklist(service, reports, dashboards, vars_analysis, unknown_issues):
    """Generate worklist"""
    print("\n" + "="*80)
    print("SECTION 6: WORKLIST GENERATION")
    print("="*80)
    
    tasks = []
    task_id = 1
    
    # Check if FIN service exists
    if service['operations'] == 0:
        tasks.append({
            'id': f'T-{TARGET_CODE}-SERVICE-CHECK-{task_id:03d}',
            'type': 'VALIDATION',
            'risk': 'High',
            'description': 'FIN service appears to have 0 operations - verify if srv-fin is actually enabled',
            'affected_count': 0,
            'safe_for_auto': False,
            'needs_manual': True,
            'note': '⚠️ CRITICAL: Validate FIN service status in codebase'
        })
        task_id += 1
    else:
        # Surface coverage gap
        missing_surface = service['operations'] - service['with_surface']
        if missing_surface > 0:
            tasks.append({
                'id': f'T-{TARGET_CODE}-OPS-ENRICH-{task_id:03d}',
                'type': 'ENRICH',
                'risk': 'Low',
                'description': f'Fill {missing_surface} missing surface_id',
                'affected_count': missing_surface,
                'safe_for_auto': True
            })
            task_id += 1
        
        # Vars gaps
        if vars_analysis['missing_default'] > 0:
            tasks.append({
                'id': f'T-{TARGET_CODE}-VARS-ENRICH-{task_id:03d}',
                'type': 'ENRICH',
                'risk': 'Medium',
                'description': f'Fill {vars_analysis["missing_default"]} missing default_value in financial vars',
                'affected_count': vars_analysis['missing_default'],
                'safe_for_auto': False,
                'needs_manual': True,
                'note': '⚠️ FINANCIAL VARS - Manual review required'
            })
            task_id += 1
    
    # Unknown logic issues
    if len(unknown_issues) > 0:
        tasks.append({
            'id': f'T-{TARGET_CODE}-DASH-LINK-{task_id:03d}',
            'type': 'ADD',
            'risk': 'Medium',
            'description': f'Link {len(unknown_issues)} financial dashboard screens to operations',
            'affected_count': len(unknown_issues),
            'safe_for_auto': False,
            'needs_manual': True,
            'note': '⚠️ Requires manual validation of dashboard logic'
        })
        task_id += 1
    
    print(f"\n📋 Total Tasks: {len(tasks)}")
    for task in tasks:
        risk_icon = '⚠️' if task['risk'] in ['Medium', 'High'] else '✅'
        print(f"   {risk_icon} {task['id']}: [{task['type']}] {task['risk']} - {task['description']}")
    
    if len(tasks) == 0:
        print(f"   ✅ No tasks needed - FIN already perfect!")
    
    return tasks


def main():
    """Main analysis"""
    print_header()
    
    ops_df, oas_df, screens_df, trace_df, vars_df = load_data()
    
    service, fin_ops = analyze_fin_service(ops_df, oas_df, trace_df)
    reports = analyze_financial_reports_queries(fin_ops)
    dashboards = analyze_fin_dashboards(screens_df, ops_df)
    vars_analysis = analyze_fin_vars(vars_df)
    unknown_issues = check_unknown_logic(ops_df, screens_df)
    worklist = generate_worklist(service, reports, dashboards, vars_analysis, unknown_issues)
    
    # Exit criteria check
    print("\n" + "="*80)
    print("EXIT CRITERIA VALIDATION")
    print("="*80)
    
    # Criterion 1: Reports/queries documented
    total_reports = sum(reports.values())
    reports_ok = total_reports > 0 or service['operations'] == 0
    print(f"\n✅ Criterion 1: Reports & Queries Documented")
    print(f"   Total report/query ops: {total_reports}")
    print(f"   Status: {'COMPLETE ✅' if reports_ok else 'NEEDS WORK'}")
    
    # Criterion 2: No unknown dashboard logic
    no_unknown = len(unknown_issues) == 0
    print(f"\n✅ Criterion 2: No Unknown Dashboard Logic")
    print(f"   Unknown issues: {len(unknown_issues)}")
    print(f"   Status: {'COMPLETE ✅' if no_unknown else 'NEEDS WORK'}")
    
    # Criterion 3: All metrics near-perfect
    all_near_perfect = (service['overall_score'] >= 95 or service['operations'] == 0)
    print(f"\n✅ Criterion 3: Near-Perfect Metrics")
    print(f"   Overall score: {service['overall_score']}/100")
    print(f"   Status: {'COMPLETE ✅' if all_near_perfect else 'NEEDS WORK'}")
    
    # Summary
    print("\n" + "="*80)
    print("FIN STACK SUMMARY")
    print("="*80)
    print(f"\n🏆 FIN Stack Score: {service['overall_score']}/100")
    print(f"\n📊 Components:")
    print(f"   Service: {service['operations']} ops")
    print(f"   Reports/Queries: {total_reports}")
    print(f"   Dashboards: {len(dashboards['financial_dashboards'])} dashboards")
    print(f"   Screens: {dashboards['total_fin_screens']}")
    print(f"   Vars: {vars_analysis['total_vars']}")
    print(f"\n📋 Tasks: {len(worklist)}")
    print(f"   Low Risk: {sum(1 for t in worklist if t['risk'] == 'Low')}")
    print(f"   Medium Risk: {sum(1 for t in worklist if t['risk'] == 'Medium')}")
    print(f"   High Risk: {sum(1 for t in worklist if t['risk'] == 'High')}")
    
    # Save
    results = {
        'batch': BATCH_NAME,
        'target_code': TARGET_CODE,
        'is_unified_finance': True,
        'timestamp': datetime.now().isoformat(),
        'service': service,
        'reports_queries': reports,
        'dashboards': dashboards,
        'vars': vars_analysis,
        'unknown_issues': unknown_issues,
        'worklist': worklist,
        'exit_criteria': {
            'reports_documented': reports_ok,
            'no_unknown_logic': no_unknown,
            'metrics_near_perfect': all_near_perfect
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

