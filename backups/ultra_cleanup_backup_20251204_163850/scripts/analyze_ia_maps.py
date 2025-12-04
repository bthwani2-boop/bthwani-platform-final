#!/usr/bin/env python3
"""
Analyze and compare IA_MAP.json files
"""

import json
import os
from datetime import datetime

def analyze_ia_map(file_path):
    """Analyze a single IA_MAP.json file"""
    try:
        with open(file_path, 'r', encoding='utf-8') as f:
            data = json.load(f)

        version = data.get('version', 'unknown')
        updated_at = data.get('updated_at', 'unknown')

        hubs_count = len(data.get('structure', {}).get('hubs', []))
        tabs_count = 0
        screens_count = 0
        sub_tabs_count = 0
        surfaces = set()

        hubs = data.get('structure', {}).get('hubs', [])
        for hub in hubs:
            tabs = hub.get('tabs', [])
            tabs_count += len(tabs)

            for tab in tabs:
                screens = tab.get('screens', [])
                screens_count += len(screens)

                sub_tabs = tab.get('sub_tabs', [])
                sub_tabs_count += len(sub_tabs)

                for sub_tab in sub_tabs:
                    sub_screens = sub_tab.get('screens', [])
                    screens_count += len(sub_screens)

                if 'service' in tab:
                    surfaces.add(tab['service'])

        file_size = os.path.getsize(file_path)

        return {
            'file': os.path.basename(file_path),
            'path': os.path.relpath(file_path, 'C:\\Users\\b\\Documents\\GitHub\\bthwani-platform'),
            'version': version,
            'updated_at': updated_at,
            'hubs': hubs_count,
            'tabs': tabs_count,
            'sub_tabs': sub_tabs_count,
            'screens': screens_count,
            'surfaces': len(surfaces),
            'size': file_size
        }

    except Exception as e:
        print(f"Error analyzing {file_path}: {e}")
        return None

def main():
    repo_root = "C:\\Users\\b\\Documents\\GitHub\\bthwani-platform"

    ia_map_files = [
        os.path.join(repo_root, "IA_MAP.json"),
        os.path.join(repo_root, "web", "dashboards", "IA_MAP.json"),
        os.path.join(repo_root, "web", "dashboards", "src", "IA_MAP.json")
    ]

    print("=" * 60)
    print("  BThwani - IA_MAP.json Files Analysis & Comparison")
    print("  Comparing all IA_MAP.json files in the project")
    print(f"  Time: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
    print("=" * 60)

    print("\n[INFO] Found IA_MAP.json files:")
    analyses = []

    for i, file_path in enumerate(ia_map_files):
        if os.path.exists(file_path):
            size = os.path.getsize(file_path)
            rel_path = os.path.relpath(file_path, repo_root)
            print(f"  [{i}] {os.path.basename(file_path)} - {rel_path} - {size} bytes")

            analysis = analyze_ia_map(file_path)
            if analysis:
                analyses.append(analysis)
        else:
            print(f"  [{i}] {os.path.basename(file_path)} - NOT FOUND")

    if not analyses:
        print("No valid IA_MAP.json files found!")
        return

    # Display comparison table
    print("\n[TABLE] Comparison Table:")
    print("-" * 80)
    print("File                | Version | Hubs | Tabs | SubTabs | Screens | Surfaces | Size")
    print("-" * 80)

    for analysis in analyses:
        file_name = analysis['file'].ljust(20)
        version = str(analysis['version']).ljust(8)
        hubs = str(analysis['hubs']).ljust(5)
        tabs = str(analysis['tabs']).ljust(5)
        sub_tabs = str(analysis['sub_tabs']).ljust(8)
        screens = str(analysis['screens']).ljust(8)
        surfaces = str(analysis['surfaces']).ljust(9)
        size = f"{analysis['size']} bytes"

        print(f"{file_name}| {version}| {hubs}| {tabs}| {sub_tabs}| {screens}| {surfaces}| {size}")

    # Detailed analysis
    print("\n[DETAIL] Detailed Analysis:")

    for analysis in analyses:
        print(f"\nFile: {analysis['file']} ({analysis['path']})")
        print(f"  Version: {analysis['version']}")
        print(f"  Updated: {analysis['updated_at']}")
        print("  Structure:")
        print(f"    - Hubs: {analysis['hubs']}")
        print(f"    - Tabs: {analysis['tabs']}")
        print(f"    - Sub-tabs: {analysis['sub_tabs']}")
        print(f"    - Screens: {analysis['screens']}")
        print(f"    - Unique Services: {analysis['surfaces']}")
        print(f"    - File Size: {analysis['size']} bytes")

    # Recommendation
    print("\n[RECOMMENDATION] RECOMMENDATION:")
    print("=" * 20)

    # Find the most recent and comprehensive file
    latest = max(analyses, key=lambda x: x['updated_at'])
    largest = max(analyses, key=lambda x: x['screens'])

    print(f"Most Recent File: {latest['file']} (updated {latest['updated_at']})")
    print(f"Most Comprehensive: {largest['file']} ({largest['screens']} screens)")

    if latest['file'] == largest['file']:
        print(f"\nRECOMMENDED SSoT: {latest['file']}")
        print("   Reason: Most recent AND most comprehensive")
    else:
        print(f"\nNeed Decision:")
        print(f"   Latest: {latest['file']} ({latest['screens']} screens)")
        print(f"   Largest: {largest['file']} ({largest['screens']} screens)")
        print("\nRecommendation: Choose the latest file if it has all required screens,")
        print("               or the largest if completeness is priority.")

    print("\n" + "=" * 60)
    print(" Analysis completed - Ready for SSoT selection")
    print("=" * 60)

if __name__ == "__main__":
    main()
