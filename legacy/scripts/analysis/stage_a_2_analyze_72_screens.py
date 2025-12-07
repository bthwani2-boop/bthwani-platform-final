#!/usr/bin/env python3
"""
Stage A.2 - Analyze 72 Screens Without SurfaceId
=================================================
Goal: Review, classify, and improve remaining screens

Tasks:
1. Manual review of 72 screens
2. Classify: ACTIVE / STATIC / LEGACY
3. Assign SurfaceId to ACTIVE screens
4. Mark STATIC/LEGACY appropriately
"""

import pandas as pd
import json
from pathlib import Path
from datetime import datetime

REPO_ROOT = Path(__file__).resolve().parents[2]


def print_section(title):
    print("\n" + "="*80)
    print(title)
    print("="*80)


def load_data():
    """Load screens and traces"""
    print_section("LOADING DATA")
    
    screens_file = REPO_ROOT / "registry/master-ops/Master_SCREENS_CATALOG.csv"
    trace_file = REPO_ROOT / "registry/master-ops/Master_TRACEABILITY.csv"
    
    screens_df = pd.read_csv(screens_file, encoding='utf-8-sig', low_memory=False)
    trace_df = pd.read_csv(trace_file, encoding='utf-8-sig', low_memory=False)
    
    print(f"   ✅ Loaded {len(screens_df)} screens")
    print(f"   ✅ Loaded {len(trace_df)} traces")
    
    return screens_df, trace_df


def analyze_missing_surface_id(screens_df, trace_df):
    """Analyze 72 screens without SurfaceId"""
    print_section("ANALYZING 72 SCREENS WITHOUT SURFACEID")
    
    # Find screens without SurfaceId
    missing_mask = screens_df['SurfaceId'].isna() | (screens_df['SurfaceId'] == '')
    missing_screens = screens_df[missing_mask].copy()
    
    print(f"\n📊 Missing SurfaceId: {len(missing_screens)} screens")
    
    # Analyze each screen
    analysis = []
    
    for idx, screen in missing_screens.iterrows():
        screen_id = screen.get('ScreenId', '')
        screen_title = screen.get('ScreenTitle', '')
        main_endpoint = screen.get('MainEndpoint', '')
        
        # Check if used in traces
        in_traces = len(trace_df[trace_df['ScreenId'] == screen_id]) > 0
        
        # Classify based on patterns
        classification = classify_screen(screen_id, screen_title, main_endpoint, in_traces)
        
        analysis.append({
            'ScreenId': screen_id,
            'ScreenTitle': screen_title,
            'MainEndpoint': main_endpoint,
            'InTraces': in_traces,
            'Classification': classification['type'],
            'RecommendedSurface': classification['surface'],
            'Confidence': classification['confidence'],
            'Reason': classification['reason']
        })
    
    analysis_df = pd.DataFrame(analysis)
    
    # Summary by classification
    print("\n📊 Classification Summary:")
    for cls_type in ['ACTIVE', 'STATIC', 'LEGACY', 'DESIGN_ONLY']:
        count = len(analysis_df[analysis_df['Classification'] == cls_type])
        if count > 0:
            print(f"   {cls_type}: {count} screens")
    
    # Summary by recommended surface
    print("\n📊 Recommended Surface Summary:")
    surface_counts = analysis_df[analysis_df['Classification'] == 'ACTIVE']['RecommendedSurface'].value_counts()
    for surface, count in surface_counts.items():
        print(f"   {surface}: {count} screens")
    
    return analysis_df


def classify_screen(screen_id, screen_title, main_endpoint, in_traces):
    """Classify a screen based on various signals"""
    screen_id_lower = screen_id.lower() if pd.notna(screen_id) else ''
    title_lower = screen_title.lower() if pd.notna(screen_title) else ''
    
    # STATIC screens (info pages)
    static_keywords = ['about', 'terms', 'privacy', 'policy', 'help', 'info', 'static']
    if any(kw in screen_id_lower or kw in title_lower for kw in static_keywords):
        return {
            'type': 'STATIC',
            'surface': None,
            'confidence': 'HIGH',
            'reason': 'Static info page'
        }
    
    # LEGACY screens (old/unused)
    legacy_keywords = ['old', 'legacy', 'deprecated', 'unused', 'temp']
    if any(kw in screen_id_lower or kw in title_lower for kw in legacy_keywords):
        return {
            'type': 'LEGACY',
            'surface': None,
            'confidence': 'HIGH',
            'reason': 'Legacy/deprecated screen'
        }
    
    # DESIGN_ONLY screens
    design_keywords = ['design', 'mockup', 'prototype', 'draft']
    if any(kw in screen_id_lower or kw in title_lower for kw in design_keywords):
        return {
            'type': 'DESIGN_ONLY',
            'surface': None,
            'confidence': 'HIGH',
            'reason': 'Design/prototype only'
        }
    
    # ACTIVE screens - determine surface
    # Not in traces and no endpoint = likely DESIGN_ONLY
    if not in_traces and (pd.isna(main_endpoint) or main_endpoint == ''):
        return {
            'type': 'DESIGN_ONLY',
            'surface': None,
            'confidence': 'MEDIUM',
            'reason': 'No traces, no endpoint'
        }
    
    # Determine surface based on screen_id patterns
    surface = determine_surface(screen_id, screen_title, main_endpoint)
    
    return {
        'type': 'ACTIVE',
        'surface': surface,
        'confidence': 'MEDIUM' if surface != 'UNKNOWN' else 'LOW',
        'reason': f'Active screen for {surface}'
    }


def determine_surface(screen_id, screen_title, main_endpoint):
    """Determine the most likely surface for a screen"""
    screen_id_lower = screen_id.lower() if pd.notna(screen_id) else ''
    title_lower = screen_title.lower() if pd.notna(screen_title) else ''
    endpoint_lower = main_endpoint.lower() if pd.notna(main_endpoint) else ''
    
    # Dashboard patterns
    dash_patterns = ['dash-', 'dashboard', 'admin', 'ops', 'support', 'bi', 'marketing', 'hr', 'payroll']
    if any(p in screen_id_lower or p in title_lower for p in dash_patterns):
        # Determine specific dashboard
        if 'ops' in screen_id_lower or 'ops' in title_lower:
            return 'DASH-OPS'
        elif 'support' in screen_id_lower or 'support' in title_lower:
            return 'DASH-SUPPORT'
        elif 'bi' in screen_id_lower or 'bi' in title_lower:
            return 'DASH-BI'
        elif 'marketing' in screen_id_lower or 'marketing' in title_lower:
            return 'DASH-MARKETING'
        elif 'hr' in screen_id_lower or 'hr' in title_lower:
            return 'DASH-HR'
        elif 'payroll' in screen_id_lower or 'payroll' in title_lower:
            return 'DASH-PAYROLL'
        elif 'admin' in screen_id_lower or 'admin' in title_lower:
            return 'DASH-ADMIN'
        else:
            return 'DASH-OPS'  # Default dashboard
    
    # Web patterns
    web_patterns = ['web', 'website', 'webapp', 'landing']
    if any(p in screen_id_lower or p in title_lower for p in web_patterns):
        if 'webapp' in screen_id_lower or 'app' in title_lower:
            return 'WEBAPP'
        else:
            return 'WEBSITE'
    
    # Partner patterns
    partner_patterns = ['partner', 'merchant', 'vendor', 'seller']
    if any(p in screen_id_lower or p in title_lower for p in partner_patterns):
        return 'APP-PARTNER'
    
    # Captain patterns
    captain_patterns = ['captain', 'driver', 'delivery']
    if any(p in screen_id_lower or p in title_lower for p in captain_patterns):
        return 'APP-CAPTAIN'
    
    # Field patterns
    field_patterns = ['field', 'agent']
    if any(p in screen_id_lower or p in title_lower for p in field_patterns):
        return 'APP-FIELD'
    
    # User app (default for mobile)
    user_patterns = ['user', 'customer', 'order', 'cart', 'checkout', 'profile', 'wallet']
    if any(p in screen_id_lower or p in title_lower for p in user_patterns):
        return 'APP-USER'
    
    return 'UNKNOWN'


def generate_worklist(analysis_df):
    """Generate specific worklist for improvements"""
    print_section("GENERATING WORKLIST")
    
    worklist = []
    
    # Task 1: Assign SurfaceId to ACTIVE screens
    active_screens = analysis_df[
        (analysis_df['Classification'] == 'ACTIVE') & 
        (analysis_df['RecommendedSurface'] != 'UNKNOWN')
    ]
    
    if len(active_screens) > 0:
        worklist.append({
            'task_id': 'A.2.1',
            'type': 'ENRICH',
            'description': f'Assign SurfaceId to {len(active_screens)} ACTIVE screens',
            'target_file': 'Master_SCREENS_CATALOG.csv',
            'affected_count': len(active_screens),
            'risk': 'LOW',
            'duration': '15 min'
        })
    
    # Task 2: Mark STATIC screens
    static_screens = analysis_df[analysis_df['Classification'] == 'STATIC']
    if len(static_screens) > 0:
        worklist.append({
            'task_id': 'A.2.2',
            'type': 'ENRICH',
            'description': f'Mark {len(static_screens)} screens as STATIC',
            'target_file': 'Master_SCREENS_CATALOG.csv',
            'affected_count': len(static_screens),
            'risk': 'LOW',
            'duration': '5 min'
        })
    
    # Task 3: Mark LEGACY screens
    legacy_screens = analysis_df[analysis_df['Classification'] == 'LEGACY']
    if len(legacy_screens) > 0:
        worklist.append({
            'task_id': 'A.2.3',
            'type': 'ENRICH',
            'description': f'Mark {len(legacy_screens)} screens as LEGACY',
            'target_file': 'Master_SCREENS_CATALOG.csv',
            'affected_count': len(legacy_screens),
            'risk': 'LOW',
            'duration': '5 min'
        })
    
    # Task 4: Mark DESIGN_ONLY screens
    design_screens = analysis_df[analysis_df['Classification'] == 'DESIGN_ONLY']
    if len(design_screens) > 0:
        worklist.append({
            'task_id': 'A.2.4',
            'type': 'ENRICH',
            'description': f'Mark {len(design_screens)} screens as DESIGN_ONLY',
            'target_file': 'Master_SCREENS_CATALOG.csv',
            'affected_count': len(design_screens),
            'risk': 'LOW',
            'duration': '5 min'
        })
    
    # Task 5: Manual review for UNKNOWN
    unknown_screens = analysis_df[
        (analysis_df['Classification'] == 'ACTIVE') & 
        (analysis_df['RecommendedSurface'] == 'UNKNOWN')
    ]
    if len(unknown_screens) > 0:
        worklist.append({
            'task_id': 'A.2.5',
            'type': 'MANUAL',
            'description': f'Manual review {len(unknown_screens)} screens with UNKNOWN surface',
            'target_file': 'Master_SCREENS_CATALOG.csv',
            'affected_count': len(unknown_screens),
            'risk': 'MEDIUM',
            'duration': '20 min'
        })
    
    worklist_df = pd.DataFrame(worklist)
    
    print(f"\n📋 Generated {len(worklist)} tasks")
    for task in worklist:
        print(f"\n   {task['task_id']}: {task['description']}")
        print(f"      Type: {task['type']}, Risk: {task['risk']}, Duration: {task['duration']}")
    
    return worklist_df, analysis_df


def main():
    """Main execution"""
    print("="*80)
    print("STAGE A.2 - ANALYZE 72 SCREENS WITHOUT SURFACEID")
    print("="*80)
    print("🎯 Goal: Review, classify, and improve remaining screens")
    print(f"Timestamp: {datetime.now().isoformat()}")
    print("="*80)
    
    # Load data
    screens_df, trace_df = load_data()
    
    # Analyze missing screens
    analysis_df = analyze_missing_surface_id(screens_df, trace_df)
    
    # Generate worklist
    worklist_df, analysis_df = generate_worklist(analysis_df)
    
    # Save analysis
    output_dir = REPO_ROOT / "reports"
    output_dir.mkdir(exist_ok=True)
    
    analysis_file = output_dir / "stage_a_2_screens_analysis.csv"
    analysis_df.to_csv(analysis_file, index=False, encoding='utf-8-sig')
    print(f"\n✅ Saved analysis: {analysis_file.relative_to(REPO_ROOT)}")
    
    worklist_file = output_dir / "stage_a_2_screens_worklist.csv"
    worklist_df.to_csv(worklist_file, index=False, encoding='utf-8-sig')
    print(f"✅ Saved worklist: {worklist_file.relative_to(REPO_ROOT)}")
    
    # Summary
    print_section("STAGE A.2 ANALYSIS SUMMARY")
    
    total_missing = len(analysis_df)
    active = len(analysis_df[analysis_df['Classification'] == 'ACTIVE'])
    static = len(analysis_df[analysis_df['Classification'] == 'STATIC'])
    legacy = len(analysis_df[analysis_df['Classification'] == 'LEGACY'])
    design = len(analysis_df[analysis_df['Classification'] == 'DESIGN_ONLY'])
    
    can_fix = len(analysis_df[
        (analysis_df['Classification'] == 'ACTIVE') & 
        (analysis_df['RecommendedSurface'] != 'UNKNOWN')
    ])
    
    need_manual = len(analysis_df[
        (analysis_df['Classification'] == 'ACTIVE') & 
        (analysis_df['RecommendedSurface'] == 'UNKNOWN')
    ])
    
    print(f"\n📊 Classification:")
    print(f"   Total Missing SurfaceId: {total_missing}")
    print(f"   ACTIVE: {active}")
    print(f"   STATIC: {static}")
    print(f"   LEGACY: {legacy}")
    print(f"   DESIGN_ONLY: {design}")
    
    print(f"\n📊 Actionable:")
    print(f"   Can Auto-Fix: {can_fix} screens")
    print(f"   Need Manual Review: {need_manual} screens")
    print(f"   Can Mark: {static + legacy + design} screens")
    
    print(f"\n📊 Expected Improvement:")
    print(f"   Current: 95.6% (1,563/1,635)")
    print(f"   After Auto-Fix: {((1563 + can_fix) / 1635 * 100):.1f}%")
    print(f"   After All: {((1563 + active) / 1635 * 100):.1f}%")
    
    print(f"\n✅ Ready for execution")
    print(f"   Next: Run stage_a_2_execute_improvements.py")
    
    print("="*80)
    
    return analysis_df, worklist_df


if __name__ == "__main__":
    analysis_df, worklist_df = main()

