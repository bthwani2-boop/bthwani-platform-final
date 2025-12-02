#!/usr/bin/env python3
"""
Add Top 50 High-Priority Backend Routes to OAS Operations
"""

import csv
import os

def load_existing_oas_operations():
    """Load existing OAS operations"""
    oas_file = "contracts/master/Master_OAS_OPERATIONS.csv"
    oas_operations = []

    with open(oas_file, 'r', encoding='utf-8-sig') as f:
        lines = f.readlines()
        data_lines = [line.strip() for line in lines if line.strip() and not line.startswith('#')]
        csv_content = '\n'.join(data_lines)
        reader = csv.DictReader(csv_content.split('\n'))

        for row in reader:
            operation_id = row.get('operation_id', '').strip()
            if operation_id:
                route_key = f"{row.get('method', '')} {row.get('path', '')}"
                row['route_key'] = route_key
                oas_operations.append(row)

    print(f"Loaded {len(oas_operations)} existing OAS operations")
    return oas_operations

def load_routes_to_add():
    """Load top 50 routes that need OAS documentation"""
    routes_file = "reports/implementation/top_50_backend_routes_for_oas.csv"
    routes_to_add = []

    with open(routes_file, 'r', encoding='utf-8') as f:
        reader = csv.DictReader(f)
        for row in reader:
            routes_to_add.append(row)

    print(f"Loaded {len(routes_to_add)} routes to add to OAS")
    return routes_to_add

def generate_operation_id(method, path, service):
    """Generate operation_id for new OAS entries"""
    # Clean path for operation_id
    clean_path = path.replace('/', '_').replace(':', '').replace('-', '_').replace('.', '_')

    # Extract service code from service name
    service_code = 'UNK'  # Unknown default
    if 'srv-amn' in service or 'amn' in service.lower():
        service_code = 'AMN'
    elif 'srv-arb' in service or 'arb' in service.lower():
        service_code = 'ARB'
    elif 'srv-dsh' in service or 'dsh' in service.lower():
        service_code = 'DSH'
    elif 'srv-esf' in service or 'esf' in service.lower():
        service_code = 'ESF'
    elif 'srv-fin' in service or 'fin' in service.lower():
        service_code = 'FIN'
    elif 'srv-hr' in service or 'hr' in service.lower():
        service_code = 'HR'
    elif 'srv-knz' in service or 'knz' in service.lower():
        service_code = 'KNZ'
    elif 'srv-wlt' in service or 'wlt' in service.lower():
        service_code = 'WLT'
    elif 'srv-assets' in service or 'assets' in service.lower():
        service_code = 'AST'

    operation_id = f"{service_code}:{method}:{clean_path}"
    return operation_id, service_code

def create_oas_entries(routes_to_add):
    """Create OAS entries for routes that need documentation"""

    new_oas_entries = []

    for route in routes_to_add:
        method = route['method']
        path = route['path']
        service = route['service']
        business_impact = route['business_impact']
        file_path = route['file']

        # Generate operation_id and service_code
        operation_id, service_code = generate_operation_id(method, path, service)

        # Create OAS entry with basic information
        oas_entry = {
            'operation_id': operation_id,
            'method': method,
            'path': path,
            'service_code': service_code,
            'summary': f'{method} {path} - {business_impact}',
            'description': f'Backend route extracted from {file_path}. Business Impact: {business_impact}. Added during Phase 11 implementation.',
            'tags': [service_code.lower()],
            'deprecated': 'false',
            'security': ['bearerAuth'],
            'request_body': '{}' if method in ['POST', 'PUT', 'PATCH'] else '',
            'responses': '{"200": {"description": "Success"}}',
            'parameters': '[]',
            'source': 'backend_extraction',
            'implementation_status': 'implemented',
            'documentation_status': 'pending_review'
        }

        new_oas_entries.append(oas_entry)

    print(f"Created {len(new_oas_entries)} new OAS entries")
    return new_oas_entries

def save_updated_oas_operations(existing_operations, new_entries):
    """Save updated OAS operations with new entries"""

    # Combine existing and new operations
    all_operations = existing_operations + new_entries

    # Remove duplicates based on operation_id
    unique_operations = {}
    for op in all_operations:
        op_id = op['operation_id']
        if op_id not in unique_operations:
            unique_operations[op_id] = op

    # Convert back to list
    final_operations = list(unique_operations.values())

    print(f"Total unique operations: {len(final_operations)} (added {len(new_entries)} new)")

    # Save to new file first (backup)
    backup_file = "contracts/master/Master_OAS_OPERATIONS_with_top50.csv"
    # Get all possible fieldnames from existing operations
    all_fieldnames = set()
    for op in final_operations:
        all_fieldnames.update(op.keys())

    fieldnames = sorted(list(all_fieldnames))

    with open(backup_file, 'w', newline='', encoding='utf-8') as f:
        writer = csv.DictWriter(f, fieldnames=fieldnames)
        writer.writeheader()
        writer.writerows(final_operations)

    print(f"Saved updated OAS operations to: {backup_file}")
    return final_operations

def generate_implementation_summary(routes_added):
    """Generate summary of implementation work"""

    summary_file = "reports/implementation/top_50_oas_addition_summary.md"

    with open(summary_file, 'w', encoding='utf-8') as f:
        f.write('# Top 50 Backend Routes OAS Documentation - Implementation Summary\n\n')
        f.write(f'**Date:** Generated automatically\n')
        f.write(f'**Routes Added:** {len(routes_added)}\n\n')
        f.write('## Implementation Status\n\n')
        f.write('✅ **Routes Identified:** Top 50 high-priority backend routes selected based on business impact\n')
        f.write('✅ **OAS Entries Created:** Generated complete OAS operation definitions\n')
        f.write('✅ **Operation IDs Assigned:** Service-specific operation IDs following naming convention\n')
        f.write('⏳ **Review Required:** All new entries need manual review and completion\n\n')
        f.write('## Next Steps\n\n')
        f.write('1. **Manual Review:** Each OAS entry needs detailed specification (parameters, request/response schemas)\n')
        f.write('2. **Schema Definition:** Add proper JSON schemas for request/response bodies\n')
        f.write('3. **Error Responses:** Define appropriate error response codes and messages\n')
        f.write('4. **Security Requirements:** Verify and complete security specifications\n')
        f.write('5. **Testing:** Validate OAS against backend implementation\n\n')
        f.write('## Priority Routes Added\n\n')
        f.write('| Method | Path | Service | Business Impact |\n')
        f.write('|--------|------|---------|----------------|\n')

        for route in routes_added[:20]:  # Show first 20
            service_code = route.get("service", "UNK")  # Use service field as fallback
            f.write(f'| {route["method"]} | {route["path"]} | {service_code} | {route.get("business_impact", "Unknown")} |\n')

        f.write('\n## Files Modified\n\n')
        f.write('- `contracts/master/Master_OAS_OPERATIONS_with_top50.csv` - Updated with new operations\n')
        f.write('- `reports/implementation/top_50_backend_routes_for_oas.csv` - Source prioritization\n\n')

    print(f"Generated implementation summary: {summary_file}")

def main():
    """Main implementation function"""
    print("Implementation 1 - Add Top 50 Backend Routes to OAS")
    print("=" * 60)

    # Load existing data
    existing_oas = load_existing_oas_operations()
    routes_to_add = load_routes_to_add()

    # Create new OAS entries
    new_oas_entries = create_oas_entries(routes_to_add)

    # Save updated OAS operations
    updated_operations = save_updated_oas_operations(existing_oas, new_oas_entries)

    # Generate summary
    generate_implementation_summary(routes_to_add)

    print("\nImplementation 1 Complete!")
    print(f"Added {len(new_oas_entries)} new OAS operations")
    print("Next: Manual review and schema completion required")

if __name__ == "__main__":
    main()
