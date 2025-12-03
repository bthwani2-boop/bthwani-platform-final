#!/usr/bin/env python3
"""
WLT Stack Complete Analysis - Phase B Batch 2.1
===============================================
⚠️ FINANCIAL SERVICE - Extra Care Required!

Complete closure analysis for WLT ecosystem:
- Service: srv-wlt (Wallet/Ledger)
- Integrations: DSH, KNZ, AMN (payment flows)
- Dashboards: DASH-FIN (COD, Settlement, Ledger tabs)
- Critical Ops: Journal, Settlement, Adjustments, COD Controls
- Critical Vars: Financial configuration
"""

import pandas as pd
import json
from pathlib import Path
from datetime import datetime

# Configuration
REPO_ROOT = Path(__file__).resolve().parents[2]
TARGET_CODE = "WLT"
TARGET_NAME = "Wallet / Ledger"
BATCH_NAME = "Phase B - Batch 2.1 - WLT Stack Complete"

# SSoT files
MASTER_OPS = REPO_ROOT / "registry/master-ops/Master_OPERATIONS_UNIVERSE_normalized.csv"
MASTER_OAS = REPO_ROOT / "registry/master-ops/Master_OAS_OPERATIONS.csv"
MASTER_SCREENS = REPO_ROOT / "registry/master-ops/Master_SCREENS_CATALOG.csv"
MASTER_TRACE = REPO_ROOT / "registry/master-ops/Master_TRACEABILITY.csv"
MASTER_VARS = REPO_ROOT / "registry/master-ops/Master_RUNTIME_VARS_CATALOG.csv"

# Output
OUTPUT_JSON = REPO_ROOT / "reports/wlt_stack_complete_analysis.json"


def print_header():
    """Print header"""
    print("="*80)
    print("WLT STACK COMPLETE ANALYSIS - PHASE B BATCH 2.1")
    print("="*80)
    print(f"⚠️  FINANCIAL SERVICE - Extra Care Required!")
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


def analyze_wlt_service(ops_df, oas_df, trace_df):
    """Analyze WLT service"""
    print("\n" + "="*80)
    print("SECTION 1: WLT SERVICE ANALYSIS")
    print("="*80)
    print("⚠️  FINANCIAL SERVICE ANALYSIS")
    
    wlt_ops = ops_df[ops_df['service_code'] == TARGET_CODE].copy()
    wlt_oas = oas_df[oas_df['service_code'] == TARGET_CODE].copy()
    
    print(f"\n📊 WLT Operations: {len(wlt_ops)}")
    print(f"📊 WLT OAS: {len(wlt_oas)}")
    
    # Trace coverage
    trace_col = 'OperationId' if 'OperationId' in trace_df.columns else 'op_uid'
    all_wlt_ops = set(wlt_ops['op_uid'].astype(str))
    all_traced = set(trace_df[trace_col].astype(str))
    wlt_traced = all_wlt_ops & all_traced
    
    # Metrics
    with_surface = len(wlt_ops[wlt_ops['surface_id'].notna() & (wlt_ops['surface_id'] != '')])
    surface_coverage = with_surface / len(wlt_ops) * 100
    oas_parity = len(wlt_oas) / len(wlt_ops) * 100
    trace_coverage = len(wlt_traced) / len(wlt_ops) * 100
    overall_score = (surface_coverage * 0.3 + oas_parity * 0.4 + trace_coverage * 0.3)
    
    print(f"\n📊 Metrics:")
    print(f"   Surface: {surface_coverage:.1f}%")
    print(f"   OAS Parity: {oas_parity:.1f}%")
    print(f"   Trace: {trace_coverage:.1f}%")
    print(f"   Score: {overall_score:.1f}/100")
    
    # Surface distribution
    by_surface = wlt_ops['surface_id'].value_counts()
    print(f"\n📊 By Surface (top 10):")
    for surface, count in list(by_surface.items())[:10]:
        print(f"   {surface}: {count}")
    
    return {
        'operations': len(wlt_ops),
        'oas_operations': len(wlt_oas),
        'traced_operations': len(wlt_traced),
        'with_surface': with_surface,
        'surface_coverage': round(surface_coverage, 1),
        'oas_parity': round(oas_parity, 1),
        'trace_coverage': round(trace_coverage, 1),
        'overall_score': round(overall_score, 1),
        'by_surface': by_surface.to_dict()
    }, wlt_ops


def analyze_critical_financial_ops(wlt_ops):
    """Analyze critical financial operations"""
    print("\n" + "="*80)
    print("SECTION 2: CRITICAL FINANCIAL OPERATIONS")
    print("="*80)
    print("⚠️  Analyzing Journal, Settlement, Adjustments, COD")
    
    # Critical keywords
    critical_ops = {
        'Journal/Ledger': ['journal', 'ledger', 'entry', 'posting'],
        'Settlement': ['settlement', 'payout', 'withdraw'],
        'Adjustments': ['adjust', 'refund', 'correction'],
        'COD Controls': ['cod', 'cash', 'collect'],
        'Payment Intents': ['intent', 'payment', 'charge']
    }
    
    results = {}
    for category, keywords in critical_ops.items():
        pattern = '|'.join(keywords)
        cat_ops = wlt_ops[
            wlt_ops['path_or_route'].astype(str).str.contains(pattern, na=False, case=False, regex=True) |
            wlt_ops['op_uid'].astype(str).str.contains(pattern, na=False, case=False, regex=True)
        ]
        results[category] = len(cat_ops)
        print(f"   {category}: {len(cat_ops)} operations")
    
    return results


def analyze_wlt_integrations(ops_df):
    """Analyze WLT integrations with other services"""
    print("\n" + "="*80)
    print("SECTION 3: WLT INTEGRATIONS ANALYSIS")
    print("="*80)
    
    # Services that use WLT
    integrated_services = ['DSH', 'KNZ', 'AMN', 'ARB']
    
    integrations = {}
    for service in integrated_services:
        # Find operations that mention both WLT and the service
        service_ops = ops_df[ops_df['service_code'] == service].copy()
        
        # Operations that might call WLT
        potential_wlt_calls = service_ops[
            service_ops['path_or_route'].astype(str).str.contains('payment|wallet|ledger|settlement|intent', na=False, case=False, regex=True)
        ]
        
        integrations[service] = len(potential_wlt_calls)
        print(f"   {service} → WLT integration points: {len(potential_wlt_calls)}")
    
    return integrations


def analyze_wlt_dashboards(screens_df):
    """Analyze WLT dashboards"""
    print("\n" + "="*80)
    print("SECTION 4: WLT DASHBOARDS ANALYSIS")
    print("="*80)
    
    service_col = 'RelatedService' if 'RelatedService' in screens_df.columns else 'service_code'
    wlt_screens = screens_df[screens_df[service_col] == TARGET_CODE].copy()
    
    print(f"\n📊 WLT Screens Total: {len(wlt_screens)}")
    
    # Find financial dashboards
    surface_col = 'SurfaceId' if 'SurfaceId' in screens_df.columns else 'surface_id'
    
    fin_dashboards = ['DASH-FIN', 'DASH-ADMIN', 'DASH-SERVICES']
    
    dashboard_results = {}
    for dash in fin_dashboards:
        dash_screens = wlt_screens[wlt_screens[surface_col] == dash] if surface_col in wlt_screens.columns else pd.DataFrame()
        if len(dash_screens) > 0:
            dashboard_results[dash] = len(dash_screens)
            print(f"   {dash}: {len(dash_screens)} WLT screens")
    
    return {
        'total_wlt_screens': len(wlt_screens),
        'financial_dashboards': dashboard_results
    }


def analyze_wlt_vars(vars_df):
    """Analyze WLT critical vars"""
    print("\n" + "="*80)
    print("SECTION 5: WLT CRITICAL VARS ANALYSIS")
    print("="*80)
    print("⚠️  Financial configuration vars")
    
    # Find WLT vars
    key_col = 'key' if 'key' in vars_df.columns else 'var_key'
    wlt_vars = vars_df[
        (vars_df[key_col].astype(str).str.contains('WLT', na=False, case=False)) |
        (vars_df['service'].astype(str).str.contains('WLT|WALLET|LEDGER', na=False, case=False, regex=True) if 'service' in vars_df.columns else False)
    ].copy()
    
    print(f"\n📊 WLT Vars: {len(wlt_vars)}")
    
    if len(wlt_vars) > 0:
        missing_default = len(wlt_vars[wlt_vars['default_value'].isna() | (wlt_vars['default_value'] == '')])
        missing_service = len(wlt_vars[wlt_vars['service'].isna() | (wlt_vars['service'] == '')]) if 'service' in wlt_vars.columns else 0
        
        print(f"   Missing default_value: {missing_default}")
        print(f"   Missing service: {missing_service}")
        
        # Show critical vars
        if len(wlt_vars) > 0:
            print(f"\n📋 Sample WLT vars:")
            for idx, var in wlt_vars.head(10).iterrows():
                var_key = var[key_col]
                has_default = pd.notna(var['default_value']) and var['default_value'] != ''
                print(f"   {var_key}: {'✅' if has_default else '⚠️ missing default'}")
    
    return {
        'total_vars': len(wlt_vars),
        'missing_default': missing_default if len(wlt_vars) > 0 else 0,
        'missing_service': missing_service if len(wlt_vars) > 0 else 0
    }


def generate_worklist(service, critical_ops, integrations, dashboards, vars_analysis):
    """Generate worklist"""
    print("\n" + "="*80)
    print("SECTION 7: WORKLIST GENERATION")
    print("="*80)
    print("⚠️  FINANCIAL SERVICE - All tasks require extra validation")
    
    tasks = []
    task_id = 1
    
    # Surface coverage gap
    missing_surface = service['operations'] - service['with_surface']
    if missing_surface > 0:
        tasks.append({
            'id': f'T-{TARGET_CODE}-OPS-ENRICH-{task_id:03d}',
            'type': 'ENRICH',
            'risk': 'Low',
            'description': f'Fill {missing_surface} missing surface_id',
            'affected_count': missing_surface,
            'safe_for_auto': True,
            'note': 'Financial service - verify carefully'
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
    
    print(f"\n📋 Total Tasks: {len(tasks)}")
    for task in tasks:
        risk_icon = '⚠️' if task['risk'] in ['Medium', 'High'] else '✅'
        print(f"   {risk_icon} {task['id']}: [{task['type']}] {task['risk']} - {task['description']}")
    
    if len(tasks) == 0:
        print(f"   ✅ No tasks needed - WLT already perfect!")
    
    return tasks


def main():
    """Main analysis"""
    print_header()
    
    ops_df, oas_df, screens_df, trace_df, vars_df = load_data()
    
    service, wlt_ops = analyze_wlt_service(ops_df, oas_df, trace_df)
    critical_ops = analyze_critical_financial_ops(wlt_ops)
    integrations = analyze_wlt_integrations(ops_df)
    dashboards = analyze_wlt_dashboards(screens_df)
    vars_analysis = analyze_wlt_vars(vars_df)
    worklist = generate_worklist(service, critical_ops, integrations, dashboards, vars_analysis)
    
    # Exit criteria check
    print("\n" + "="*80)
    print("EXIT CRITERIA VALIDATION")
    print("="*80)
    
    # Criterion 1: Critical financial ops documented
    total_critical = sum(critical_ops.values())
    print(f"\n✅ Criterion 1: Critical Financial Operations")
    print(f"   Total critical ops: {total_critical}")
    print(f"   Status: {'COMPLETE ✅' if total_critical > 0 else 'NEEDS WORK'}")
    
    # Criterion 2: WLT vars complete
    vars_complete = vars_analysis['missing_default'] == 0
    print(f"\n✅ Criterion 2: WLT Vars Complete")
    print(f"   Missing defaults: {vars_analysis['missing_default']}")
    print(f"   Status: {'COMPLETE ✅' if vars_complete else 'NEEDS WORK'}")
    
    # Criterion 3: All metrics near-perfect
    all_near_perfect = (service['overall_score'] >= 95)
    print(f"\n✅ Criterion 3: Near-Perfect Metrics")
    print(f"   Overall score: {service['overall_score']}/100")
    print(f"   Status: {'COMPLETE ✅' if all_near_perfect else 'NEEDS WORK'}")
    
    # Summary
    print("\n" + "="*80)
    print("WLT STACK SUMMARY")
    print("="*80)
    print(f"\n🏆 WLT Stack Score: {service['overall_score']}/100")
    print(f"\n📊 Components:")
    print(f"   Service: {service['operations']} ops")
    print(f"   Critical Ops: {total_critical}")
    print(f"   Integrations: {len(integrations)} services")
    print(f"   Dashboards: {len(dashboards['financial_dashboards'])} dashboards")
    print(f"   Vars: {vars_analysis['total_vars']}")
    print(f"\n📋 Tasks: {len(worklist)}")
    print(f"   Low Risk: {sum(1 for t in worklist if t['risk'] == 'Low')}")
    print(f"   Medium Risk: {sum(1 for t in worklist if t['risk'] == 'Medium')}")
    
    # Save
    results = {
        'batch': BATCH_NAME,
        'target_code': TARGET_CODE,
        'is_financial_service': True,
        'timestamp': datetime.now().isoformat(),
        'service': service,
        'critical_operations': critical_ops,
        'integrations': integrations,
        'dashboards': dashboards,
        'vars': vars_analysis,
        'worklist': worklist,
        'exit_criteria': {
            'critical_ops_documented': total_critical > 0,
            'vars_complete': vars_complete,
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

