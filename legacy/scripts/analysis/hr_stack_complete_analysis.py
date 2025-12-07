#!/usr/bin/env python3
"""
HR Stack Complete Analysis - Phase B Batch 2.3
==============================================
⚠️ HR/PAYROLL SERVICE - Employee & compensation management

Complete closure analysis for HR ecosystem:
- Service: srv-hr (HRMS/Payroll)
- Dashboards: DASH-HR, DASH-PAYROLL
- Operations: Payroll, Attendance, Employee management
- Vars: Salary cycles, attendance rules
"""

import pandas as pd
import json
from pathlib import Path
from datetime import datetime

# Configuration
REPO_ROOT = Path(__file__).resolve().parents[2]
TARGET_CODE = "HR"
TARGET_NAME = "HRMS / Payroll"
BATCH_NAME = "Phase B - Batch 2.3 - HR Stack Complete"

# SSoT files
MASTER_OPS = REPO_ROOT / "registry/master-ops/Master_OPERATIONS_UNIVERSE_normalized.csv"
MASTER_OAS = REPO_ROOT / "registry/master-ops/Master_OAS_OPERATIONS.csv"
MASTER_SCREENS = REPO_ROOT / "registry/master-ops/Master_SCREENS_CATALOG.csv"
MASTER_TRACE = REPO_ROOT / "registry/master-ops/Master_TRACEABILITY.csv"
MASTER_VARS = REPO_ROOT / "registry/master-ops/Master_RUNTIME_VARS_CATALOG.csv"

# Output
OUTPUT_JSON = REPO_ROOT / "reports/hr_stack_complete_analysis.json"


def print_header():
    """Print header"""
    print("="*80)
    print("HR STACK COMPLETE ANALYSIS - PHASE B BATCH 2.3")
    print("="*80)
    print(f"⚠️  HRMS/PAYROLL SERVICE - Employee & compensation management")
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


def analyze_hr_service(ops_df, oas_df, trace_df):
    """Analyze HR service"""
    print("\n" + "="*80)
    print("SECTION 1: HR SERVICE ANALYSIS")
    print("="*80)
    print("⚠️  HRMS/PAYROLL SERVICE ANALYSIS")
    
    hr_ops = ops_df[ops_df['service_code'] == TARGET_CODE].copy()
    hr_oas = oas_df[oas_df['service_code'] == TARGET_CODE].copy()
    
    print(f"\n📊 HR Operations: {len(hr_ops)}")
    print(f"📊 HR OAS: {len(hr_oas)}")
    
    if len(hr_ops) == 0:
        print(f"\n⚠️  WARNING: No HR operations found!")
        print(f"   This might indicate:")
        print(f"   1. HR service not yet implemented")
        print(f"   2. Operations misclassified under different service code")
        print(f"   3. Need to check codebase for srv-hr existence")
        
        return {
            'operations': 0,
            'oas_operations': 0,
            'traced_operations': 0,
            'with_surface': 0,
            'surface_coverage': 0,
            'oas_parity': 0,
            'trace_coverage': 0,
            'overall_score': 0,
            'by_surface': {},
            'service_exists': False
        }, hr_ops
    
    # Trace coverage
    trace_col = 'OperationId' if 'OperationId' in trace_df.columns else 'op_uid'
    all_hr_ops = set(hr_ops['op_uid'].astype(str))
    all_traced = set(trace_df[trace_col].astype(str))
    hr_traced = all_hr_ops & all_traced
    
    # Metrics
    with_surface = len(hr_ops[hr_ops['surface_id'].notna() & (hr_ops['surface_id'] != '')])
    surface_coverage = with_surface / len(hr_ops) * 100
    oas_parity = len(hr_oas) / len(hr_ops) * 100
    trace_coverage = len(hr_traced) / len(hr_ops) * 100
    overall_score = (surface_coverage * 0.3 + oas_parity * 0.4 + trace_coverage * 0.3)
    
    print(f"\n📊 Metrics:")
    print(f"   Surface: {surface_coverage:.1f}%")
    print(f"   OAS Parity: {oas_parity:.1f}%")
    print(f"   Trace: {trace_coverage:.1f}%")
    print(f"   Score: {overall_score:.1f}/100")
    
    # Surface distribution
    by_surface = hr_ops['surface_id'].value_counts()
    print(f"\n📊 By Surface (top 10):")
    for surface, count in list(by_surface.items())[:10]:
        print(f"   {surface}: {count}")
    
    return {
        'operations': len(hr_ops),
        'oas_operations': len(hr_oas),
        'traced_operations': len(hr_traced),
        'with_surface': with_surface,
        'surface_coverage': round(surface_coverage, 1),
        'oas_parity': round(oas_parity, 1),
        'trace_coverage': round(trace_coverage, 1),
        'overall_score': round(overall_score, 1),
        'by_surface': by_surface.to_dict(),
        'service_exists': True
    }, hr_ops


def analyze_payroll_attendance_ops(hr_ops):
    """Analyze payroll and attendance operations"""
    print("\n" + "="*80)
    print("SECTION 2: PAYROLL & ATTENDANCE OPERATIONS")
    print("="*80)
    print("⚠️  Analyzing Payroll, Attendance, Employee management")
    
    if len(hr_ops) == 0:
        print(f"   ⚠️ No HR operations to analyze")
        return {
            'Payroll': 0,
            'Attendance': 0,
            'Employees': 0,
            'Leave': 0,
            'Performance': 0
        }
    
    # Operation keywords
    hr_categories = {
        'Payroll': ['payroll', 'salary', 'payment', 'wage'],
        'Attendance': ['attendance', 'checkin', 'checkout', 'clock', 'shift'],
        'Employees': ['employee', 'staff', 'user', 'profile'],
        'Leave': ['leave', 'vacation', 'absence', 'time-off'],
        'Performance': ['performance', 'review', 'evaluation', 'appraisal']
    }
    
    results = {}
    for category, keywords in hr_categories.items():
        pattern = '|'.join(keywords)
        cat_ops = hr_ops[
            hr_ops['path_or_route'].astype(str).str.contains(pattern, na=False, case=False, regex=True) |
            hr_ops['op_uid'].astype(str).str.contains(pattern, na=False, case=False, regex=True)
        ]
        results[category] = len(cat_ops)
        print(f"   {category}: {len(cat_ops)} operations")
    
    return results


def analyze_hr_dashboards(screens_df, ops_df):
    """Analyze HR dashboards"""
    print("\n" + "="*80)
    print("SECTION 3: HR DASHBOARDS ANALYSIS")
    print("="*80)
    
    # Find all HR dashboard screens
    surface_col = 'SurfaceId' if 'SurfaceId' in screens_df.columns else 'surface_id'
    
    hr_dashboards = ['DASH-HR', 'DASH-PAYROLL', 'DASH-ADMIN']
    
    dashboard_results = {}
    total_hr_screens = 0
    
    for dash in hr_dashboards:
        # Get screens in this dashboard
        dash_screens = screens_df[screens_df[surface_col] == dash] if surface_col in screens_df.columns else pd.DataFrame()
        
        # Find HR-related screens
        service_col = 'RelatedService' if 'RelatedService' in screens_df.columns else 'service_code'
        
        hr_screens_in_dash = pd.DataFrame()
        if len(dash_screens) > 0:
            # By service
            hr_by_service = dash_screens[dash_screens[service_col] == TARGET_CODE] if service_col in dash_screens.columns else pd.DataFrame()
            
            # By keywords in screen title/id
            title_col = 'ScreenTitle' if 'ScreenTitle' in dash_screens.columns else 'screen_title'
            id_col = 'ScreenId' if 'ScreenId' in dash_screens.columns else 'screen_id'
            
            hr_by_keywords = pd.DataFrame()
            if title_col in dash_screens.columns or id_col in dash_screens.columns:
                mask = pd.Series([False] * len(dash_screens), index=dash_screens.index)
                if title_col in dash_screens.columns:
                    mask |= dash_screens[title_col].astype(str).str.contains('hr|payroll|salary|attendance|employee', na=False, case=False, regex=True)
                if id_col in dash_screens.columns:
                    mask |= dash_screens[id_col].astype(str).str.contains('hr|payroll|salary|attendance|employee', na=False, case=False, regex=True)
                hr_by_keywords = dash_screens[mask]
            
            # Combine
            hr_screens_in_dash = pd.concat([hr_by_service, hr_by_keywords]).drop_duplicates()
        
        if len(hr_screens_in_dash) > 0:
            dashboard_results[dash] = len(hr_screens_in_dash)
            total_hr_screens += len(hr_screens_in_dash)
            print(f"   {dash}: {len(hr_screens_in_dash)} HR-related screens")
    
    # Check if dashboards have operations
    print(f"\n📊 Checking dashboard operations linkage:")
    for dash in hr_dashboards:
        dash_ops = ops_df[ops_df['surface_id'] == dash] if len(ops_df) > 0 else pd.DataFrame()
        hr_dash_ops = dash_ops[dash_ops['service_code'] == TARGET_CODE] if len(dash_ops) > 0 else pd.DataFrame()
        status = '✅' if len(hr_dash_ops) > 0 else '⚠️'
        print(f"   {status} {dash}: {len(hr_dash_ops)} HR operations")
    
    return {
        'total_hr_screens': total_hr_screens,
        'hr_dashboards': dashboard_results
    }


def analyze_hr_vars(vars_df):
    """Analyze HR critical vars"""
    print("\n" + "="*80)
    print("SECTION 4: HR VARS ANALYSIS")
    print("="*80)
    print("⚠️  Payroll/Attendance configuration vars")
    
    # Find HR vars
    key_col = 'key' if 'key' in vars_df.columns else 'var_key'
    hr_vars = vars_df[
        (vars_df[key_col].astype(str).str.contains('HR|PAYROLL|SALARY|ATTENDANCE', na=False, case=False, regex=True)) |
        (vars_df['service'].astype(str).str.contains('HR|PAYROLL', na=False, case=False, regex=True) if 'service' in vars_df.columns else False)
    ].copy()
    
    print(f"\n📊 HR Vars: {len(hr_vars)}")
    
    if len(hr_vars) > 0:
        missing_default = len(hr_vars[hr_vars['default_value'].isna() | (hr_vars['default_value'] == '')])
        missing_service = len(hr_vars[hr_vars['service'].isna() | (hr_vars['service'] == '')]) if 'service' in hr_vars.columns else 0
        
        print(f"   Missing default_value: {missing_default}")
        print(f"   Missing service: {missing_service}")
        
        # Show critical vars
        print(f"\n📋 HR vars:")
        for idx, var in hr_vars.head(15).iterrows():
            var_key = var[key_col]
            has_default = pd.notna(var['default_value']) and var['default_value'] != ''
            has_service = pd.notna(var['service']) and var['service'] != '' if 'service' in var.index else True
            print(f"   {var_key}: {'✅' if has_default and has_service else '⚠️ missing'}")
    else:
        missing_default = 0
        missing_service = 0
        print(f"   ℹ️  No HR-specific vars found")
    
    return {
        'total_vars': len(hr_vars),
        'missing_default': missing_default,
        'missing_service': missing_service
    }


def check_codebase_existence():
    """Check if HR service exists in codebase"""
    print("\n" + "="*80)
    print("SECTION 5: CODEBASE EXISTENCE CHECK")
    print("="*80)
    
    hr_service_path = REPO_ROOT / "services" / "srv-hr"
    
    exists = hr_service_path.exists()
    print(f"\n📁 Checking: {hr_service_path.relative_to(REPO_ROOT)}")
    print(f"   Status: {'✅ EXISTS' if exists else '⚠️ NOT FOUND'}")
    
    if not exists:
        print(f"\n⚠️  HR Service Directory NOT FOUND!")
        print(f"   This indicates HR service is not yet implemented.")
        print(f"   Recommendation: Mark as [FUTURE] service")
    
    return exists


def generate_worklist(service, payroll_ops, dashboards, vars_analysis, service_exists):
    """Generate worklist"""
    print("\n" + "="*80)
    print("SECTION 6: WORKLIST GENERATION")
    print("="*80)
    
    tasks = []
    task_id = 1
    
    # Check if HR service exists
    if not service_exists or service['operations'] == 0:
        tasks.append({
            'id': f'T-{TARGET_CODE}-SERVICE-VALIDATE-{task_id:03d}',
            'type': 'VALIDATION',
            'risk': 'High',
            'description': 'HR service appears not implemented - verify codebase and mark as [FUTURE] if not active',
            'affected_count': 0,
            'safe_for_auto': False,
            'needs_manual': True,
            'note': '⚠️ CRITICAL: Validate HR service status'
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
                'description': f'Fill {vars_analysis["missing_default"]} missing default_value in HR vars',
                'affected_count': vars_analysis['missing_default'],
                'safe_for_auto': False,
                'needs_manual': True,
                'note': '⚠️ PAYROLL VARS - Manual review required'
            })
            task_id += 1
        
        if vars_analysis['missing_service'] > 0:
            tasks.append({
                'id': f'T-{TARGET_CODE}-VARS-ENRICH-{task_id:03d}',
                'type': 'ENRICH',
                'risk': 'Low',
                'description': f'Fill {vars_analysis["missing_service"]} missing service/domain in HR vars',
                'affected_count': vars_analysis['missing_service'],
                'safe_for_auto': True
            })
            task_id += 1
    
    print(f"\n📋 Total Tasks: {len(tasks)}")
    for task in tasks:
        risk_icon = '⚠️' if task['risk'] in ['Medium', 'High'] else '✅'
        print(f"   {risk_icon} {task['id']}: [{task['type']}] {task['risk']} - {task['description']}")
    
    if len(tasks) == 0:
        print(f"   ✅ No tasks needed - HR already perfect!")
    
    return tasks


def main():
    """Main analysis"""
    print_header()
    
    ops_df, oas_df, screens_df, trace_df, vars_df = load_data()
    
    service, hr_ops = analyze_hr_service(ops_df, oas_df, trace_df)
    payroll_ops = analyze_payroll_attendance_ops(hr_ops)
    dashboards = analyze_hr_dashboards(screens_df, ops_df)
    vars_analysis = analyze_hr_vars(vars_df)
    service_exists = check_codebase_existence()
    worklist = generate_worklist(service, payroll_ops, dashboards, vars_analysis, service_exists)
    
    # Exit criteria check
    print("\n" + "="*80)
    print("EXIT CRITERIA VALIDATION")
    print("="*80)
    
    if not service_exists or service['operations'] == 0:
        print(f"\n⚠️  HR Service NOT IMPLEMENTED")
        print(f"   Recommendation: Mark as [FUTURE] or [NOT_ACTIVE]")
        print(f"   Status: VALIDATION NEEDED")
    else:
        # Criterion 1: Payroll/Attendance ops documented
        total_payroll = sum(payroll_ops.values())
        payroll_ok = total_payroll > 0
        print(f"\n✅ Criterion 1: Payroll/Attendance Ops Documented")
        print(f"   Total ops: {total_payroll}")
        print(f"   Status: {'COMPLETE ✅' if payroll_ok else 'NEEDS WORK'}")
        
        # Criterion 2: Vars complete
        vars_complete = vars_analysis['missing_default'] == 0 and vars_analysis['missing_service'] == 0
        print(f"\n✅ Criterion 2: HR Vars Complete")
        print(f"   Missing defaults: {vars_analysis['missing_default']}")
        print(f"   Missing service: {vars_analysis['missing_service']}")
        print(f"   Status: {'COMPLETE ✅' if vars_complete else 'NEEDS WORK'}")
        
        # Criterion 3: All metrics near-perfect
        all_near_perfect = service['overall_score'] >= 95
        print(f"\n✅ Criterion 3: Near-Perfect Metrics")
        print(f"   Overall score: {service['overall_score']}/100")
        print(f"   Status: {'COMPLETE ✅' if all_near_perfect else 'NEEDS WORK'}")
    
    # Summary
    print("\n" + "="*80)
    print("HR STACK SUMMARY")
    print("="*80)
    
    if service_exists and service['operations'] > 0:
        print(f"\n🏆 HR Stack Score: {service['overall_score']}/100")
        print(f"\n📊 Components:")
        print(f"   Service: {service['operations']} ops")
        print(f"   Payroll/Attendance: {sum(payroll_ops.values())}")
        print(f"   Dashboards: {len(dashboards['hr_dashboards'])} dashboards")
        print(f"   Screens: {dashboards['total_hr_screens']}")
        print(f"   Vars: {vars_analysis['total_vars']}")
    else:
        print(f"\n⚠️  HR Service: NOT IMPLEMENTED or NOT FOUND")
        print(f"   Operations: {service['operations']}")
        print(f"   Status: Requires validation")
    
    print(f"\n📋 Tasks: {len(worklist)}")
    print(f"   Low Risk: {sum(1 for t in worklist if t['risk'] == 'Low')}")
    print(f"   Medium Risk: {sum(1 for t in worklist if t['risk'] == 'Medium')}")
    print(f"   High Risk: {sum(1 for t in worklist if t['risk'] == 'High')}")
    
    # Save
    results = {
        'batch': BATCH_NAME,
        'target_code': TARGET_CODE,
        'is_hr_payroll': True,
        'timestamp': datetime.now().isoformat(),
        'service': service,
        'payroll_attendance': payroll_ops,
        'dashboards': dashboards,
        'vars': vars_analysis,
        'service_exists': service_exists,
        'worklist': worklist,
        'exit_criteria': {
            'service_active': service_exists and service['operations'] > 0,
            'payroll_documented': sum(payroll_ops.values()) > 0 if service_exists else False,
            'vars_complete': vars_analysis['missing_default'] == 0 and vars_analysis['missing_service'] == 0,
            'metrics_near_perfect': service['overall_score'] >= 95 if service_exists else False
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

