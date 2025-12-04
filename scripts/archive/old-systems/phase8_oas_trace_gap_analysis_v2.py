#!/usr/bin/env python3
"""
Phase 8 - OAS ↔ TRACE Gap Analysis (Enhanced Version)
Analyze the gap between OAS operations and TRACE records using operation_id matching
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

            # Fix column names and data
            fieldnames = reader.fieldnames
            if fieldnames:
                # Clean fieldnames
                cleaned_fieldnames = []
                for name in fieldnames:
                    if name:
                        # Remove BOM and clean up the key
                        clean_name = name.replace('\ufeff', '').strip()
                        cleaned_fieldnames.append(clean_name)
                    else:
                        cleaned_fieldnames.append(name)

                # Re-read with cleaned fieldnames
                csv_content = '\n'.join(data_lines)
                reader = csv.DictReader(StringIO(csv_content), fieldnames=cleaned_fieldnames)

                rows = []
                next(reader)  # Skip header
                for row in reader:
                    rows.append(row)

                return rows
            else:
                return []
        except (UnicodeDecodeError, Exception) as e:
            print(f"Error with {encoding}: {e}")
            continue
    raise UnicodeDecodeError(f"Could not decode {filepath}")

def analyze_oas_trace_gap_enhanced():
    """Enhanced analysis using operation_id matching instead of method/path"""

    print("Phase 8 - Enhanced OAS <-> TRACE Gap Analysis")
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
                operation_id = row.get('operation_id', '')
                if operation_id:
                    surface_exposure_data[operation_id] = row.get('surface_exposure', 'unknown')

        print(f"Loaded surface exposure data for {len(surface_exposure_data)} operations")
        print(f"Sample mapping: {list(surface_exposure_data.items())[:3]}")
    else:
        print(f"Surface exposure file not found: {surfaces_report}")

    # Group TRACE records by OperationId
    trace_by_operation_id = defaultdict(list)
    for row in trace_data:
        operation_id = row.get('OperationId', '').strip()
        if operation_id:
            trace_by_operation_id[operation_id].append(row)

    print(f"\nTRACE Analysis:")
    print(f"  Unique OperationIds in TRACE: {len(trace_by_operation_id)}")
    print(f"  Total TRACE records: {len(trace_data)}")

    # Find OAS operations without TRACE
    oas_without_trace = []
    oas_with_trace = []

    for oas_row in oas_data:
        operation_id = oas_row.get('operation_id', '').strip()
        if operation_id in trace_by_operation_id:
            oas_with_trace.append(oas_row)
        else:
            oas_without_trace.append(oas_row)

    print(f"\nGap Analysis:")
    print(f"  OAS operations with TRACE: {len(oas_with_trace)}")
    print(f"  OAS operations without TRACE: {len(oas_without_trace)}")

    # Create detailed report
    create_oas_without_trace_report(oas_without_trace, surface_exposure_data)

    return len(oas_without_trace)

def create_oas_without_trace_report(oas_operations_without_trace, surface_exposure_data):
    """Create detailed report for OAS operations without TRACE"""

    print("\nCreating OAS without TRACE report...")

    # Analyze each operation
    report_data = []
    trace_required_counts = {'true': 0, 'false': 0, 'proposed': 0}

    for oas_row in oas_operations_without_trace:
        operation_id = oas_row.get('operation_id', '').strip()
        method = oas_row.get('method', '').strip()
        path = oas_row.get('path', '').strip()
        service_code = oas_row.get('service_code', '').strip()

        # Get surface exposure from Phase 7
        surface_exposure = surface_exposure_data.get(operation_id, 'unknown')

        # Determine if TRACE is required
        trace_required = determine_trace_requirement(surface_exposure, path, method)

        # Update counts
        trace_required_counts[trace_required] = trace_required_counts.get(trace_required, 0) + 1

        report_row = {
            'operation_id': operation_id,
            'method': method,
            'path': path,
            'service_code': service_code,
            'surface_exposure': surface_exposure,
            'trace_required': trace_required,
            'justification': get_trace_requirement_justification(trace_required, surface_exposure, path),
            'recommended_action': get_trace_action(trace_required)
        }
        report_data.append(report_row)

    # Write CSV report
    report_file = "reports/parity/OAS_without_TRACE_vv01_11.csv"
    os.makedirs(os.path.dirname(report_file), exist_ok=True)

    fieldnames = ['operation_id', 'method', 'path', 'service_code', 'surface_exposure',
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

    # Create exceptions list
    exceptions = [row for row in report_data if row['trace_required'] == 'false']
    if exceptions:
        exceptions_file = "docs/exceptions/oas_without_trace_exceptions.md"
        os.makedirs(os.path.dirname(exceptions_file), exist_ok=True)

        with open(exceptions_file, 'w', encoding='utf-8') as f:
            f.write("# OAS Operations Without TRACE - Approved Exceptions\n\n")
            f.write("This document lists OAS operations that are approved to remain without TRACE records.\n\n")
            f.write(f"**Total Exceptions:** {len(exceptions)}\n\n")
            f.write("## Exception List\n\n")
            f.write("| Operation ID | Method | Path | Surface Exposure | Justification |\n")
            f.write("|--------------|--------|------|------------------|---------------|\n")

            for exc in exceptions:
                f.write(f"| {exc['operation_id']} | {exc['method']} | {exc['path']} | {exc['surface_exposure']} | {exc['justification']} |\n")

        print(f"Created exceptions documentation: {exceptions_file}")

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
    gap_count = analyze_oas_trace_gap_enhanced()
    print(f"\nAnalysis Complete!")
    print(f"OAS operations without TRACE: {gap_count}")
    print(f"Report generated in: reports/parity/")
