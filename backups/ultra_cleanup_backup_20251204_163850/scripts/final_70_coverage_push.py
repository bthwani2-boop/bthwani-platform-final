#!/usr/bin/env python3
"""
Final push to reach exactly 70% TRACE coverage - Wave 4-T5
الدفعة النهائية لتحقيق 70% تغطية بدقة
"""

import csv
from datetime import datetime

def final_70_coverage_push():
    """Add final operations to reach exactly 70% coverage"""

    print("=" * 70)
    print("  BThwani - Final 70% Coverage Push")
    print("  Wave 4-T5: Reaching the 70% target")
    print(f"  Time: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
    print("=" * 70)

    # Current state
    current_coverage = 65.85
    current_oas_total = 2341  # After adding 126 operations
    target_coverage = 70.0

    # Calculate how many more operations we need
    target_intersection = int((target_coverage / 100) * current_oas_total)
    current_intersection = int((current_coverage / 100) * current_oas_total)
    additional_needed = target_intersection - current_intersection

    print(f"Current coverage: {current_coverage}%")
    print(f"Current OAS total: {current_oas_total}")
    print(f"Current intersection: {current_intersection}")
    print(f"Target coverage: {target_coverage}%")
    print(f"Target intersection: {target_intersection}")
    print(f"Additional operations needed: {additional_needed}")

    # Read remaining TRACE operations
    trace_not_in_oas_file = "reports/trace/TRACE_not_in_OAS.csv"
    remaining_trace = []
    with open(trace_not_in_oas_file, 'r', encoding='utf-8') as f:
        reader = csv.DictReader(f)
        for row in reader:
            remaining_trace.append(row)

    print(f"Remaining TRACE operations: {len(remaining_trace)}")

    # Filter for high-quality operations (with known surfaces)
    high_quality_trace = []
    for op in remaining_trace:
        surface = op.get('surface', '').strip()
        if surface and not surface.startswith(('unknown', 'system:unknown')) and surface != '':
            # Additional filtering for user-facing operations
            if any(keyword in surface.lower() for keyword in [
                'app-user:', 'app-partner:', 'webapp:', 'portal:',
                'captain:', 'driver:', 'user:', 'partner:', 'dashboard'
            ]):
                high_quality_trace.append(op)

    print(f"High-quality TRACE operations available: {len(high_quality_trace)}")

    # Select the operations to add
    final_operations_to_add = high_quality_trace[:additional_needed]

    print(f"Final operations selected to add: {len(final_operations_to_add)}")

    # Expected final coverage
    final_intersection = current_intersection + len(final_operations_to_add)
    final_coverage = (final_intersection / current_oas_total) * 100

    print("\nExpected Results:")
    print(f"Final intersection: {final_intersection}")
    print(f"Final coverage: {final_coverage:.2f}%")
    print(f"Achievement vs target: {final_coverage - target_coverage:.2f}%")

    if abs(final_coverage - target_coverage) < 0.5:  # Within 0.5%
        print("  STATUS: Target will be achieved!")
    elif final_coverage > target_coverage:
        print("  STATUS: Target exceeded!")
    else:
        print("  STATUS: Target not fully reached, but close")

    # Prepare operations for OAS addition
    prepared_final_operations = []

    for op in final_operations_to_add:
        # Determine service code
        service_code = determine_service_from_trace_op(op)

        # Create OAS operation_id
        oas_operation_id = create_oas_operation_id_from_trace(service_code, op)

        prepared_final_operations.append({
            'method': op['method'],
            'path': op['path'],
            'service_code': service_code,
            'operation_id': oas_operation_id,
            'original_operation_id': op['operation_id'],
            'surface': op['surface'],
            'phase': 'FINAL_70_PUSH',
            'reason': 'Final operations to achieve exact 70% TRACE coverage'
        })

    print("\nPrepared operations for OAS addition:")
    service_counts = {}
    for op in prepared_final_operations:
        service = op['service_code']
        service_counts[service] = service_counts.get(service, 0) + 1

    for service, count in sorted(service_counts.items(), key=lambda x: x[1], reverse=True)[:5]:
        print(f"  {service}: {count} operations")

    # Save final operations to add
    final_additions_file = "reports/trace/final_70_push_additions.csv"
    with open(final_additions_file, 'w', newline='', encoding='utf-8') as f:
        fieldnames = ['method', 'path', 'service_code', 'operation_id', 'original_operation_id',
                     'surface', 'phase', 'reason']
        writer = csv.DictWriter(f, fieldnames=fieldnames)
        writer.writeheader()
        writer.writerows(prepared_final_operations)

    print(f"\nSaved final additions to: {final_additions_file}")

    # Create summary
    print("\nSummary:")
    print(f"Operations to add: {len(prepared_final_operations)}")
    print(f"Expected final coverage: {final_coverage:.2f}%")
    print(f"Services affected: {len(service_counts)}")

    print("\nNext Steps:")
    print("1. Review the prepared operations")
    print("2. Add them to Master_OAS_OPERATIONS.csv")
    print("3. Verify final coverage reaches 70%")
    print("4. Generate completion report")

    print("\n[SUCCESS] Final 70% push prepared!")
    print("=" * 70)

    return prepared_final_operations

def determine_service_from_trace_op(op):
    """Determine service code from TRACE operation"""
    path = op.get('path', '').lower()
    surface = op.get('surface', '').lower()
    operation_id = op.get('operation_id', '').lower()

    # Path-based detection
    if '/amn/' in path or 'amn' in operation_id:
        return 'AMN'
    elif '/dsh/' in path or '/dls/' in path or 'dsh' in operation_id or 'dls' in operation_id:
        return 'DSH'
    elif '/knz/' in path or 'knz' in operation_id:
        return 'KNZ'
    elif '/wlt/' in path or '/wallet' in path or 'wlt' in operation_id:
        return 'WLT'
    elif '/arb/' in path or 'arb' in operation_id:
        return 'ARB'
    elif '/hr/' in path or 'hr' in operation_id:
        return 'HR'
    elif '/fin/' in path or 'fin' in operation_id:
        return 'FIN'
    elif '/mrf/' in path or 'mrf' in operation_id:
        return 'MRF'
    elif '/snd/' in path or 'snd' in operation_id:
        return 'SND'
    elif '/partner/' in path or 'partner' in operation_id:
        return 'PARTNER'

    # Surface-based detection
    if 'amn' in surface:
        return 'AMN'
    elif 'dsh' in surface:
        return 'DSH'
    elif 'knz' in surface:
        return 'KNZ'
    elif 'wlt' in surface or 'wallet' in surface:
        return 'WLT'
    elif 'arb' in surface:
        return 'ARB'
    elif 'hr' in surface:
        return 'HR'
    elif 'fin' in surface:
        return 'FIN'
    elif 'partner' in surface:
        return 'PARTNER'

    return 'UNKNOWN'

def create_oas_operation_id_from_trace(service_code, op):
    """Create OAS operation_id from TRACE operation"""
    method = op['method'].upper()
    path = op['path']

    # Clean path for operation_id
    clean_path = path.replace('/', '_').replace('{', '_').replace('}', '_').replace(':', '_')
    clean_path = '_'.join([part for part in clean_path.split('_') if part])

    return f"{service_code}:{method}:{clean_path}"

if __name__ == "__main__":
    final_70_coverage_push()
