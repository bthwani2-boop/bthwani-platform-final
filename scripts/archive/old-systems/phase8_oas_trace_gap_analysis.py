#!/usr/bin/env python3
"""
Phase 8 - OAS ↔ TRACE Gap Analysis
Analyze the gap between OAS operations and TRACE records
"""

import csv
import os
from collections import defaultdict

def load_csv_file(filepath):
    """Load CSV file with proper encoding handling and comment skipping"""
    encodings = ['utf-8', 'utf-8-sig', 'latin-1']
    for encoding in encodings:
        try:
            with open(filepath, 'r', encoding=encoding) as f:
                lines = f.readlines()

            # Skip comment lines (starting with #)
            data_lines = []
            for line in lines:
                line = line.strip()
                if line and not line.startswith('#'):
                    data_lines.append(line)

            # Parse as CSV
            from io import StringIO
            csv_content = '\n'.join(data_lines)
            return list(csv.DictReader(StringIO(csv_content)))
        except (UnicodeDecodeError, Exception):
            continue
    raise UnicodeDecodeError(f"Could not decode {filepath}")

def create_oas_key(row):
    """Create OAS key from method and path"""
    method = row.get('method', '').strip()
    path = row.get('path', '').strip()
    return f"{method} {path}" if method and path else ""

def create_trace_key(row):
    """Create TRACE key from Method and Path"""
    method = row.get('Method', '').strip()
    path = row.get('Path', '').strip()
    return f"{method} {path}" if method and path else ""

def analyze_oas_trace_gap():
    """Analyze the gap between OAS operations and TRACE records"""

    print("Phase 8 - OAS <-> TRACE Gap Analysis")
    print("=" * 60)

    # Load files
    oas_file = "contracts/master/Master_OAS_OPERATIONS.csv"
    trace_file = "contracts/trace/Master_TRACEABILITY.csv"
    surfaces_report = "reports/parity/OAS_without_surfaces_vv01_11.csv"

    print(f"Loading OAS file: {oas_file}")
    oas_data = load_csv_file(oas_file)
    print(f"Loaded {len(oas_data)} OAS operations")

    print(f"Loading TRACE file: {trace_file}")
    trace_data = load_csv_file(trace_file)
    print(f"Loaded {len(trace_data)} TRACE records")

    # Load surface exposure data from Phase 7
    surface_exposure_data = {}
    if os.path.exists(surfaces_report):
        print(f"Loading surface exposure data from: {surfaces_report}")
        with open(surfaces_report, 'r', encoding='utf-8') as f:
            reader = csv.DictReader(f)
            for row in reader:
                key = f"{row.get('method', '')} {row.get('path', '')}"
                surface_exposure_data[key] = row.get('surface_exposure', 'unknown')

        print(f"Loaded surface exposure data for {len(surface_exposure_data)} operations")

    # Create key mappings
    oas_keys = set()
    oas_details = {}
    for row in oas_data:
        key = create_oas_key(row)
        if key:
            oas_keys.add(key)
            oas_details[key] = row

    trace_keys = set()
    for row in trace_data:
        key = create_trace_key(row)
        if key:
            trace_keys.add(key)

    print(f"\nKey Analysis:")
    print(f"  OAS keys: {len(oas_keys)}")
    print(f"  TRACE keys: {len(trace_keys)}")

    # Find gaps
    oas_without_trace = oas_keys - trace_keys

    print(f"\nGap Analysis:")
    print(f"  OAS operations without TRACE: {len(oas_without_trace)}")
    print(f"  TRACE records without OAS: {len(trace_keys - oas_keys)}")

    # Create detailed report
    create_oas_without_trace_report(oas_without_trace, oas_details, surface_exposure_data)

    return len(oas_without_trace)

def create_oas_without_trace_report(oas_keys_without_trace, oas_details, surface_exposure_data):
    """Create detailed report for OAS operations without TRACE"""

    print("\nCreating OAS without TRACE report...")

    # Analyze each operation
    report_data = []
    trace_required_counts = {'true': 0, 'false': 0, 'proposed': 0}

    for key in sorted(oas_keys_without_trace):
        oas_row = oas_details.get(key, {})
        method, path = key.split(' ', 1)

        # Get surface exposure from Phase 7
        surface_exposure = surface_exposure_data.get(key, 'unknown')

        # Determine if TRACE is required
        trace_required = determine_trace_requirement(surface_exposure, path, method)

        # Update counts
        trace_required_counts[trace_required] = trace_required_counts.get(trace_required, 0) + 1

        report_row = {
            'method': method,
            'path': path,
            'service_code': oas_row.get('service_code', ''),
            'operation_id': oas_row.get('operation_id', ''),
            'surface_exposure': surface_exposure,
            'trace_required': trace_required,
            'justification': get_trace_requirement_justification(trace_required, surface_exposure, path),
            'recommended_action': get_trace_action(trace_required)
        }
        report_data.append(report_row)

    # Write CSV report
    report_file = "reports/parity/OAS_without_TRACE_vv01_11.csv"
    os.makedirs(os.path.dirname(report_file), exist_ok=True)

    fieldnames = ['method', 'path', 'service_code', 'operation_id', 'surface_exposure',
                 'trace_required', 'justification', 'recommended_action']

    with open(report_file, 'w', newline='', encoding='utf-8') as f:
        writer = csv.DictWriter(f, fieldnames=fieldnames)
        writer.writeheader()
        writer.writerows(report_data)

    print(f"Created: {report_file} ({len(report_data)} operations)")

    # Print summary
    print("TRACE Requirements Summary:")
    for req, count in sorted(trace_required_counts.items()):
        print(f"  {req}: {count} operations")

    return report_data

def determine_trace_requirement(surface_exposure, path, method):
    """Determine if TRACE is required for this operation"""

    # User-facing operations always need TRACE
    if surface_exposure in ['user_app', 'partner_app', 'captain_app', 'dashboards']:
        return 'true'

    # Internal operations might not need TRACE
    if surface_exposure == 'internal_only':
        # Check if it's a critical internal operation
        if any(keyword in path.lower() for keyword in ['auth', 'security', 'admin', 'critical']):
            return 'proposed'  # Might need TRACE for audit purposes
        else:
            return 'false'

    # Callback operations typically don't need TRACE
    if 'callback' in path.lower() or 'webhook' in path.lower():
        return 'false'

    # For operations that need business decision, propose TRACE
    if surface_exposure == 'needs_decision':
        return 'proposed'

    # Default: require TRACE for tracking
    return 'true'

def get_trace_requirement_justification(trace_required, surface_exposure, path):
    """Get justification for TRACE requirement decision"""

    justifications = {
        'true': 'User-facing operation requires traceability for UX and business analytics',
        'false': 'Internal/callback operation - TRACE not required for user experience tracking',
        'proposed': 'Business decision needed - may require TRACE for audit or monitoring purposes'
    }
    return justifications.get(trace_required, 'Unknown requirement')

def get_trace_action(trace_required):
    """Get recommended action based on TRACE requirement"""

    actions = {
        'true': 'Create TRACE record for this operation',
        'false': 'Document as exception - no TRACE needed',
        'proposed': 'Review with product team to determine TRACE necessity'
    }
    return actions.get(trace_required, 'Review with architecture team')

if __name__ == "__main__":
    gap_count = analyze_oas_trace_gap()
    print(f"\nAnalysis Complete!")
    print(f"OAS operations without TRACE: {gap_count}")
    print(f"Report generated in: reports/parity/")
