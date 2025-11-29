#!/usr/bin/env python3
"""
Phase 10 - Complete SCREENS ↔ IA_MAP Parity Analysis
Now that IA_MAP.json is fixed, perform full parity analysis
"""

import csv
import json
import os

def load_screens_data():
    """Load screens data from SCREENS_CATALOG"""
    screens_file = "contracts/ui/Master_SCREENS_CATALOG.csv"
    screens_list = []

    with open(screens_file, 'r', encoding='utf-8-sig') as f:
        lines = f.readlines()
        data_lines = [line.strip() for line in lines if line.strip() and not line.startswith('#')]
        csv_content = '\n'.join(data_lines)
        reader = csv.DictReader(csv_content.split('\n'))

        for row in reader:
            screen_id = row.get('ScreenId', '').strip()
            surface_id = row.get('SurfaceId', '').strip()

            if screen_id or surface_id:
                screen_info = {
                    'screen_id': screen_id,
                    'surface_id': surface_id,
                    'screen_title': row.get('ScreenTitle', '').strip(),
                    'related_service': row.get('RelatedService', '').strip(),
                    'source_file': row.get('SourceFile', '').strip(),
                    'status': row.get('Status', '').strip(),
                    'screen_key': screen_id or surface_id
                }
                screens_list.append(screen_info)

    print(f"Loaded {len(screens_list)} screens from catalog")
    return screens_list

def load_ia_data():
    """Load IA data from clean IA_MAP"""
    ia_file = "contracts/ia/IA_MAP_clean.json"

    with open(ia_file, 'r', encoding='utf-8') as f:
        ia_data = json.load(f)

    print(f"Loaded IA data with {len(ia_data)} top-level keys")
    return ia_data

def extract_ia_screen_references(ia_data):
    """Extract all screen references from IA_MAP structure"""
    screen_references = set()

    def find_screen_refs(obj, path=""):
        """Recursively find screen references in IA structure"""
        if isinstance(obj, dict):
            for key, value in obj.items():
                current_path = f"{path}.{key}" if path else key

                # Look for screen-related keys and values
                key_lower = key.lower()

                # Direct screen references
                if any(screen_word in key_lower for screen_word in ['screen', 'page', 'view', 'ui', 'interface']):
                    if isinstance(value, str):
                        screen_references.add(value.strip())
                    elif isinstance(value, list):
                        for item in value:
                            if isinstance(item, str):
                                screen_references.add(item.strip())
                    elif isinstance(value, dict):
                        # Extract screen IDs from nested structures
                        for sub_key, sub_value in value.items():
                            if isinstance(sub_value, str):
                                screen_references.add(sub_value.strip())

                # Look for navigation structures
                elif 'nav' in key_lower or 'menu' in key_lower or 'hub' in key_lower:
                    if isinstance(value, list):
                        for item in value:
                            if isinstance(item, dict):
                                # Extract screen references from navigation items
                                screen_ref = item.get('screen') or item.get('ScreenId') or item.get('page')
                                if screen_ref and isinstance(screen_ref, str):
                                    screen_references.add(screen_ref.strip())

                # Continue recursion for nested structures
                if isinstance(value, (dict, list)):
                    find_screen_refs(value, current_path)

        elif isinstance(obj, list):
            for item in obj:
                if isinstance(item, (dict, list)):
                    find_screen_refs(item, path)

    find_screen_refs(ia_data)
    return screen_references

def analyze_screens_ia_parity(screens_list, ia_screen_refs):
    """Analyze parity between screens and IA references"""

    screens_in_ia = []
    screens_not_in_ia = []

    for screen in screens_list:
        screen_key = screen['screen_key']
        screen_title = screen.get('screen_title', '')

        # Check if screen is referenced in IA
        ia_matches = []

        for ia_ref in ia_screen_refs:
            # Direct match
            if screen_key == ia_ref:
                ia_matches.append(ia_ref)
                continue

            # Partial matches (contains or contained in)
            if screen_key and ia_ref in screen_key:
                ia_matches.append(ia_ref)
                continue
            if ia_ref and screen_key in ia_ref:
                ia_matches.append(ia_ref)
                continue

            # Title-based matching
            if screen_title and ia_ref in screen_title:
                ia_matches.append(ia_ref)
                continue

        if ia_matches:
            screen['ia_matches'] = ia_matches
            screen['ia_status'] = 'IN_IA'
            screen['ia_match_type'] = 'direct' if any(screen_key == ref for ref in ia_matches) else 'partial'
            screens_in_ia.append(screen)
        else:
            screen['ia_matches'] = []
            screen['ia_status'] = 'NOT_IN_IA'
            screen['ia_match_type'] = 'none'
            screens_not_in_ia.append(screen)

    return screens_in_ia, screens_not_in_ia

def create_complete_parity_report(screens_list, screens_in_ia, screens_not_in_ia, ia_screen_refs):
    """Create comprehensive SCREENS ↔ IA parity report"""

    report_file = "reports/parity/SCREENS_IA_complete_parity_vv01_12.csv"
    os.makedirs(os.path.dirname(report_file), exist_ok=True)

    fieldnames = ['screen_key', 'screen_id', 'surface_id', 'screen_title', 'related_service',
                 'source_file', 'status', 'ia_status', 'ia_matches', 'ia_match_type',
                 'parity_status', 'recommended_action']

    with open(report_file, 'w', newline='', encoding='utf-8') as f:
        writer = csv.DictWriter(f, fieldnames=fieldnames)
        writer.writeheader()

        for screen in screens_list:
            ia_status = screen.get('ia_status', 'UNKNOWN')
            status = screen.get('status', '')
            ia_matches = screen.get('ia_matches', [])
            ia_match_type = screen.get('ia_match_type', 'none')

            # Determine parity status
            if ia_status == 'IN_IA':
                if status == 'DEPRECATED':
                    parity_status = 'IA_REF_DEPRECATED'
                    recommended_action = 'Remove from IA or update screen status'
                else:
                    parity_status = 'FULLY_ALIGNED'
                    recommended_action = 'No action needed'
            elif ia_status == 'NOT_IN_IA':
                if status == 'DRAFT':
                    parity_status = 'DRAFT_NO_IA'
                    recommended_action = 'Add to IA when screen is complete'
                elif status == 'DEPRECATED':
                    parity_status = 'DEPRECATED_OK'
                    recommended_action = 'No IA reference needed for deprecated screen'
                else:
                    parity_status = 'MISSING_IA_REF'
                    recommended_action = 'Add screen to IA_MAP navigation structure'
            else:
                parity_status = 'UNKNOWN'
                recommended_action = 'Review manually'

            row = {
                'screen_key': screen.get('screen_key', ''),
                'screen_id': screen.get('screen_id', ''),
                'surface_id': screen.get('surface_id', ''),
                'screen_title': screen.get('screen_title', ''),
                'related_service': screen.get('related_service', ''),
                'source_file': screen.get('source_file', ''),
                'status': status,
                'ia_status': ia_status,
                'ia_matches': '; '.join(ia_matches),
                'ia_match_type': ia_match_type,
                'parity_status': parity_status,
                'recommended_action': recommended_action
            }
            writer.writerow(row)

    print(f"Created complete IA parity report: {report_file}")

    # Generate summary statistics
    parity_stats = {}
    for screen in screens_list:
        parity_status = screen.get('parity_status', 'UNKNOWN')
        if parity_status not in parity_stats:
            parity_stats[parity_status] = 0
        parity_stats[parity_status] += 1

    print("\nParity Status Summary:")
    for status, count in sorted(parity_stats.items()):
        print(f"  {status}: {count} screens")

    return parity_stats

def main():
    """Main analysis function"""
    print("Phase 10 - Complete SCREENS <-> IA_MAP Parity Analysis")
    print("=" * 60)

    # Load data
    screens_list = load_screens_data()
    ia_data = load_ia_data()

    # Extract IA screen references
    ia_screen_refs = extract_ia_screen_references(ia_data)
    print(f"Extracted {len(ia_screen_refs)} screen references from IA_MAP")

    # Analyze parity
    screens_in_ia, screens_not_in_ia = analyze_screens_ia_parity(screens_list, ia_screen_refs)

    print("\nIA Parity Analysis:")
    print(f"  Screens referenced in IA: {len(screens_in_ia)} ({len(screens_in_ia)/len(screens_list)*100:.1f}%)")
    print(f"  Screens not in IA: {len(screens_not_in_ia)} ({len(screens_not_in_ia)/len(screens_list)*100:.1f}%)")

    # Create complete report
    stats = create_complete_parity_report(screens_list, screens_in_ia, screens_not_in_ia, ia_screen_refs)

    print("\nAnalysis Complete!")
    print(f"Total screens analyzed: {len(screens_list)}")
    print(f"IA screen references: {len(ia_screen_refs)}")
    print(f"Report saved to: reports/parity/SCREENS_IA_complete_parity_vv01_12.csv")

    return stats

if __name__ == "__main__":
    stats = main()
