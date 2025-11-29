#!/usr/bin/env python3
"""
Prepare OAS additions - Wave 4-T4
تحضير العمليات للإضافة إلى Master_OAS_OPERATIONS.csv
"""

import csv
import re
from datetime import datetime

def determine_service_code(path, operation_id, surface):
    """Determine the correct service_code based on path patterns"""

    # Extract from operation_id if it follows pattern SERVICE:METHOD:PATH
    if ':' in operation_id and operation_id.split(':')[0].isupper():
        potential_service = operation_id.split(':')[0]
        # Validate it's a known service
        known_services = ['AMN', 'DSH', 'KNZ', 'WLT', 'ARB', 'HR', 'FIN', 'MRF', 'SND', 'ESF',
                         'FLEET', 'PARTNER', 'CAPTAIN', 'CONTROLPLANE', 'BI', 'CRM', 'GOV',
                         'HEALTH', 'HR', 'KWD', 'NOTIF', 'OPS', 'PRIVACY', 'PRODUCTS',
                         'SERVICES', 'SSOT', 'SUPPORT', 'TECH', 'USER', 'WEBAPP', 'WEBSITE']
        if potential_service in known_services:
            return potential_service

    # Extract from path patterns
    path_lower = path.lower()

    # Service-specific patterns
    if '/amn/' in path_lower or '/captain/' in path_lower or '/driver/' in path_lower:
        return 'AMN'
    elif '/dsh/' in path_lower or '/dls/' in path_lower or '/delivery/' in path_lower:
        return 'DSH'
    elif '/knz/' in path_lower or '/listings/' in path_lower:
        return 'KNZ'
    elif '/wlt/' in path_lower or '/wallet/' in path_lower:
        return 'WLT'
    elif '/arb/' in path_lower or '/booking' in path_lower:
        return 'ARB'
    elif '/hr/' in path_lower or '/employee' in path_lower or '/payroll' in path_lower:
        return 'HR'
    elif '/fin/' in path_lower or '/payment' in path_lower or '/settlement' in path_lower:
        return 'FIN'
    elif '/mrf/' in path_lower or '/claim' in path_lower:
        return 'MRF'
    elif '/snd/' in path_lower or '/request' in path_lower:
        return 'SND'
    elif '/esf/' in path_lower:
        return 'ESF'
    elif '/fleet/' in path_lower:
        return 'FLEET'
    elif '/partner/' in path_lower:
        return 'PARTNER'
    elif '/control-plane/' in path_lower or '/runtime-vars/' in path_lower:
        return 'CONTROLPLANE'
    elif '/bi/' in path_lower:
        return 'BI'
    elif '/crm/' in path_lower:
        return 'CRM'
    elif '/kwd/' in path_lower:
        return 'KWD'
    elif '/notif/' in path_lower or '/notification' in path_lower:
        return 'NOTIF'
    elif '/ssot/' in path_lower:
        return 'SSOT'
    elif '/support/' in path_lower:
        return 'SUPPORT'

    # Extract from surface if path doesn't give clear indication
    surface_lower = surface.lower()
    if 'amn' in surface_lower:
        return 'AMN'
    elif 'dsh' in surface_lower:
        return 'DSH'
    elif 'knz' in surface_lower:
        return 'KNZ'
    elif 'wlt' in surface_lower or 'wallet' in surface_lower:
        return 'WLT'
    elif 'arb' in surface_lower or 'booking' in surface_lower:
        return 'ARB'
    elif 'hr' in surface_lower:
        return 'HR'
    elif 'fin' in surface_lower:
        return 'FIN'
    elif 'mrf' in surface_lower:
        return 'MRF'
    elif 'snd' in surface_lower:
        return 'SND'
    elif 'partner' in surface_lower:
        return 'PARTNER'
    elif 'control' in surface_lower:
        return 'CONTROLPLANE'

    return 'UNKNOWN'

def create_oas_operation_id(service_code, method, path):
    """Create operation_id in OAS format: SERVICE:METHOD:PATH"""

    # Clean path for operation_id (replace / with _ and remove special chars)
    clean_path = re.sub(r'[{}:]+', '_', path)
    clean_path = re.sub(r'/+', '_', clean_path)
    clean_path = clean_path.strip('_')

    # Handle path parameters
    if ':' in path or '{' in path:
        # Keep parameter placeholders in a readable format
        param_path = re.sub(r'\{([^}]+)\}', r'_\1_', path)
        param_path = re.sub(r'/+', '_', param_path)
        param_path = param_path.strip('_')
        clean_path = param_path

    return f"{service_code}:{method}:{clean_path}"

def prepare_oas_additions():
    """Prepare operations to be added to Master_OAS_OPERATIONS.csv"""

    print("=" * 70)
    print("  BThwani - Prepare OAS Additions")
    print("  Wave 4-T4: Prepare operations for OAS addition")
    print(f"  Time: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
    print("=" * 70)

    # Input file
    additions_file = "reports/trace/complete_operations_added_70_coverage.csv"

    print(f"Reading additions file: {additions_file}")

    # Read additions
    additions = []
    with open(additions_file, 'r', encoding='utf-8') as f:
        reader = csv.DictReader(f)
        for row in reader:
            additions.append(row)

    print(f"Found {len(additions)} total entries")

    # Filter out non-operation entries (like SERVICE_CODE_FIXES)
    operations_to_add = []
    for op in additions:
        method = op.get('method', '').strip()
        path = op.get('path', '').strip()

        # Skip non-operation entries
        if method == 'N/A' or path == 'N/A' or not method or not path:
            continue

        operations_to_add.append(op)

    print(f"Found {len(operations_to_add)} actual operations to add")

    # Process each operation
    prepared_operations = []
    service_stats = {}

    for op in operations_to_add:
        method = op['method'].upper()
        path = op['path']
        operation_id = op['operation_id']
        surface = op['surface']
        phase = op['phase']

        # Determine service code
        service_code = determine_service_code(path, operation_id, surface)

        # Create OAS operation_id
        oas_operation_id = create_oas_operation_id(service_code, method, path)

        # Update statistics
        if service_code not in service_stats:
            service_stats[service_code] = 0
        service_stats[service_code] += 1

        prepared_operations.append({
            'method': method,
            'path': path,
            'service_code': service_code,
            'operation_id': oas_operation_id,
            'original_operation_id': operation_id,
            'surface': surface,
            'phase': phase,
            'reason': 'Added to achieve 70% TRACE coverage'
        })

    print("\nService Distribution:")
    for service, count in sorted(service_stats.items(), key=lambda x: x[1], reverse=True):
        print(f"  {service}: {count} operations")

    # Save prepared operations
    prepared_file = "reports/trace/prepared_oas_additions.csv"
    with open(prepared_file, 'w', newline='', encoding='utf-8') as f:
        fieldnames = ['method', 'path', 'service_code', 'operation_id', 'original_operation_id',
                     'surface', 'phase', 'reason']
        writer = csv.DictWriter(f, fieldnames=fieldnames)
        writer.writeheader()
        writer.writerows(prepared_operations)

    print(f"\nSaved prepared operations to: {prepared_file}")

    # Create a summary report
    print("\nSummary:")
    print(f"  Total operations to add: {len(prepared_operations)}")
    print(f"  Services affected: {len(service_stats)}")
    print(f"  Most affected service: {max(service_stats.items(), key=lambda x: x[1])[0]} ({max(service_stats.items(), key=lambda x: x[1])[1]} operations)")

    # Check for duplicates that might already exist
    print("\nChecking for potential duplicates...")
    oas_file = "contracts/master/Master_OAS_OPERATIONS.csv"
    existing_oas_keys = set()

    with open(oas_file, 'r', encoding='utf-8-sig') as f:
        reader = csv.DictReader(f)
        for row in reader:
            method = row.get('method', '').strip().upper()
            path = row.get('path', '').strip()
            if method and path:
                existing_oas_keys.add(f"{method}|{path}")

    duplicates_found = 0
    for op in prepared_operations:
        key = f"{op['method']}|{op['path']}"
        if key in existing_oas_keys:
            duplicates_found += 1
            print(f"  WARNING: Potential duplicate - {op['method']} {op['path']}")

    if duplicates_found == 0:
        print("  [OK] No duplicates found - all operations are new")
    else:
        print(f"  [WARN] Found {duplicates_found} potential duplicates to review")

    print("\n[SUCCESS] OAS additions prepared!")
    print("=" * 70)

    return prepared_operations

if __name__ == "__main__":
    prepare_oas_additions()
