#!/usr/bin/env python3
"""
Phase 7 - OAS ↔ Surfaces Gap Analysis
Analyze the gap between OAS operations and Surface definitions
"""

import csv
import os
from datetime import datetime

def load_csv_file(filepath):
    """Load CSV file with proper encoding handling"""
    encodings = ['utf-8', 'utf-8-sig', 'latin-1']
    for encoding in encodings:
        try:
            with open(filepath, 'r', encoding=encoding) as f:
                return list(csv.DictReader(f))
        except UnicodeDecodeError:
            continue
    raise UnicodeDecodeError(f"Could not decode {filepath}")

def create_oas_key(row):
    """Create OAS key from method and path"""
    method = row.get('method', '').strip()
    path = row.get('path', '').strip()
    return f"{method} {path}" if method and path else ""

def create_surface_key(row):
    """Create surface key from http_method and path_or_route"""
    method = row.get('http_method', '').strip()
    path = row.get('path_or_route', '').strip()
    return f"{method} {path}" if method and path else ""

def analyze_oas_surfaces_gap():
    """Analyze the gap between OAS and Surfaces"""

    print("Phase 7 - OAS <-> Surfaces Gap Analysis")
    print("=" * 60)

    # Load files
    oas_file = "contracts/master/Master_OAS_OPERATIONS.csv"
    surfaces_file = "contracts/ui/Master_SCREENS_CATALOG.csv"

    print(f"Loading OAS file: {oas_file}")
    oas_data = load_csv_file(oas_file)
    print(f"Loaded {len(oas_data)} OAS operations")

    print(f"Loading Surfaces file: {surfaces_file}")
    surfaces_data = load_csv_file(surfaces_file)
    print(f"Loaded {len(surfaces_data)} surface definitions")

    # Create key mappings
    oas_keys = {}
    for row in oas_data:
        key = create_oas_key(row)
        if key:
            oas_keys[key] = row

    surface_keys = {}
    for row in surfaces_data:
        key = create_surface_key(row)
        if key:
            surface_keys[key] = row

    print(f"\nKey Analysis:")
    print(f"  OAS keys: {len(oas_keys)}")
    print(f"  Surface keys: {len(surface_keys)}")

    # Find gaps
    oas_only_keys = set(oas_keys.keys()) - set(surface_keys.keys())
    surfaces_only_keys = set(surface_keys.keys()) - set(oas_keys.keys())

    print(f"\nGap Analysis:")
    print(f"  OAS operations without surfaces: {len(oas_only_keys)}")
    print(f"  Surfaces without OAS operations: {len(surfaces_only_keys)}")

    # Create detailed reports
    create_oas_without_surfaces_report(oas_only_keys, oas_keys)
    create_surfaces_without_oas_report(surfaces_only_keys, surface_keys)

    return len(oas_only_keys), len(surfaces_only_keys)

def create_oas_without_surfaces_report(oas_only_keys, oas_keys):
    """Create detailed report for OAS operations without surfaces"""

    print("\nCreating OAS without surfaces report...")

    # Prepare data with analysis columns
    report_data = []
    for key in sorted(oas_only_keys):
        oas_row = oas_keys[key]

        # Basic analysis
        path = oas_row.get('path', '')
        method = oas_row.get('method', '')
        service_code = oas_row.get('service_code', '')
        operation_id = oas_row.get('operation_id', '')

        # Determine surface exposure
        surface_exposure = analyze_surface_exposure(path, method, service_code, operation_id)

        report_row = {
            'method': method,
            'path': path,
            'service_code': service_code,
            'operation_id': operation_id,
            'surface_exposure': surface_exposure,
            'analysis_category': categorize_operation(path, method, service_code),
            'needs_surface_design': 'YES' if surface_exposure in ['user_app', 'partner_app', 'captain_app', 'dashboards'] else 'NO',
            'justification': get_exposure_justification(surface_exposure, path),
            'recommended_action': get_recommended_action(surface_exposure)
        }
        report_data.append(report_row)

    # Write CSV report
    report_file = "reports/parity/OAS_without_surfaces_vv01_11.csv"
    os.makedirs(os.path.dirname(report_file), exist_ok=True)

    fieldnames = ['method', 'path', 'service_code', 'operation_id', 'surface_exposure',
                 'analysis_category', 'needs_surface_design', 'justification', 'recommended_action']

    with open(report_file, 'w', newline='', encoding='utf-8') as f:
        writer = csv.DictWriter(f, fieldnames=fieldnames)
        writer.writeheader()
        writer.writerows(report_data)

    print(f"Created: {report_file} ({len(report_data)} operations)")

    # Print summary
    exposure_counts = {}
    for row in report_data:
        exp = row['surface_exposure']
        exposure_counts[exp] = exposure_counts.get(exp, 0) + 1

    print("Surface Exposure Summary:")
    for exp, count in sorted(exposure_counts.items()):
        print(f"  {exp}: {count} operations")

def create_surfaces_without_oas_report(surfaces_only_keys, surface_keys):
    """Create detailed report for surfaces without OAS operations"""

    print("\nCreating surfaces without OAS report...")

    report_data = []
    for key in sorted(surfaces_only_keys):
        surface_row = surface_keys[key]

        # Basic analysis
        path = surface_row.get('path_or_route', '')
        method = surface_row.get('http_method', '')
        surface_id = surface_row.get('surface_id', '')
        source_file = surface_row.get('source_file', '')

        # Determine if this is a valid surface that should have OAS
        should_have_oas = analyze_surface_validity(path, method, surface_id, source_file)

        report_row = {
            'http_method': method,
            'path_or_route': path,
            'surface_id': surface_id,
            'source_file': source_file,
            'should_have_oas': should_have_oas,
            'analysis_category': categorize_surface(path, surface_id),
            'recommended_action': get_surface_recommendation(should_have_oas, path, surface_id),
            'justification': get_surface_justification(should_have_oas, path, surface_id)
        }
        report_data.append(report_row)

    # Write CSV report
    report_file = "reports/parity/Surfaces_without_OAS_vv01_11.csv"
    os.makedirs(os.path.dirname(report_file), exist_ok=True)

    fieldnames = ['http_method', 'path_or_route', 'surface_id', 'source_file',
                 'should_have_oas', 'analysis_category', 'recommended_action', 'justification']

    with open(report_file, 'w', newline='', encoding='utf-8') as f:
        writer = csv.DictWriter(f, fieldnames=fieldnames)
        writer.writeheader()
        writer.writerows(report_data)

    print(f"Created: {report_file} ({len(report_data)} surfaces)")

def analyze_surface_exposure(path, method, service_code, operation_id):
    """Analyze what surface exposure an operation should have"""

    # Internal/system operations
    if any(keyword in path.lower() for keyword in ['internal', 'system', 'admin', 'callback', 'webhook']):
        return 'internal_only'

    # Authentication operations
    if any(keyword in path.lower() for keyword in ['auth', 'login', 'logout', 'register', 'verify']):
        return 'user_app'  # Authentication affects user experience

    # User-facing operations (based on service)
    if service_code in ['DSH', 'KNZ', 'SND', 'MRF', 'ESF']:
        return 'user_app'

    # Partner operations
    if 'partner' in path.lower() or service_code == 'ARB':
        return 'partner_app'

    # Captain operations
    if 'captain' in path.lower() or service_code == 'AMN':
        return 'captain_app'

    # Dashboard operations
    if any(keyword in path.lower() for keyword in ['dashboard', 'admin', 'ops', 'finance', 'support']):
        return 'dashboards'

    # Default: needs decision
    return 'needs_decision'

def categorize_operation(path, method, service_code):
    """Categorize operation type for analysis"""

    if method == 'GET' and any(keyword in path.lower() for keyword in ['list', 'search', 'get']):
        return 'READ_OPERATION'
    elif method in ['POST', 'PUT', 'PATCH']:
        return 'WRITE_OPERATION'
    elif method == 'DELETE':
        return 'DELETE_OPERATION'
    elif 'auth' in path.lower():
        return 'AUTHENTICATION'
    elif 'notification' in path.lower() or 'callback' in path.lower():
        return 'NOTIFICATION_CALLBACK'
    else:
        return 'OTHER'

def get_exposure_justification(exposure, path):
    """Get justification for surface exposure classification"""

    justifications = {
        'internal_only': 'System/internal operation not exposed to users',
        'user_app': 'Customer-facing operation requiring UI/UX',
        'partner_app': 'Partner-specific operation',
        'captain_app': 'Captain/driver-facing operation',
        'dashboards': 'Administrative/dashboard operation',
        'needs_decision': 'Requires business analysis to determine exposure'
    }
    return justifications.get(exposure, 'Unknown exposure type')

def get_recommended_action(exposure):
    """Get recommended action based on exposure"""

    actions = {
        'internal_only': 'Document as internal-only, no surface needed',
        'user_app': 'Design user interface/screens for this operation',
        'partner_app': 'Design partner portal interface',
        'captain_app': 'Design captain app interface',
        'dashboards': 'Add to admin/ops dashboard',
        'needs_decision': 'Conduct business analysis to determine surface requirements'
    }
    return actions.get(exposure, 'Review with product team')

def analyze_surface_validity(path, method, surface_id, source_file):
    """Analyze if a surface should have corresponding OAS operation"""

    # Skip if no method (UI-only elements)
    if not method:
        return 'NO_OAS_NEEDED'

    # Skip internal/test surfaces
    if any(keyword in source_file.lower() for keyword in ['test', 'mock', 'stub']):
        return 'NO_OAS_NEEDED'

    # Valid API surfaces should have OAS
    return 'SHOULD_HAVE_OAS'

def categorize_surface(path, surface_id):
    """Categorize surface type"""

    if not path:
        return 'UI_ONLY_ELEMENT'
    elif 'auth' in path.lower():
        return 'AUTHENTICATION_SURFACE'
    elif 'dashboard' in path.lower():
        return 'ADMIN_DASHBOARD'
    else:
        return 'API_SURFACE'

def get_surface_recommendation(should_have_oas, path, surface_id):
    """Get recommendation for surfaces without OAS"""

    if should_have_oas == 'SHOULD_HAVE_OAS':
        return 'Investigate missing OAS operation or remove surface'
    else:
        return 'Surface correctly has no OAS (UI-only or test)'

def get_surface_justification(should_have_oas, path, surface_id):
    """Get justification for surface analysis"""

    if should_have_oas == 'SHOULD_HAVE_OAS':
        return 'API surface should have corresponding OAS operation'
    else:
        return 'UI-only element or test surface - no OAS needed'

if __name__ == "__main__":
    oas_gap, surface_gap = analyze_oas_surfaces_gap()
    print(f"\nAnalysis Complete!")
    print(f"   OAS without surfaces: {oas_gap}")
    print(f"   Surfaces without OAS: {surface_gap}")
    print(f"   Reports generated in: reports/parity/")
