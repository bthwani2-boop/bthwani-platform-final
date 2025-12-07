#!/usr/bin/env python3
"""
Auth Stack Complete Analysis - Phase C Batch 3.1
================================================
🔐 AUTH/IDENTITY/PROFILE/SETTINGS - Core user identity layer

Complete closure analysis for Auth ecosystem:
- Auth: Login, Register, Logout, Sessions, Tokens
- Profile: User profile, Settings, Preferences
- Surfaces: All apps (USER, PARTNER, CAPTAIN, FIELD) + Web + Dashboards
- Critical: All auth operations must be documented
"""

import pandas as pd
import json
from pathlib import Path
from datetime import datetime

# Configuration
REPO_ROOT = Path(__file__).resolve().parents[2]
BATCH_NAME = "Phase C - Batch 3.1 - Auth/Identity Complete"

# SSoT files
MASTER_OPS = REPO_ROOT / "registry/master-ops/Master_OPERATIONS_UNIVERSE_normalized.csv"
MASTER_OAS = REPO_ROOT / "registry/master-ops/Master_OAS_OPERATIONS.csv"
MASTER_SCREENS = REPO_ROOT / "registry/master-ops/Master_SCREENS_CATALOG.csv"
MASTER_TRACE = REPO_ROOT / "registry/master-ops/Master_TRACEABILITY.csv"
MASTER_VARS = REPO_ROOT / "registry/master-ops/Master_RUNTIME_VARS_CATALOG.csv"

# Output
OUTPUT_JSON = REPO_ROOT / "reports/auth_stack_complete_analysis.json"


def print_header():
    """Print header"""
    print("="*80)
    print("AUTH STACK COMPLETE ANALYSIS - PHASE C BATCH 3.1")
    print("="*80)
    print(f"🔐 AUTH/IDENTITY/PROFILE/SETTINGS - Core user identity layer")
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


def analyze_auth_operations(ops_df, oas_df, trace_df):
    """Analyze all auth-related operations across all services"""
    print("\n" + "="*80)
    print("SECTION 1: AUTH OPERATIONS ANALYSIS (CROSS-SERVICE)")
    print("="*80)
    print("🔐 Analyzing Login, Register, Logout, Sessions, Tokens, Profile, Settings")
    
    # Auth keywords (comprehensive)
    auth_keywords = [
        'auth', 'login', 'logout', 'signin', 'signout', 'signup',
        'register', 'registration', 'session', 'token', 'refresh',
        'password', 'reset', 'forgot', 'verify', 'otp', 'sms',
        'profile', 'settings', 'preferences', 'notification',
        'account', 'user/me', '/me', 'whoami'
    ]
    
    pattern = '|'.join(auth_keywords)
    
    # Find auth operations
    auth_ops = ops_df[
        ops_df['path_or_route'].astype(str).str.contains(pattern, na=False, case=False, regex=True) |
        ops_df['op_uid'].astype(str).str.contains(pattern, na=False, case=False, regex=True)
    ].copy()
    
    print(f"\n📊 Total Auth Operations: {len(auth_ops)}")
    
    # By service
    by_service = auth_ops['service_code'].value_counts()
    print(f"\n📊 By Service (top 10):")
    for service, count in list(by_service.items())[:10]:
        print(f"   {service}: {count} auth ops")
    
    # By surface
    by_surface = auth_ops['surface_id'].value_counts()
    print(f"\n📊 By Surface (top 10):")
    for surface, count in list(by_surface.items())[:10]:
        print(f"   {surface}: {count} auth ops")
    
    # Categorize auth operations
    auth_categories = {
        'Authentication': ['login', 'logout', 'signin', 'signout', 'auth'],
        'Registration': ['register', 'signup', 'registration'],
        'Password': ['password', 'reset', 'forgot', 'change'],
        'Session': ['session', 'refresh', 'token'],
        'Verification': ['verify', 'otp', 'sms', 'confirm'],
        'Profile': ['profile', '/me', 'whoami', 'account'],
        'Settings': ['settings', 'preferences', 'notification']
    }
    
    category_counts = {}
    for category, keywords in auth_categories.items():
        cat_pattern = '|'.join(keywords)
        cat_ops = auth_ops[
            auth_ops['path_or_route'].astype(str).str.contains(cat_pattern, na=False, case=False, regex=True) |
            auth_ops['op_uid'].astype(str).str.contains(cat_pattern, na=False, case=False, regex=True)
        ]
        category_counts[category] = len(cat_ops)
        print(f"\n   {category}: {len(cat_ops)} operations")
    
    # Check OAS coverage
    ops_col = 'OperationId' if 'OperationId' in oas_df.columns else 'operation_id'
    path_col = 'path' if 'path' in oas_df.columns else 'Path'
    
    auth_oas = oas_df[
        (oas_df[path_col].astype(str).str.contains(pattern, na=False, case=False, regex=True) if path_col in oas_df.columns else False) |
        (oas_df[ops_col].astype(str).str.contains(pattern, na=False, case=False, regex=True) if ops_col in oas_df.columns else False)
    ]
    
    # Check trace coverage
    trace_col = 'OperationId' if 'OperationId' in trace_df.columns else 'op_uid'
    all_auth_ops = set(auth_ops['op_uid'].astype(str))
    all_traced = set(trace_df[trace_col].astype(str))
    auth_traced = all_auth_ops & all_traced
    
    print(f"\n📊 Auth Coverage:")
    print(f"   Universe: {len(auth_ops)}")
    print(f"   OAS: {len(auth_oas)} ({len(auth_oas)/len(auth_ops)*100:.1f}%)")
    print(f"   Traced: {len(auth_traced)} ({len(auth_traced)/len(auth_ops)*100:.1f}%)")
    
    return {
        'total_auth_ops': len(auth_ops),
        'by_service': by_service.to_dict(),
        'by_surface': by_surface.to_dict(),
        'categories': category_counts,
        'oas_coverage': len(auth_oas),
        'oas_parity': round(len(auth_oas)/len(auth_ops)*100, 1) if len(auth_ops) > 0 else 0,
        'traced': len(auth_traced),
        'trace_coverage': round(len(auth_traced)/len(auth_ops)*100, 1) if len(auth_ops) > 0 else 0
    }, auth_ops


def analyze_auth_screens(screens_df):
    """Analyze auth-related screens across all surfaces"""
    print("\n" + "="*80)
    print("SECTION 2: AUTH SCREENS ANALYSIS (ALL SURFACES)")
    print("="*80)
    
    # Auth screen keywords
    auth_screen_keywords = [
        'login', 'signin', 'register', 'signup', 'auth',
        'profile', 'settings', 'account', 'preferences',
        'password', 'forgot', 'reset', 'verify', 'otp'
    ]
    
    pattern = '|'.join(auth_screen_keywords)
    
    # Find auth screens
    title_col = 'ScreenTitle' if 'ScreenTitle' in screens_df.columns else 'screen_title'
    id_col = 'ScreenId' if 'ScreenId' in screens_df.columns else 'screen_id'
    surface_col = 'SurfaceId' if 'SurfaceId' in screens_df.columns else 'surface_id'
    
    auth_screens = screens_df[
        (screens_df[title_col].astype(str).str.contains(pattern, na=False, case=False, regex=True) if title_col in screens_df.columns else False) |
        (screens_df[id_col].astype(str).str.contains(pattern, na=False, case=False, regex=True) if id_col in screens_df.columns else False)
    ].copy()
    
    print(f"\n📊 Total Auth Screens: {len(auth_screens)}")
    
    # By surface
    if surface_col in auth_screens.columns:
        by_surface = auth_screens[surface_col].value_counts()
        print(f"\n📊 By Surface:")
        for surface, count in by_surface.items():
            print(f"   {surface}: {count} auth screens")
    
    # Key surfaces to check
    key_surfaces = ['APP-USER', 'APP-PARTNER', 'APP-CAPTAIN', 'APP-FIELD', 'WEBAPP', 'WEBSITE']
    
    print(f"\n📊 Auth Screens in Key Surfaces:")
    for surface in key_surfaces:
        surface_screens = auth_screens[auth_screens[surface_col] == surface] if surface_col in auth_screens.columns else pd.DataFrame()
        status = '✅' if len(surface_screens) > 0 else '⚠️'
        print(f"   {status} {surface}: {len(surface_screens)} screens")
    
    return {
        'total_auth_screens': len(auth_screens),
        'by_surface': by_surface.to_dict() if surface_col in auth_screens.columns else {},
        'key_surfaces_coverage': {s: len(auth_screens[auth_screens[surface_col] == s]) if surface_col in auth_screens.columns else 0 for s in key_surfaces}
    }


def analyze_auth_vars(vars_df):
    """Analyze auth-related variables"""
    print("\n" + "="*80)
    print("SECTION 3: AUTH VARS ANALYSIS")
    print("="*80)
    print("🔐 Auth configuration variables")
    
    # Auth var keywords
    auth_var_keywords = [
        'AUTH', 'LOGIN', 'SESSION', 'TOKEN', 'PASSWORD',
        'JWT', 'REFRESH', 'OTP', 'VERIFY', 'REGISTRATION'
    ]
    
    pattern = '|'.join(auth_var_keywords)
    
    key_col = 'key' if 'key' in vars_df.columns else 'var_key'
    auth_vars = vars_df[
        vars_df[key_col].astype(str).str.contains(pattern, na=False, case=False, regex=True)
    ].copy()
    
    print(f"\n📊 Auth Vars: {len(auth_vars)}")
    
    if len(auth_vars) > 0:
        missing_default = len(auth_vars[auth_vars['default_value'].isna() | (auth_vars['default_value'] == '')])
        missing_service = len(auth_vars[auth_vars['service'].isna() | (auth_vars['service'] == '')]) if 'service' in auth_vars.columns else 0
        
        print(f"   Missing default_value: {missing_default}")
        print(f"   Missing service: {missing_service}")
        
        # Show critical vars
        print(f"\n📋 Critical Auth vars (first 20):")
        for idx, var in auth_vars.head(20).iterrows():
            var_key = var[key_col]
            has_default = pd.notna(var['default_value']) and var['default_value'] != ''
            print(f"   {var_key}: {'✅' if has_default else '⚠️ missing'}")
    else:
        missing_default = 0
        missing_service = 0
    
    return {
        'total_vars': len(auth_vars),
        'missing_default': missing_default,
        'missing_service': missing_service
    }


def check_auth_completeness(auth_ops_info, auth_screens_info):
    """Check completeness of auth documentation"""
    print("\n" + "="*80)
    print("SECTION 4: AUTH COMPLETENESS CHECK")
    print("="*80)
    
    # Check key auth operations exist
    critical_auth_ops = {
        'Login': ['login', 'signin'],
        'Register': ['register', 'signup'],
        'Logout': ['logout', 'signout'],
        'Profile': ['profile', '/me'],
        'Settings': ['settings', 'preferences'],
        'Password Reset': ['password', 'reset', 'forgot'],
        'Token Refresh': ['refresh', 'token']
    }
    
    print(f"\n🔍 Critical Auth Operations Check:")
    for operation, keywords in critical_auth_ops.items():
        count = auth_ops_info['categories'].get(operation.split()[0], 0)
        status = '✅' if count > 0 else '⚠️'
        print(f"   {status} {operation}: {count} operations")
    
    # Check key surfaces have auth screens
    print(f"\n🔍 Key Surfaces Auth Screens Check:")
    for surface, count in auth_screens_info['key_surfaces_coverage'].items():
        status = '✅' if count > 0 else '⚠️'
        print(f"   {status} {surface}: {count} screens")
    
    return {
        'critical_ops_present': all(auth_ops_info['categories'].get(op.split()[0], 0) > 0 for op in critical_auth_ops.keys()),
        'all_surfaces_covered': all(count > 0 for count in auth_screens_info['key_surfaces_coverage'].values())
    }


def generate_worklist(auth_ops_info, auth_screens_info, auth_vars_info, completeness):
    """Generate worklist"""
    print("\n" + "="*80)
    print("SECTION 5: WORKLIST GENERATION")
    print("="*80)
    
    tasks = []
    task_id = 1
    
    # OAS gaps
    missing_oas = auth_ops_info['total_auth_ops'] - auth_ops_info['oas_coverage']
    if missing_oas > 0:
        tasks.append({
            'id': f'T-AUTH-OAS-ADD-{task_id:03d}',
            'type': 'ADD',
            'risk': 'Medium',
            'description': f'Add {missing_oas} auth operations to OpenAPI',
            'affected_count': missing_oas,
            'safe_for_auto': True,
            'note': '🔐 Auth operations must be documented'
        })
        task_id += 1
    
    # Trace gaps
    missing_traces = auth_ops_info['total_auth_ops'] - auth_ops_info['traced']
    if missing_traces > 0:
        tasks.append({
            'id': f'T-AUTH-TRACE-ADD-{task_id:03d}',
            'type': 'ADD',
            'risk': 'Low',
            'description': f'Create {missing_traces} traces for auth operations',
            'affected_count': missing_traces,
            'safe_for_auto': True
        })
        task_id += 1
    
    # Vars gaps
    if auth_vars_info['missing_default'] > 0:
        tasks.append({
            'id': f'T-AUTH-VARS-ENRICH-{task_id:03d}',
            'type': 'ENRICH',
            'risk': 'High',
            'description': f'Fill {auth_vars_info["missing_default"]} missing auth var defaults',
            'affected_count': auth_vars_info['missing_default'],
            'safe_for_auto': False,
            'needs_manual': True,
            'note': '🔐 AUTH VARS - Security critical!'
        })
        task_id += 1
    
    print(f"\n📋 Total Tasks: {len(tasks)}")
    for task in tasks:
        risk_icon = '⚠️' if task['risk'] in ['Medium', 'High'] else '✅'
        print(f"   {risk_icon} {task['id']}: [{task['type']}] {task['risk']} - {task['description']}")
    
    if len(tasks) == 0:
        print(f"   ✅ No tasks needed - Auth already complete!")
    
    return tasks


def main():
    """Main analysis"""
    print_header()
    
    ops_df, oas_df, screens_df, trace_df, vars_df = load_data()
    
    auth_ops_info, auth_ops = analyze_auth_operations(ops_df, oas_df, trace_df)
    auth_screens_info = analyze_auth_screens(screens_df)
    auth_vars_info = analyze_auth_vars(vars_df)
    completeness = check_auth_completeness(auth_ops_info, auth_screens_info)
    worklist = generate_worklist(auth_ops_info, auth_screens_info, auth_vars_info, completeness)
    
    # Exit criteria check
    print("\n" + "="*80)
    print("EXIT CRITERIA VALIDATION")
    print("="*80)
    
    # Criterion 1: All auth operations documented
    all_documented = auth_ops_info['oas_parity'] >= 95 and auth_ops_info['trace_coverage'] >= 95
    print(f"\n✅ Criterion 1: All Auth Ops Documented")
    print(f"   OAS: {auth_ops_info['oas_parity']}%")
    print(f"   Trace: {auth_ops_info['trace_coverage']}%")
    print(f"   Status: {'PASS ✅' if all_documented else 'NEEDS WORK'}")
    
    # Criterion 2: All key surfaces have auth screens
    surfaces_ok = completeness['all_surfaces_covered']
    print(f"\n✅ Criterion 2: All Key Surfaces Have Auth Screens")
    print(f"   Status: {'PASS ✅' if surfaces_ok else 'NEEDS WORK'}")
    
    # Criterion 3: Auth vars complete
    vars_ok = auth_vars_info['missing_default'] == 0
    print(f"\n✅ Criterion 3: Auth Vars Complete")
    print(f"   Missing: {auth_vars_info['missing_default']}")
    print(f"   Status: {'PASS ✅' if vars_ok else 'NEEDS WORK'}")
    
    # Summary
    print("\n" + "="*80)
    print("AUTH STACK SUMMARY")
    print("="*80)
    print(f"\n🔐 Auth Operations: {auth_ops_info['total_auth_ops']}")
    print(f"   By Category:")
    for cat, count in auth_ops_info['categories'].items():
        print(f"      {cat}: {count}")
    
    print(f"\n📱 Auth Screens: {auth_screens_info['total_auth_screens']}")
    print(f"\n🔧 Auth Vars: {auth_vars_info['total_vars']}")
    
    print(f"\n📋 Tasks: {len(worklist)}")
    
    # Save
    results = {
        'batch': BATCH_NAME,
        'is_auth_identity': True,
        'timestamp': datetime.now().isoformat(),
        'auth_operations': auth_ops_info,
        'auth_screens': auth_screens_info,
        'auth_vars': auth_vars_info,
        'completeness': completeness,
        'worklist': worklist,
        'exit_criteria': {
            'all_auth_documented': all_documented,
            'surfaces_covered': surfaces_ok,
            'vars_complete': vars_ok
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

