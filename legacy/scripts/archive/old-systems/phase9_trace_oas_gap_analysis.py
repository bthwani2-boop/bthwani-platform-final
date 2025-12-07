#!/usr/bin/env python3
"""
Phase 9 - TRACE ↔ OAS Gap Analysis
Analyze TRACE entries that don't have corresponding OAS operations
"""

import csv
import os
import re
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

def analyze_trace_oas_gap():
    """Analyze TRACE entries without corresponding OAS operations"""

    print("Phase 9 - TRACE <-> OAS Gap Analysis")
    print("=" * 60)

    # Load files
    trace_file = "contracts/trace/Master_TRACEABILITY.csv"
    oas_file = "contracts/master/Master_OAS_OPERATIONS.csv"

    print(f"Loading TRACE file: {trace_file}")
    trace_data = load_csv_file(trace_file)
    print(f"Loaded {len(trace_data)} TRACE records")

    print(f"Loading OAS file: {oas_file}")
    oas_data = load_csv_file(oas_file)
    print(f"Loaded {len(oas_data)} OAS operations")

    # Create OAS operation_ids set
    oas_operation_ids = set()
    for row in oas_data:
        operation_id = row.get('operation_id', '').strip()
        if operation_id:
            oas_operation_ids.add(operation_id)

    print(f"OAS operation_ids: {len(oas_operation_ids)}")

    # Find TRACE entries without OAS
    trace_without_oas = []
    trace_with_oas = []

    for trace_row in trace_data:
        operation_id = trace_row.get('OperationId', '').strip()
        if operation_id and operation_id not in oas_operation_ids:
            trace_without_oas.append(trace_row)
        elif operation_id:
            trace_with_oas.append(trace_row)

    print(f"\nGap Analysis:")
    print(f"  TRACE entries with OAS: {len(trace_with_oas)}")
    print(f"  TRACE entries without OAS: {len(trace_without_oas)}")

    # Analyze TRACE without OAS
    analyze_trace_patterns(trace_without_oas)

    # Create detailed report
    create_trace_without_oas_report(trace_without_oas)

    return len(trace_without_oas)

def analyze_trace_patterns(trace_entries):
    """Analyze patterns in TRACE entries without OAS"""

    print("\nAnalyzing TRACE patterns...")

    # Group by OperationId
    by_operation_id = defaultdict(list)
    for entry in trace_entries:
        op_id = entry.get('OperationId', '').strip()
        if op_id:
            by_operation_id[op_id].append(entry)

    print(f"Unique OperationIds without OAS: {len(by_operation_id)}")

    # Analyze patterns
    patterns = {
        'generic_patterns': 0,
        'method_only': 0,
        'frontend_patterns': 0,
        'legacy_patterns': 0,
        'external_patterns': 0,
        'other': 0
    }

    sample_patterns = []

    for op_id, entries in by_operation_id.items():
        sample_patterns.append((op_id, len(entries)))

        # Classify pattern
        if op_id in ['GET', 'POST', 'PUT', 'PATCH', 'DELETE']:
            patterns['method_only'] += 1
        elif any(word in op_id.lower() for word in ['generic', 'common', 'shared']):
            patterns['generic_patterns'] += 1
        elif any(word in op_id.lower() for word in ['screen', 'page', 'flow', 'ui']):
            patterns['frontend_patterns'] += 1
        elif any(word in op_id.lower() for word in ['legacy', 'old', 'deprecated']):
            patterns['legacy_patterns'] += 1
        elif any(word in op_id.lower() for word in ['external', 'third_party', 'integration']):
            patterns['external_patterns'] += 1
        else:
            patterns['other'] += 1

    print("Pattern Analysis:")
    for pattern, count in patterns.items():
        print(f"  {pattern}: {count} OperationIds")

    print("\nTop 20 OperationId patterns:")
    sample_patterns.sort(key=lambda x: x[1], reverse=True)
    for op_id, count in sample_patterns[:20]:
        print(f"  {op_id}: {count} records")

def create_trace_without_oas_report(trace_entries):
    """Create detailed report for TRACE entries without OAS"""

    print("\nCreating TRACE without OAS report...")

    # Analyze each TRACE entry
    report_data = []
    trace_type_counts = {'frontend_flow_only': 0, 'external_integration': 0, 'legacy': 0, 'typo': 0, 'needs_mapping': 0}

    for trace_row in trace_entries:
        operation_id = trace_row.get('OperationId', '').strip()
        surface = trace_row.get('Surface', '').strip()
        source_type = trace_row.get('SourceType', '').strip()

        # Classify TRACE type
        trace_type = classify_trace_type(operation_id, surface, source_type)

        # Update counts
        trace_type_counts[trace_type] = trace_type_counts.get(trace_type, 0) + 1

        # Attempt to find closest OAS match
        closest_match = find_closest_oas_match(operation_id)

        report_row = {
            'OperationId': operation_id,
            'Surface': surface,
            'SourceType': source_type,
            'trace_type': trace_type,
            'closest_oas_match': closest_match,
            'recommended_action': get_trace_action(trace_type, closest_match),
            'justification': get_trace_justification(trace_type, closest_match)
        }
        report_data.append(report_row)

    # Write CSV report
    report_file = "reports/parity/TRACE_without_OAS_vv01_11.csv"
    os.makedirs(os.path.dirname(report_file), exist_ok=True)

    fieldnames = ['OperationId', 'Surface', 'SourceType', 'trace_type', 'closest_oas_match',
                 'recommended_action', 'justification']

    with open(report_file, 'w', newline='', encoding='utf-8') as f:
        writer = csv.DictWriter(f, fieldnames=fieldnames)
        writer.writeheader()
        writer.writerows(report_data)

    print(f"Created: {report_file} ({len(report_data)} TRACE entries)")

    # Print summary
    print("TRACE Type Summary:")
    for trace_type, count in sorted(trace_type_counts.items()):
        print(f"  {trace_type}: {count} entries")

def classify_trace_type(operation_id, surface, source_type):
    """Classify TRACE entry type"""

    op_id_lower = operation_id.lower() if operation_id else ''

    # Frontend flow only
    if any(word in op_id_lower for word in ['screen', 'page', 'flow', 'ui', 'navigation', 'modal']):
        return 'frontend_flow_only'

    # External integration
    if any(word in op_id_lower for word in ['external', 'third_party', 'webhook', 'callback', 'integration']):
        return 'external_integration'

    # Legacy
    if any(word in op_id_lower for word in ['legacy', 'old', 'deprecated', 'v1', 'v2']):
        return 'legacy'

    # Method-only (likely typos or incomplete)
    if operation_id in ['GET', 'POST', 'PUT', 'PATCH', 'DELETE']:
        return 'typo'

    # Generic patterns
    if any(word in op_id_lower for word in ['generic', 'common', 'shared', 'default']):
        return 'frontend_flow_only'

    # Default: needs mapping
    return 'needs_mapping'

def find_closest_oas_match(operation_id):
    """Attempt to find closest OAS operation match"""

    if not operation_id:
        return ''

    # Simple pattern matching - could be enhanced
    # For now, return empty as this would require more complex logic
    # to match against actual OAS operations

    return ''  # Placeholder - would need actual OAS data for matching

def get_trace_action(trace_type, closest_match):
    """Get recommended action for TRACE entry"""

    actions = {
        'frontend_flow_only': 'Keep as frontend-only TRACE (no OAS needed)',
        'external_integration': 'Document as external integration (may need OAS)',
        'legacy': 'Move to legacy folder and exclude from guards',
        'typo': 'Investigate and fix OperationId or remove',
        'needs_mapping': 'Attempt to map to existing OAS operation'
    }
    return actions.get(trace_type, 'Review with architecture team')

def get_trace_justification(trace_type, closest_match):
    """Get justification for TRACE classification"""

    justifications = {
        'frontend_flow_only': 'Frontend navigation/flow tracking - no API operation needed',
        'external_integration': 'External system integration - may not have internal OAS',
        'legacy': 'Legacy/deprecated functionality - should be archived',
        'typo': 'Incomplete or incorrect OperationId - needs correction',
        'needs_mapping': 'Valid operation that should map to OAS - investigate mismatch'
    }
    return justifications.get(trace_type, 'Unknown classification')

if __name__ == "__main__":
    gap_count = analyze_trace_oas_gap()
    print(f"\nAnalysis Complete!")
    print(f"TRACE entries without OAS: {gap_count}")
    print(f"Report generated in: reports/parity/")
