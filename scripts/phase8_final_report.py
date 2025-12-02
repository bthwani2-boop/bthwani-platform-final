#!/usr/bin/env python3
"""
Phase 8 - Final OAS without TRACE Report
Create the final report with proper data integration
"""

import csv
import os

def create_final_report():
    """Create the final OAS without TRACE report"""

    print("Phase 8 - Creating Final OAS without TRACE Report")
    print("=" * 60)

    # Load OAS operations
    oas_operations = []
    with open('contracts/master/Master_OAS_OPERATIONS.csv', 'r', encoding='utf-8-sig') as f:
        lines = f.readlines()

        # Find header and data
        header_line = None
        data_lines = []
        for line in lines:
            line = line.strip()
            if line and not line.startswith('#'):
                if header_line is None:
                    header_line = line
                else:
                    data_lines.append(line)

        # Parse data manually
        if header_line and data_lines:
            for data_line in data_lines:
                if data_line.strip():
                    parts = data_line.split(',')
                    if len(parts) >= 4:
                        oas_operations.append({
                            'operation_id': parts[0].strip(),
                            'method': parts[1].strip(),
                            'path': parts[2].strip(),
                            'service_code': parts[3].strip()
                        })

    print(f"Loaded {len(oas_operations)} OAS operations")

    # Load surface exposure data
    surface_exposure_data = {}
    with open('reports/parity/OAS_without_surfaces_vv01_11.csv', 'r', encoding='utf-8') as f:
        reader = csv.DictReader(f)
        for row in reader:
            operation_id = row.get('operation_id', '').strip()
            if operation_id:
                surface_exposure_data[operation_id] = row.get('surface_exposure', 'unknown')

    print(f"Loaded surface exposure data for {len(surface_exposure_data)} operations")

    # Create report data
    report_data = []
    trace_required_counts = {'true': 0, 'false': 0, 'proposed': 0}

    for oas_row in oas_operations:
        operation_id = oas_row.get('operation_id', '').strip()
        method = oas_row.get('method', '').strip()
        path = oas_row.get('path', '').strip()
        service_code = oas_row.get('service_code', '').strip()

        # Get surface exposure
        surface_exposure = surface_exposure_data.get(operation_id, 'unknown')

        # Determine TRACE requirement
        trace_required = determine_trace_requirement(surface_exposure, path, method)
        trace_required_counts[trace_required] = trace_required_counts.get(trace_required, 0) + 1

        report_row = {
            'operation_id': operation_id,
            'method': method,
            'path': path,
            'service_code': service_code,
            'surface_exposure': surface_exposure,
            'trace_required': trace_required,
            'justification': get_justification(trace_required, surface_exposure, path),
            'recommended_action': get_action(trace_required)
        }
        report_data.append(report_row)

    # Write report
    os.makedirs('reports/parity', exist_ok=True)
    with open('reports/parity/OAS_without_TRACE_vv01_11.csv', 'w', newline='', encoding='utf-8') as f:
        if report_data:
            writer = csv.DictWriter(f, fieldnames=report_data[0].keys())
            writer.writeheader()
            writer.writerows(report_data)

    print(f"Created: reports/parity/OAS_without_TRACE_vv01_11.csv ({len(report_data)} operations)")
    print("TRACE Requirements Summary:")
    for req, count in sorted(trace_required_counts.items()):
        print(f"  {req}: {count} operations")

def determine_trace_requirement(surface_exposure, path, method):
    """Determine if TRACE is required"""

    # User-facing operations always need TRACE
    if surface_exposure in ['user_app', 'partner_app', 'captain_app', 'dashboards']:
        return 'true'

    # Internal operations might not need TRACE
    if surface_exposure == 'internal_only':
        if any(keyword in path.lower() for keyword in ['auth', 'security', 'admin', 'critical']):
            return 'proposed'
        else:
            return 'false'

    # Callbacks don't need TRACE
    if 'callback' in path.lower() or 'webhook' in path.lower():
        return 'false'

    # Needs decision
    if surface_exposure == 'needs_decision':
        return 'proposed'

    # Default
    return 'true'

def get_justification(trace_required, surface_exposure, path):
    """Get justification"""

    justifications = {
        'true': 'User-facing operation requires traceability for UX and business analytics',
        'false': 'Internal/callback operation - TRACE not required for user experience tracking',
        'proposed': 'Business decision needed - may require TRACE for audit or monitoring purposes'
    }
    return justifications.get(trace_required, 'Unknown requirement')

def get_action(trace_required):
    """Get recommended action"""

    actions = {
        'true': 'Create TRACE record for this operation',
        'false': 'Document as exception - no TRACE needed',
        'proposed': 'Review with product team to determine TRACE necessity'
    }
    return actions.get(trace_required, 'Review with architecture team')

if __name__ == "__main__":
    create_final_report()
