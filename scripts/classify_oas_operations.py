#!/usr/bin/env python3
"""
Classify OAS operations into surface_exposed vs internal_only - Wave 3-T2
تصنيف عمليات OAS إلى surface_exposed و internal_only
"""

import csv
import re
from datetime import datetime
from collections import defaultdict

def classify_operation(path, method, operation_id):
    """Classify operation based on path patterns"""

    # Extract service code from operation_id
    service_code = "UNKNOWN"
    if ":" in operation_id:
        service_code = operation_id.split(":")[0]

    # Internal/Administrative patterns
    internal_patterns = [
        r'/api/internal/',
        r'/api/admin/',
        r'/api/webhook/',
        r'/api/callback/',
        r'/api/system/',
        r'/api/health/',
        r'/api/metrics/',
        r'/api/logs/',
        r'/api/debug/',
        r'/api/test/',
        r'/api/migration/',
        r'/api/batch/',
        r'/api/scheduled/',
        r'/api/queue/',
        r'/api/worker/',
        r'/api/job/',
        r'/api/task/',
        r'/api/notification/internal',
        r'/api/config/internal',
        r'/api/cache/',
        r'/api/temp/',
        r'/api/draft/',
        r'/api/archive/',
        r'/api/backup/',
        r'/api/export/internal',
        r'/api/import/internal'
    ]

    # Check if path matches internal patterns
    for pattern in internal_patterns:
        if re.search(pattern, path, re.IGNORECASE):
            return service_code, 'internal_only'

    # Special cases for operations that are typically internal
    if any(keyword in path.lower() for keyword in [
        'webhook', 'callback', 'system', 'health', 'metrics', 'logs',
        'debug', 'test', 'migration', 'batch', 'scheduled', 'queue',
        'worker', 'job', 'task', 'cache', 'temp', 'draft', 'archive',
        'backup', 'export', 'import'
    ]):
        return service_code, 'internal_only'

    # Admin operations
    if any(keyword in path.lower() for keyword in [
        'admin', 'management', 'config', 'settings'
    ]) and '/api/' in path:
        return service_code, 'internal_only'

    # Operations that are typically surface exposed
    surface_patterns = [
        r'/api/(amn|dsh|knz|webapp|mobile|portal|user|client)/',
        r'/api/(captain|driver|passenger|partner)/',
        r'/api/(trip|ride|booking|reservation)/',
        r'/api/(payment|wallet|billing)/',
        r'/api/(profile|account|auth)/',
        r'/api/(notification|message)/',
        r'/api/(location|map|route)/',
        r'/api/(rating|review|feedback)/',
        r'/api/(support|help|contact)/'
    ]

    # Check if path matches surface patterns
    for pattern in surface_patterns:
        if re.search(pattern, path, re.IGNORECASE):
            return service_code, 'surface_exposed'

    # Default classification based on service prefixes
    if service_code in ['AMN', 'DSH', 'KNZ', 'WEBAPP', 'MOBILE', 'PORTAL']:
        return service_code, 'surface_exposed'

    # Control plane and system operations
    if service_code in ['CONTROLPLANE', 'SYSTEM', 'INFRA']:
        return service_code, 'internal_only'

    # If we can't determine, mark as unknown
    return service_code, 'unknown'

def generate_oas_classification():
    """Generate OAS operations classification report"""

    print("=" * 70)
    print("  BThwani - OAS Operations Classification")
    print("  Wave 3-T2: Classify operations into surface vs internal")
    print(f"  Time: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
    print("=" * 70)

    # File paths
    oas_file = "contracts/master/Master_OAS_OPERATIONS.csv"

    # Output file
    output_file = "reports/parity/OAS_surface_classification.csv"

    print(f"Reading OAS file: {oas_file}")
    operations = []
    with open(oas_file, 'r', encoding='utf-8-sig') as f:
        reader = csv.DictReader(f)
        for row in reader:
            operations.append(row)

    print(f"Loaded {len(operations)} operations")

    # Classify operations
    print("Classifying operations...")
    classifications = []
    stats = defaultdict(int)

    for op in operations:
        method = op.get('method', '').strip()
        path = op.get('path', '').strip()
        operation_id = op.get('operation_id', '').strip()

        if method and path:
            service_code, classification = classify_operation(path, method, operation_id)
            stats[classification] += 1

            classifications.append({
                'method': method,
                'path': path,
                'service_code': service_code,
                'classification': classification,
                'operation_id': operation_id
            })

    print("\nClassification Statistics:")
    print(f"  Total operations: {len(operations)}")
    print(f"  Surface exposed: {stats['surface_exposed']} ({stats['surface_exposed']/len(operations)*100:.1f}%)")
    print(f"  Internal only: {stats['internal_only']} ({stats['internal_only']/len(operations)*100:.1f}%)")
    print(f"  Unknown: {stats['unknown']} ({stats['unknown']/len(operations)*100:.1f}%)")

    # Save classification report
    print(f"Saving classification to: {output_file}")
    fieldnames = ['method', 'path', 'service_code', 'classification', 'operation_id']

    with open(output_file, 'w', newline='', encoding='utf-8') as f:
        writer = csv.DictWriter(f, fieldnames=fieldnames)
        writer.writeheader()
        writer.writerows(classifications)

    # Generate summary report
    print("\nClassification Summary by Service:")
    service_stats = defaultdict(lambda: defaultdict(int))
    for op in classifications:
        service = op['service_code']
        classification = op['classification']
        service_stats[service][classification] += 1

    for service in sorted(service_stats.keys()):
        total = sum(service_stats[service].values())
        surface = service_stats[service]['surface_exposed']
        internal = service_stats[service]['internal_only']
        unknown = service_stats[service]['unknown']

        print(f"  {service}: {total} total")
        print(f"    Surface: {surface} ({surface/total*100:.1f}%)")
        print(f"    Internal: {internal} ({internal/total*100:.1f}%)")
        if unknown > 0:
            print(f"    Unknown: {unknown} ({unknown/total*100:.1f}%)")

    print("\nCoverage Analysis:")
    total_surface_expected = stats['surface_exposed']
    total_internal = stats['internal_only']

    print(f"  Expected surface operations: {total_surface_expected}")
    print(f"  Internal operations: {total_internal}")
    print(f"  Unknown operations: {stats['unknown']}")

    if total_surface_expected > 0:
        # Note: Current surface operations count is 2009 from intersection analysis
        # But we need to count how many surface_exposed operations are actually in surfaces
        print(f"  Note: 2009 operations exist in both OAS and Surfaces")
        print(f"  Of these, {total_surface_expected} are classified as surface_exposed")
        print(f"  Coverage analysis requires checking intersection against surface_exposed classification")

    print("\n[SUCCESS] OAS classification completed!")
    print("=" * 70)

if __name__ == "__main__":
    generate_oas_classification()
