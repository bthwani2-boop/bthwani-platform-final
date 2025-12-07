#!/usr/bin/env python3
"""
Phase 10 - SCREENS ↔ TRACE ↔ IA_MAP Parity Analysis
Analyze the alignment between screens, trace records, and information architecture
"""

import csv
import json
import os
from collections import defaultdict

def load_csv_file(filepath):
    """Load CSV file with proper encoding handling and comment skipping"""
    encodings = ['utf-8', 'utf-8-sig', 'latin-1']
    for encoding in encodings:
        try:
            with open(filepath, 'r', encoding=encoding) as f:
                content = f.read()

            # Split into lines and skip comments
            lines = content.split('\n')
            data_lines = []
            for line in lines:
                line = line.strip()
                if line and not line.startswith('#'):
                    data_lines.append(line)

            # Parse as CSV
            from io import StringIO
            csv_content = '\n'.join(data_lines)
            reader = csv.DictReader(StringIO(csv_content))

            # Fix column names if they have BOM
            rows = []
            for row in reader:
                cleaned_row = {}
                for key, value in row.items():
                    clean_key = key.replace('\ufeff', '') if key else key
                    cleaned_row[clean_key] = value
                rows.append(cleaned_row)

            return rows
        except (UnicodeDecodeError, Exception):
            continue
    raise UnicodeDecodeError(f"Could not decode {filepath}")

def load_ia_map(filepath):
    """Load IA_MAP.json file with comment handling"""
    with open(filepath, 'r', encoding='utf-8') as f:
        content = f.read()

    # Remove comments (lines starting with //)
    lines = content.split('\n')
    json_lines = []
    in_multiline_comment = False

    for line in lines:
        stripped = line.strip()

        # Handle multi-line comments (though unlikely in JSON)
        if '/*' in stripped:
            in_multiline_comment = True
        if '*/' in stripped:
            in_multiline_comment = False
            continue

        # Skip single-line comments and empty lines when not in JSON
        if not in_multiline_comment and not stripped.startswith('//') and stripped:
            json_lines.append(line)

    json_content = '\n'.join(json_lines)

    try:
        return json.loads(json_content)
    except json.JSONDecodeError as e:
        print(f"JSON decode error: {e}")
        print("JSON content preview:")
        print(json_content[:500])
        raise

def extract_screens_list(screens_data):
    """Extract comprehensive screen list from SCREENS_CATALOG"""
    screens_list = []

    for row in screens_data:
        # Extract screen identifiers
        screen_id = row.get('ScreenId', '').strip()
        surface_id = row.get('SurfaceId', '').strip()
        screen_title = row.get('ScreenTitle', '').strip()
        related_service = row.get('RelatedService', '').strip()
        source_file = row.get('SourceFile', '').strip()
        status = row.get('Status', '').strip()

        if screen_id or surface_id:  # Must have at least one identifier
            screen_info = {
                'screen_id': screen_id,
                'surface_id': surface_id,
                'screen_title': screen_title,
                'related_service': related_service,
                'source_file': source_file,
                'status': status,
                'screen_key': screen_id or surface_id  # Primary key for matching
            }
            screens_list.append(screen_info)

    return screens_list

def extract_trace_surfaces(trace_data):
    """Extract unique surfaces from TRACE data"""
    trace_surfaces = set()

    for row in trace_data:
        surface = row.get('Surface', '').strip()
        if surface:
            trace_surfaces.add(surface)

    return trace_surfaces

def extract_ia_screens(ia_data):
    """Extract screen references from IA_MAP"""
    ia_screens = set()

    # IA_MAP structure analysis - need to understand the format
    # This is a simplified extraction - may need adjustment based on actual IA_MAP structure

    def extract_from_dict(data, path=""):
        """Recursively extract screen references from IA structure"""
        if isinstance(data, dict):
            for key, value in data.items():
                current_path = f"{path}.{key}" if path else key

                # Look for screen references
                if 'screen' in key.lower() or 'ScreenId' in key:
                    if isinstance(value, str) and value.strip():
                        ia_screens.add(value.strip())
                elif isinstance(value, (dict, list)):
                    extract_from_dict(value, current_path)

        elif isinstance(data, list):
            for item in data:
                if isinstance(item, (dict, list)):
                    extract_from_dict(item, path)

    extract_from_dict(ia_data)
    return ia_screens

def analyze_screens_trace_parity(screens_list, trace_surfaces):
    """Analyze parity between screens and TRACE surfaces"""

    screens_with_trace = []
    screens_without_trace = []

    for screen in screens_list:
        screen_key = screen['screen_key']
        surface_matches = [s for s in trace_surfaces if screen_key in s or s in screen_key]

        if surface_matches:
            screen['trace_matches'] = surface_matches
            screen['trace_status'] = 'HAS_TRACE'
            screens_with_trace.append(screen)
        else:
            screen['trace_matches'] = []
            screen['trace_status'] = 'NO_TRACE'
            screens_without_trace.append(screen)

    return screens_with_trace, screens_without_trace

def classify_screens_without_trace(screens_without_trace):
    """Classify screens that have no TRACE records"""

    classified_screens = []

    for screen in screens_without_trace:
        screen_id = screen.get('screen_id', '')
        surface_id = screen.get('surface_id', '')
        screen_title = screen.get('screen_title', '')
        status = screen.get('status', '')

        # Classification logic
        if status == 'DRAFT' or 'draft' in screen_title.lower():
            classification = 'draft_incomplete'
            recommended_action = 'Complete screen implementation or remove draft'
        elif 'info' in screen_title.lower() or 'about' in screen_title.lower():
            classification = 'static_info'
            recommended_action = 'Keep as informational screen (no TRACE needed)'
        elif 'placeholder' in screen_title.lower() or 'template' in screen_title.lower():
            classification = 'placeholder'
            recommended_action = 'Remove unused placeholder or implement properly'
        elif not screen_title and not screen_id:
            classification = 'incomplete_definition'
            recommended_action = 'Complete screen definition or remove'
        elif status == 'DEPRECATED' or 'deprecated' in screen_title.lower():
            classification = 'deprecated'
            recommended_action = 'Move to legacy folder'
        else:
            classification = 'orphan_needs_review'
            recommended_action = 'Review usage and determine if TRACE needed'

        screen['classification'] = classification
        screen['recommended_action'] = recommended_action
        classified_screens.append(screen)

    return classified_screens

def analyze_screens_ia_parity(screens_list, ia_screens):
    """Analyze parity between screens and IA_MAP references"""

    screens_in_ia = []
    screens_not_in_ia = []

    for screen in screens_list:
        screen_key = screen['screen_key']
        screen_title = screen.get('screen_title', '')

        # Check if screen is referenced in IA
        ia_matches = []
        for ia_screen in ia_screens:
            if (screen_key and screen_key in ia_screen) or \
               (screen_title and screen_title in ia_screen) or \
               (ia_screen in screen_key) or \
               (ia_screen in screen_title):
                ia_matches.append(ia_screen)

        if ia_matches:
            screen['ia_matches'] = ia_matches
            screen['ia_status'] = 'IN_IA'
            screens_in_ia.append(screen)
        else:
            screen['ia_matches'] = []
            screen['ia_status'] = 'NOT_IN_IA'
            screens_not_in_ia.append(screen)

    return screens_in_ia, screens_not_in_ia

def generate_comprehensive_report(screens_list, trace_surfaces, ia_screens):
    """Generate comprehensive SCREENS ↔ TRACE ↔ IA parity report"""

    print("Phase 10 - SCREENS <-> TRACE <-> IA Parity Analysis")
    print("=" * 60)

    # Basic statistics
    total_screens = len(screens_list)
    total_trace_surfaces = len(trace_surfaces)
    total_ia_screens = len(ia_screens)

    print(f"Total Screens: {total_screens}")
    print(f"Total TRACE Surfaces: {total_trace_surfaces}")
    print(f"Total IA Screen References: {total_ia_screens}")

    # Analyze TRACE parity
    screens_with_trace, screens_without_trace = analyze_screens_trace_parity(screens_list, trace_surfaces)

    print("\nTRACE Parity Analysis:")
    print(f"  Screens with TRACE: {len(screens_with_trace)} ({len(screens_with_trace)/total_screens*100:.1f}%)")
    print(f"  Screens without TRACE: {len(screens_without_trace)} ({len(screens_without_trace)/total_screens*100:.1f}%)")

    # Classify screens without TRACE
    classified_screens = classify_screens_without_trace(screens_without_trace)

    print("\nClassification of Screens without TRACE:")
    classification_counts = defaultdict(int)
    for screen in classified_screens:
        classification_counts[screen['classification']] += 1

    for classification, count in sorted(classification_counts.items()):
        print(f"  {classification}: {count} screens")

    # Analyze IA parity
    screens_in_ia, screens_not_in_ia = analyze_screens_ia_parity(screens_list, ia_screens)

    print("\nIA Parity Analysis:")
    print(f"  Screens referenced in IA: {len(screens_in_ia)} ({len(screens_in_ia)/total_screens*100:.1f}%)")
    print(f"  Screens not in IA: {len(screens_not_in_ia)} ({len(screens_not_in_ia)/total_screens*100:.1f}%)")

    # Create comprehensive report
    create_comprehensive_parity_report(screens_list, screens_with_trace, classified_screens,
                                     screens_in_ia, screens_not_in_ia)

    return {
        'total_screens': total_screens,
        'trace_surfaces': total_trace_surfaces,
        'ia_screens': total_ia_screens,
        'screens_with_trace': len(screens_with_trace),
        'screens_without_trace': len(screens_without_trace),
        'screens_in_ia': len(screens_in_ia),
        'screens_not_in_ia': len(screens_not_in_ia),
        'classification_breakdown': dict(classification_counts)
    }

def create_comprehensive_parity_report(all_screens, screens_with_trace, classified_screens,
                                     screens_in_ia, screens_not_in_ia):
    """Create comprehensive CSV report"""

    report_file = "reports/parity/SCREENS_TRACE_IA_parity_vv01_11.csv"
    os.makedirs(os.path.dirname(report_file), exist_ok=True)

    fieldnames = ['screen_key', 'screen_id', 'surface_id', 'screen_title', 'related_service',
                 'source_file', 'status', 'trace_status', 'trace_matches', 'classification',
                 'recommended_action', 'ia_status', 'ia_matches', 'overall_status']

    with open(report_file, 'w', newline='', encoding='utf-8') as f:
        writer = csv.DictWriter(f, fieldnames=fieldnames)
        writer.writeheader()

        # Write all screens with comprehensive analysis
        for screen in all_screens:
            # Determine overall status
            trace_status = screen.get('trace_status', 'UNKNOWN')
            ia_status = screen.get('ia_status', 'UNKNOWN')
            classification = screen.get('classification', '')

            if trace_status == 'HAS_TRACE' and ia_status == 'IN_IA':
                overall_status = 'FULLY_ALIGNED'
            elif trace_status == 'HAS_TRACE' and ia_status == 'NOT_IN_IA':
                overall_status = 'TRACE_ONLY'
            elif trace_status == 'NO_TRACE' and ia_status == 'IN_IA':
                overall_status = 'IA_ONLY'
            elif classification == 'static_info':
                overall_status = 'STATIC_INFO_OK'
            elif classification == 'draft_incomplete':
                overall_status = 'DRAFT_NEEDS_WORK'
            elif classification == 'deprecated':
                overall_status = 'LEGACY_CANDIDATE'
            else:
                overall_status = 'NEEDS_REVIEW'

            row = {
                'screen_key': screen.get('screen_key', ''),
                'screen_id': screen.get('screen_id', ''),
                'surface_id': screen.get('surface_id', ''),
                'screen_title': screen.get('screen_title', ''),
                'related_service': screen.get('related_service', ''),
                'source_file': screen.get('source_file', ''),
                'status': screen.get('status', ''),
                'trace_status': trace_status,
                'trace_matches': '; '.join(screen.get('trace_matches', [])),
                'classification': classification,
                'recommended_action': screen.get('recommended_action', ''),
                'ia_status': ia_status,
                'ia_matches': '; '.join(screen.get('ia_matches', [])),
                'overall_status': overall_status
            }
            writer.writerow(row)

    print(f"Created comprehensive parity report: {report_file}")

if __name__ == "__main__":
    # Load data
    screens_file = "contracts/ui/Master_SCREENS_CATALOG.csv"
    trace_file = "contracts/trace/Master_TRACEABILITY.csv"
    ia_file = "contracts/ia/IA_MAP.json"

    print(f"Loading screens from: {screens_file}")
    screens_data = load_csv_file(screens_file)

    print(f"Loading TRACE from: {trace_file}")
    trace_data = load_csv_file(trace_file)

    print(f"Loading IA from: {ia_file}")
    ia_data = load_ia_map(ia_file)

    # Extract data
    screens_list = extract_screens_list(screens_data)
    trace_surfaces = extract_trace_surfaces(trace_data)
    ia_screens = extract_ia_screens(ia_data)

    # Generate comprehensive analysis
    stats = generate_comprehensive_report(screens_list, trace_surfaces, ia_screens)

    print("\nAnalysis Summary:")
    print(f"  Total Screens Analyzed: {stats['total_screens']}")
    print(f"  TRACE Surface Types: {stats['trace_surfaces']}")
    print(f"  IA Screen References: {stats['ia_screens']}")
    print(f"  Screens with TRACE: {stats['screens_with_trace']}")
    print(f"  Screens without TRACE: {stats['screens_without_trace']}")
    print(f"  Screens in IA: {stats['screens_in_ia']}")
    print(f"  Screens not in IA: {stats['screens_not_in_ia']}")

    print("\nClassification Breakdown:")
    for classification, count in stats['classification_breakdown'].items():
        print(f"  {classification}: {count}")

    print(f"\nReport generated: reports/parity/SCREENS_TRACE_IA_parity_vv01_11.csv")
