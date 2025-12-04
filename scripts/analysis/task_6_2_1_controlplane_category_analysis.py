#!/usr/bin/env python3
"""
Task 6.2.1 - CONTROLPLANE Category Analysis
============================================
Deep analysis of 1,018 CONTROLPLANE operations

Analysis from 4 angles:
1. Code usage (where is it used?)
2. OAS documentation (is it documented?)
3. Trace coverage (is it traced?)
4. Surface distribution (which surfaces use it?)

Classification into categories:
- AUTH: Authentication, login, logout, sessions
- SESSIONS: Session management, refresh tokens
- SETTINGS: User/platform settings, preferences
- MONITORING: Health checks, metrics, observability
- DASH_OPS: Dashboard operations, widgets
- INTERNAL_JOBS: Scheduled jobs, async tasks
- WEBHOOKS: Webhook callbacks
- GOVERNANCE: SSOT, guards, policies
- OTHER: Uncategorized

Output:
- Complete classification report
- Evidence for each category
- OAS recommendations
- Trace recommendations
"""

import pandas as pd
import json
from pathlib import Path
from datetime import datetime

REPO_ROOT = Path(__file__).resolve().parents[2]
OUTPUT_JSON = REPO_ROOT / "reports/task_6_2_1_controlplane_analysis.json"

# SSoT files
MASTER_OPS = REPO_ROOT / "registry/master-ops/Master_OPERATIONS_UNIVERSE_normalized.csv"
MASTER_OAS = REPO_ROOT / "registry/master-ops/Master_OAS_OPERATIONS.csv"
MASTER_TRACE = REPO_ROOT / "registry/master-ops/Master_TRACEABILITY.csv"


def print_section(title):
    print("\n" + "="*80)
    print(title)
    print("="*80)


def categorize_operation(row):
    """Categorize a CONTROLPLANE operation based on multiple signals"""
    op_uid = str(row.get('op_uid', '')).lower()
    path = str(row.get('path_or_route', '')).lower()
    surface = str(row.get('surface_id', '')).lower()
    
    # AUTH category
    if any(keyword in op_uid or keyword in path for keyword in [
        'auth', 'login', 'logout', 'register', 'signup', 'signin'
    ]):
        return 'AUTH'
    
    # SESSIONS category
    if any(keyword in op_uid or keyword in path for keyword in [
        'session', 'refresh', 'token', 'verify'
    ]):
        return 'SESSIONS'
    
    # SETTINGS category
    if any(keyword in op_uid or keyword in path for keyword in [
        'setting', 'preference', 'config', 'profile', 'notification'
    ]):
        return 'SETTINGS'
    
    # MONITORING category
    if any(keyword in op_uid or keyword in path for keyword in [
        'health', 'monitor', 'metric', 'status', 'ping', 'heartbeat'
    ]):
        return 'MONITORING'
    
    # DASHBOARD category
    if any(keyword in op_uid or keyword in path or keyword in surface for keyword in [
        'dash-', 'dashboard', 'widget', 'kpi'
    ]):
        return 'DASH_OPS'
    
    # JOBS category
    if any(keyword in op_uid or keyword in path for keyword in [
        'job', 'cron', 'schedule', 'batch', 'queue'
    ]):
        return 'INTERNAL_JOBS'
    
    # WEBHOOKS category
    if any(keyword in op_uid or keyword in path for keyword in [
        'webhook', 'callback'
    ]):
        return 'WEBHOOKS'
    
    # GOVERNANCE category
    if any(keyword in op_uid or keyword in path for keyword in [
        'ssot', 'guard', 'policy', 'governance', 'rbac', 'permission'
    ]):
        return 'GOVERNANCE'
    
    # USER/PROFILE category
    if any(keyword in op_uid or keyword in path for keyword in [
        'user', 'profile', 'account', 'me', 'my'
    ]):
        return 'USER_PROFILE'
    
    # ADMIN category
    if any(keyword in op_uid or keyword in path for keyword in [
        'admin', 'operator'
    ]):
        return 'ADMIN'
    
    return 'OTHER'


def analyze_controlplane_operations():
    """Deep analysis of CONTROLPLANE operations"""
    print_section("TASK 6.2.1: CONTROLPLANE CATEGORY ANALYSIS")
    
    # Load data
    ops_df = pd.read_csv(MASTER_OPS, encoding='utf-8-sig', low_memory=False)
    oas_df = pd.read_csv(MASTER_OAS, encoding='utf-8-sig', low_memory=False)
    trace_df = pd.read_csv(MASTER_TRACE, encoding='utf-8-sig', low_memory=False)
    
    # Filter CONTROLPLANE
    cp_ops = ops_df[ops_df['service_code'] == 'CONTROLPLANE'].copy()
    
    print(f"\n📊 CONTROLPLANE Operations: {len(cp_ops)}")
    
    # Apply categorization
    print(f"\n🔍 Categorizing operations...")
    cp_ops['category_analysis'] = cp_ops.apply(categorize_operation, axis=1)
    
    # Count by category
    print_section("CATEGORIZATION RESULTS")
    
    category_counts = cp_ops['category_analysis'].value_counts()
    print(f"\n📊 Operations by Category:")
    for category, count in category_counts.items():
        print(f"   {category}: {count}")
    
    # Analyze each category
    categories_analysis = {}
    
    for category in category_counts.index:
        cat_ops = cp_ops[cp_ops['category_analysis'] == category]
        
        # OAS coverage
        has_oas = cat_ops[cat_ops['oas_key'].notna() & (cat_ops['oas_key'] != '')]
        oas_coverage = (len(has_oas) / len(cat_ops) * 100) if len(cat_ops) > 0 else 0
        
        # Trace coverage
        trace_col = 'OperationId' if 'OperationId' in trace_df.columns else 'operation_id'
        traced_ops = set(trace_df[trace_col].dropna().unique())
        cat_traced = cat_ops[cat_ops['op_uid'].isin(traced_ops)]
        trace_coverage = (len(cat_traced) / len(cat_ops) * 100) if len(cat_ops) > 0 else 0
        
        # HTTP vs non-HTTP
        path_col = 'path_or_route' if 'path_or_route' in cat_ops.columns else 'path'
        is_http = (
            (cat_ops['http_method'].notna()) & 
            (cat_ops['http_method'] != '') &
            (cat_ops[path_col].notna()) &
            (cat_ops[path_col] != '') &
            (cat_ops.get('requires_oas', True) == True)
        )
        http_count = is_http.sum()
        
        # Surface distribution
        surface_dist = cat_ops['surface_id'].value_counts().head(5).to_dict()
        
        categories_analysis[category] = {
            'total': len(cat_ops),
            'oas_coverage': round(oas_coverage, 2),
            'trace_coverage': round(trace_coverage, 2),
            'http_operations': int(http_count),
            'non_http_operations': len(cat_ops) - int(http_count),
            'top_surfaces': surface_dist,
            'sample_ops': cat_ops['op_uid'].head(5).tolist()
        }
    
    # Print detailed analysis
    print_section("DETAILED CATEGORY ANALYSIS")
    
    for category, analysis in categories_analysis.items():
        print(f"\n📋 {category}:")
        print(f"   Total: {analysis['total']}")
        print(f"   OAS Coverage: {analysis['oas_coverage']}%")
        print(f"   Trace Coverage: {analysis['trace_coverage']}%")
        print(f"   HTTP: {analysis['http_operations']}")
        print(f"   Non-HTTP: {analysis['non_http_operations']}")
        print(f"   Top Surfaces: {list(analysis['top_surfaces'].keys())[:3]}")
        print(f"   Sample: {analysis['sample_ops'][0] if analysis['sample_ops'] else 'N/A'}")
    
    # OAS Recommendations
    print_section("OAS RECOMMENDATIONS")
    
    # Find HTTP operations without OAS
    http_no_oas = cp_ops[
        (cp_ops.get('requires_oas', True) == True) &
        (cp_ops['oas_key'].isna() | (cp_ops['oas_key'] == ''))
    ]
    
    print(f"\n📋 HTTP Operations without OAS: {len(http_no_oas)}")
    
    if len(http_no_oas) > 0:
        print(f"\n   By Category:")
        http_no_oas_by_cat = http_no_oas['category_analysis'].value_counts()
        for cat, count in http_no_oas_by_cat.items():
            print(f"      {cat}: {count}")
        
        print(f"\n   🎯 Recommendation:")
        print(f"      [ADD_TO_OAS]: Review and add if user-facing")
        print(f"      [NON_HTTP_INTERNAL]: Mark if truly internal")
    
    # Results
    results = {
        'timestamp': datetime.now().isoformat(),
        'total_controlplane': len(cp_ops),
        'categories': categories_analysis,
        'category_counts': category_counts.to_dict(),
        'http_without_oas': len(http_no_oas),
        'recommendations': {
            'add_to_oas_candidates': int(len(http_no_oas)),
            'categories_needing_oas': http_no_oas_by_cat.to_dict() if len(http_no_oas) > 0 else {}
        }
    }
    
    # Save
    with open(OUTPUT_JSON, 'w', encoding='utf-8') as f:
        json.dump(results, f, indent=2, ensure_ascii=False, default=str)
    
    print(f"\n✅ Saved: {OUTPUT_JSON.relative_to(REPO_ROOT)}")
    
    return results


def main():
    """Main analysis"""
    print("="*80)
    print("TASK 6.2.1 - CONTROLPLANE CATEGORY ANALYSIS")
    print("="*80)
    print("🎯 Goal: Classify 1,018 CONTROLPLANE operations")
    print(f"Timestamp: {datetime.now().isoformat()}")
    print("="*80)
    
    results = analyze_controlplane_operations()
    
    # Summary
    print_section("TASK 6.2.1 SUMMARY")
    
    print(f"\n📊 Analysis Complete:")
    print(f"   CONTROLPLANE Operations: {results['total_controlplane']}")
    print(f"   Categories Identified: {len(results['categories'])}")
    print(f"   HTTP without OAS: {results['http_without_oas']}")
    
    print(f"\n✅ Next Steps:")
    print(f"   1. Review categorization")
    print(f"   2. Proceed to Task 6.2.2 (OAS Decision)")
    print(f"   3. Execute approved OAS additions")
    
    print("="*80)


if __name__ == "__main__":
    main()

