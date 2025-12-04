#!/usr/bin/env python3
"""
Evaluate Remaining dash-* Directories
======================================
Goal: Classify remaining 13 dash-* directories

Categories:
1. OLD_APPS: Old Next.js applications (legacy)
2. DATA_ONLY: Only HUB_* data files (move)
3. SCREENS_ONLY: Only SCREENS_CATALOG.csv (move)
4. MIXED: Has various content (evaluate)
"""

from pathlib import Path
import json

REPO_ROOT = Path(__file__).resolve().parents[2]


def print_section(title):
    print("\n" + "="*80)
    print(title)
    print("="*80)


def evaluate_directory(dirpath):
    """Evaluate a single dash-* directory"""
    items = list(dirpath.iterdir())
    
    has_package_json = (dirpath / 'package.json').exists()
    has_src = (dirpath / 'src').exists()
    has_pages = (dirpath / 'pages').exists()
    has_next_config = (dirpath / 'next.config.js').exists()
    
    hub_files = [f for f in items if f.is_file() and f.name.startswith('HUB_')]
    screen_catalogs = [f for f in items if f.is_file() and f.name == 'SCREENS_CATALOG.csv']
    report_files = [f for f in items if f.is_file() and ('REPORT' in f.name or 'ANALYSIS' in f.name)]
    
    # Classify
    if has_package_json and (has_src or has_pages or has_next_config):
        classification = 'OLD_APP'
        reason = 'Has package.json + Next.js structure (old dashboard app)'
        action = 'ARCHIVE to legacy/old-dashboards/'
    elif len(hub_files) > 0 and len(screen_catalogs) <= 1:
        classification = 'DATA_ONLY'
        reason = f'Only HUB_* data files ({len(hub_files)})'
        action = 'MOVE to artifacts/derived/dashboards/'
    elif len(items) == 1 and len(screen_catalogs) == 1:
        classification = 'SCREENS_ONLY'
        reason = 'Only SCREENS_CATALOG.csv'
        action = 'MOVE to artifacts/derived/dashboards/'
    elif len(report_files) > 3:
        classification = 'REPORTS_ONLY'
        reason = f'Mostly report files ({len(report_files)})'
        action = 'MOVE to reports/dashboards/'
    else:
        classification = 'MIXED'
        reason = f'Mixed content ({len(items)} items)'
        action = 'MANUAL REVIEW'
    
    return {
        'name': dirpath.name,
        'item_count': len(items),
        'has_package_json': has_package_json,
        'has_src': has_src,
        'has_pages': has_pages,
        'has_next_config': has_next_config,
        'hub_files': len(hub_files),
        'screen_catalogs': len(screen_catalogs),
        'report_files': len(report_files),
        'classification': classification,
        'reason': reason,
        'action': action
    }


def main():
    """Main evaluation"""
    print("="*80)
    print("EVALUATE REMAINING DASH-* DIRECTORIES")
    print("="*80)
    
    dashboards_dir = REPO_ROOT / "dashboards"
    
    # Get all dash-* directories
    dash_dirs = [d for d in dashboards_dir.iterdir() if d.is_dir() and d.name.startswith('dash-')]
    
    print(f"\nFound {len(dash_dirs)} dash-* directories")
    
    results = []
    for dirpath in sorted(dash_dirs):
        result = evaluate_directory(dirpath)
        results.append(result)
    
    # Print results
    print_section("EVALUATION RESULTS")
    
    for result in results:
        print(f"\n{result['name']}:")
        print(f"   Items: {result['item_count']}")
        print(f"   Classification: {result['classification']}")
        print(f"   Reason: {result['reason']}")
        print(f"   Action: {result['action']}")
    
    # Summary by classification
    print_section("SUMMARY BY CLASSIFICATION")
    
    old_apps = [r for r in results if r['classification'] == 'OLD_APP']
    data_only = [r for r in results if r['classification'] == 'DATA_ONLY']
    screens_only = [r for r in results if r['classification'] == 'SCREENS_ONLY']
    reports_only = [r for r in results if r['classification'] == 'REPORTS_ONLY']
    mixed = [r for r in results if r['classification'] == 'MIXED']
    
    print(f"\nOLD_APP: {len(old_apps)}")
    for r in old_apps:
        print(f"   - {r['name']} → legacy/old-dashboards/")
    
    print(f"\nDATA_ONLY: {len(data_only)}")
    for r in data_only:
        print(f"   - {r['name']} → artifacts/derived/dashboards/")
    
    print(f"\nSCREENS_ONLY: {len(screens_only)}")
    for r in screens_only:
        print(f"   - {r['name']} → artifacts/derived/dashboards/")
    
    print(f"\nREPORTS_ONLY: {len(reports_only)}")
    for r in reports_only:
        print(f"   - {r['name']} → reports/dashboards/")
    
    print(f"\nMIXED: {len(mixed)}")
    for r in mixed:
        print(f"   - {r['name']} → MANUAL REVIEW")
    
    # Save
    output_file = REPO_ROOT / "reports/dash_dirs_evaluation.json"
    with open(output_file, 'w', encoding='utf-8') as f:
        json.dump(results, f, indent=2)
    
    print(f"\nOK: Saved to {output_file.name}")
    
    # Final recommendation
    print_section("RECOMMENDATION")
    
    can_move = len(old_apps) + len(data_only) + len(screens_only) + len(reports_only)
    
    print(f"\nCan Auto-Move: {can_move}/{len(results)} directories")
    print(f"Need Review: {len(mixed)} directories")
    
    print(f"\nNext Step:")
    print(f"   Run: cleanup_remaining_dash_dirs.py")
    print(f"   Will move: {can_move} directories")
    print(f"   Will skip: {len(mixed)} directories (manual review)")
    
    print("="*80)
    
    return results


if __name__ == "__main__":
    results = main()

