#!/usr/bin/env python3
"""
Phase 9 - TRACE to OAS Mapping
Attempt to map TRACE entries to closest OAS operations
"""

import csv
import os
import difflib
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

def create_oas_lookup(oas_data):
    """Create lookup dictionaries for OAS operations"""

    # By operation_id
    by_operation_id = {}
    for row in oas_data:
        operation_id = row.get('operation_id', '').strip()
        if operation_id:
            by_operation_id[operation_id] = row

    # By method + path
    by_method_path = {}
    for row in oas_data:
        method = row.get('method', '').strip()
        path = row.get('path', '').strip()
        if method and path:
            key = f"{method} {path}"
            by_method_path[key] = row

    return by_operation_id, by_method_path

def attempt_trace_mapping():
    """Attempt to map TRACE entries to OAS operations"""

    print("Phase 9 - TRACE to OAS Mapping")
    print("=" * 60)

    # Load data
    trace_report = "reports/parity/TRACE_without_OAS_vv01_11.csv"
    oas_file = "contracts/master/Master_OAS_OPERATIONS.csv"

    print(f"Loading TRACE report: {trace_report}")
    trace_data = []
    with open(trace_report, 'r', encoding='utf-8') as f:
        reader = csv.DictReader(f)
        trace_data = list(reader)

    print(f"Loaded {len(trace_data)} TRACE entries")

    print(f"Loading OAS file: {oas_file}")
    oas_data = load_csv_file(oas_file)
    print(f"Loaded {len(oas_data)} OAS operations")

    # Create OAS lookups
    oas_by_id, oas_by_method_path = create_oas_lookup(oas_data)

    # Attempt mapping
    mapped_results = []
    mapping_stats = {
        'exact_operation_id_match': 0,
        'close_method_path_match': 0,
        'pattern_based_match': 0,
        'no_match_found': 0
    }

    for trace_row in trace_data:
        operation_id = trace_row.get('OperationId', '').strip()
        trace_type = trace_row.get('trace_type', '')

        # Skip if already classified as frontend/legacy/external
        if trace_type in ['frontend_flow_only', 'legacy', 'external_integration']:
            mapped_results.append({
                **trace_row,
                'mapping_type': 'skipped_classified',
                'suggested_oas_operation_id': '',
                'confidence_score': 0,
                'mapping_reason': f'Already classified as {trace_type}'
            })
            mapping_stats['no_match_found'] += 1
            continue

        # Attempt exact operation_id match
        if operation_id in oas_by_id:
            mapped_results.append({
                **trace_row,
                'mapping_type': 'exact_operation_id',
                'suggested_oas_operation_id': operation_id,
                'confidence_score': 100,
                'mapping_reason': 'Exact operation_id match'
            })
            mapping_stats['exact_operation_id_match'] += 1
            continue

        # Attempt pattern-based matching
        suggested_match, confidence, reason = find_pattern_match(operation_id, oas_by_id, oas_by_method_path)

        if suggested_match:
            mapping_type = 'pattern_based_match' if confidence >= 70 else 'close_method_path_match'
            mapped_results.append({
                **trace_row,
                'mapping_type': mapping_type,
                'suggested_oas_operation_id': suggested_match,
                'confidence_score': confidence,
                'mapping_reason': reason
            })
            mapping_stats[mapping_type] += 1
        else:
            mapped_results.append({
                **trace_row,
                'mapping_type': 'no_match_found',
                'suggested_oas_operation_id': '',
                'confidence_score': 0,
                'mapping_reason': 'No suitable match found'
            })
            mapping_stats['no_match_found'] += 1

    # Update the report
    update_trace_report_with_mappings(mapped_results)

    print("\nMapping Statistics:")
    for stat, count in mapping_stats.items():
        print(f"  {stat}: {count}")

    return mapping_stats

def find_pattern_match(operation_id, oas_by_id, oas_by_method_path):
    """Find pattern-based match for TRACE operation_id"""

    if not operation_id:
        return None, 0, ''

    op_lower = operation_id.lower()

    # Common patterns and their likely OAS equivalents
    patterns = [
        # Captain patterns
        (r'^amn_(.+)_(.+)$', lambda m: f"AMN:{m.group(2).upper()}:/api/amn/{m.group(1)}"),
        (r'^captain_(.+)$', lambda m: f"AMN:GET:/api/amn/{m.group(1)}"),

        # Partner patterns
        (r'^arb_(.+)_(.+)$', lambda m: f"ARB:{m.group(2).upper()}:/api/arb/{m.group(1)}"),
        (r'^partner_(.+)$', lambda m: f"ARB:GET:/api/arb/{m.group(1)}"),

        # Generic API patterns
        (r'^(.+)_list$', lambda m: f"DSH:GET:/api/{m.group(1)}"),
        (r'^(.+)_get$', lambda m: f"DSH:GET:/api/{m.group(1)}"),
        (r'^(.+)_create$', lambda m: f"DSH:POST:/api/{m.group(1)}"),
        (r'^(.+)_update$', lambda m: f"DSH:PUT:/api/{m.group(1)}"),
        (r'^(.+)_delete$', lambda m: f"DSH:DELETE:/api/{m.group(1)}"),

        # Dashboard patterns
        (r'^ops_(.+)$', lambda m: f"DSH:GET:/api/{m.group(1)}"),
        (r'^fin_(.+)$', lambda m: f"DSH:GET:/api/{m.group(1)}"),
        (r'^assets_(.+)$', lambda m: f"DSH:GET:/api/{m.group(1)}"),
    ]

    for pattern, formatter in patterns:
        import re
        match = re.match(pattern, op_lower)
        if match:
            suggested_id = formatter(match)
            if suggested_id in oas_by_id:
                return suggested_id, 90, f'Pattern match: {pattern}'

    # Fuzzy string matching on existing operation_ids
    closest_matches = difflib.get_close_matches(operation_id, list(oas_by_id.keys()), n=1, cutoff=0.8)
    if closest_matches:
        return closest_matches[0], 80, 'Fuzzy string match'

    return None, 0, 'No pattern match found'

def update_trace_report_with_mappings(mapped_results):
    """Update the TRACE report with mapping results"""

    report_file = "reports/parity/TRACE_without_OAS_vv01_11.csv"

    fieldnames = ['OperationId', 'Surface', 'SourceType', 'trace_type', 'closest_oas_match',
                 'recommended_action', 'justification', 'mapping_type', 'suggested_oas_operation_id',
                 'confidence_score', 'mapping_reason']

    with open(report_file, 'w', newline='', encoding='utf-8') as f:
        writer = csv.DictWriter(f, fieldnames=fieldnames)
        writer.writeheader()
        writer.writerows(mapped_results)

    print(f"Updated: {report_file} with mapping results")

if __name__ == "__main__":
    stats = attempt_trace_mapping()
    print("\nTRACE mapping complete!")
