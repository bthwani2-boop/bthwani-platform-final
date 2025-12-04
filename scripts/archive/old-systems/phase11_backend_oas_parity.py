#!/usr/bin/env python3
"""
Phase 11 - Backend ↔ Master_OpenAPI Parity Analysis
Compare backend routes with OAS operations
"""

import csv
import os

def load_backend_routes():
    """Load backend routes from extraction CSV"""
    routes_file = "reports/parity/BACKEND_ROUTES_EXTRACTED.csv"
    backend_routes = []

    with open(routes_file, 'r', encoding='utf-8') as f:
        reader = csv.DictReader(f)
        for row in reader:
            # Create a normalized route key for comparison
            method = row['method']
            path = row['path']
            # Remove parameter placeholders for comparison
            normalized_path = path.replace('/:id', '/{id}').replace('/*', '/{wildcard}')

            route_info = {
                'service': row['service'],
                'controller': row['controller'],
                'method': method,
                'path': path,
                'normalized_path': normalized_path,
                'method_name': row['method_name'],
                'file': row['file'],
                'full_route': row['full_route'],
                'route_key': f"{method} {normalized_path}"
            }
            backend_routes.append(route_info)

    print(f"Loaded {len(backend_routes)} backend routes")
    return backend_routes

def load_oas_operations():
    """Load OAS operations from Master_OAS_OPERATIONS"""
    oas_file = "contracts/master/Master_OAS_OPERATIONS.csv"
    oas_operations = []

    with open(oas_file, 'r', encoding='utf-8-sig') as f:
        lines = f.readlines()
        data_lines = [line.strip() for line in lines if line.strip() and not line.startswith('#')]
        csv_content = '\n'.join(data_lines)
        reader = csv.DictReader(csv_content.split('\n'))

        for row in reader:
            operation_id = row.get('operation_id', '').strip()
            method = row.get('method', '').strip()
            path = row.get('path', '').strip()
            service_code = row.get('service_code', '').strip()

            if operation_id and method and path:
                operation_info = {
                    'operation_id': operation_id,
                    'method': method,
                    'path': path,
                    'service_code': service_code,
                    'route_key': f"{method} {path}"
                }
                oas_operations.append(operation_info)

    print(f"Loaded {len(oas_operations)} OAS operations")
    return oas_operations

def compare_backend_with_oas(backend_routes, oas_operations):
    """Compare backend routes with OAS operations"""

    # Create lookup sets for OAS operations
    oas_route_keys = set()
    oas_by_route_key = {}

    for op in oas_operations:
        route_key = op['route_key']
        oas_route_keys.add(route_key)
        oas_by_route_key[route_key] = op

    # Compare backend routes
    routes_in_oas = []
    routes_not_in_oas = []

    for route in backend_routes:
        route_key = route['route_key']
        normalized_key = route['route_key']

        # Check for exact match
        if route_key in oas_route_keys:
            route['oas_match'] = oas_by_route_key[route_key]
            route['match_type'] = 'exact'
            routes_in_oas.append(route)
        else:
            # Check for normalized match (parameters)
            found_match = False
            for oas_key in oas_route_keys:
                if route_key.replace('/{id}', '/:id').replace('/{wildcard}', '/*') == oas_key:
                    route['oas_match'] = oas_by_route_key[oas_key]
                    route['match_type'] = 'parameter_normalized'
                    routes_in_oas.append(route)
                    found_match = True
                    break

            if not found_match:
                route['oas_match'] = None
                route['match_type'] = 'no_match'
                routes_not_in_oas.append(route)

    print("\nComparison Results:")
    print(f"  Routes in OAS: {len(routes_in_oas)} ({len(routes_in_oas)/len(backend_routes)*100:.1f}%)")
    print(f"  Routes not in OAS: {len(routes_not_in_oas)} ({len(routes_not_in_oas)/len(backend_routes)*100:.1f}%)")

    return routes_in_oas, routes_not_in_oas

def find_oas_without_backend(oas_operations, backend_routes):
    """Find OAS operations that don't have backend routes"""

    # Create set of backend route keys
    backend_route_keys = set()
    for route in backend_routes:
        backend_route_keys.add(route['route_key'])

    # Find OAS operations without backend routes
    oas_without_backend = []

    for op in oas_operations:
        route_key = op['route_key']
        if route_key not in backend_route_keys:
            # Check for parameter variations
            has_backend = False
            for backend_key in backend_route_keys:
                if route_key.replace('/{id}', '/:id').replace('/{wildcard}', '/*') == backend_key:
                    has_backend = True
                    break
            if not has_backend:
                oas_without_backend.append(op)

    print(f"OAS operations without backend routes: {len(oas_without_backend)}")
    return oas_without_backend

def classify_mismatches(routes_not_in_oas, oas_without_backend):
    """Classify different types of mismatches"""

    backend_mismatches = []
    oas_mismatches = []

    # Classify backend routes not in OAS
    for route in routes_not_in_oas:
        service = route['service']
        path = route['path']
        method = route['method']

        # Determine mismatch type
        if 'test' in path.lower() or 'spec' in path.lower():
            mismatch_type = 'test_route'
            action = 'Remove test route or add to OAS if needed'
        elif 'health' in path.lower() or 'ping' in path.lower():
            mismatch_type = 'health_check'
            action = 'Add health check to OAS or document as internal'
        elif 'admin' in path.lower() or 'internal' in path.lower():
            mismatch_type = 'admin_internal'
            action = 'Add to OAS as admin operation or keep internal'
        elif 'webhook' in path.lower() or 'callback' in path.lower():
            mismatch_type = 'webhook_callback'
            action = 'Add webhook endpoint to OAS'
        else:
            mismatch_type = 'missing_oas'
            action = 'Add operation to OAS specification'

        route['mismatch_type'] = mismatch_type
        route['recommended_action'] = action
        backend_mismatches.append(route)

    # Classify OAS operations not in backend
    for op in oas_without_backend:
        service_code = op['service_code']
        path = op['path']
        method = op['method']

        # Determine mismatch type
        if 'deprecated' in path.lower() or 'old' in path.lower():
            mismatch_type = 'deprecated_oas'
            action = 'Remove deprecated operation from OAS'
        elif 'planned' in path.lower() or 'future' in path.lower():
            mismatch_type = 'planned_feature'
            action = 'Keep in OAS or implement backend route'
        elif 'internal' in path.lower() or 'admin' in path.lower():
            mismatch_type = 'internal_only'
            action = 'Implement backend route or remove from OAS'
        else:
            mismatch_type = 'missing_backend'
            action = 'Implement backend route to match OAS'

        op['mismatch_type'] = mismatch_type
        op['recommended_action'] = action
        oas_mismatches.append(op)

    return backend_mismatches, oas_mismatches

def generate_parity_report(routes_in_oas, backend_mismatches, oas_mismatches):
    """Generate comprehensive parity report"""

    report_file = "reports/parity/BACKEND_OAS_PARITY_REPORT.csv"
    summary_file = "reports/parity/BACKEND_OAS_PARITY_SUMMARY.md"

    os.makedirs(os.path.dirname(report_file), exist_ok=True)

    # CSV Report
    fieldnames = ['type', 'service', 'method', 'path', 'operation_id', 'mismatch_type',
                 'recommended_action', 'match_type', 'file', 'service_code']

    with open(report_file, 'w', newline='', encoding='utf-8') as f:
        writer = csv.DictWriter(f, fieldnames=fieldnames)
        writer.writeheader()

        # Backend routes in OAS
        for route in routes_in_oas:
            row = {
                'type': 'backend_in_oas',
                'service': route.get('service', ''),
                'method': route.get('method', ''),
                'path': route.get('path', ''),
                'operation_id': route.get('oas_match', {}).get('operation_id', ''),
                'mismatch_type': 'matched',
                'recommended_action': 'No action needed',
                'match_type': route.get('match_type', ''),
                'file': route.get('file', ''),
                'service_code': route.get('oas_match', {}).get('service_code', '')
            }
            writer.writerow(row)

        # Backend routes not in OAS
        for route in backend_mismatches:
            row = {
                'type': 'backend_not_in_oas',
                'service': route.get('service', ''),
                'method': route.get('method', ''),
                'path': route.get('path', ''),
                'operation_id': '',
                'mismatch_type': route.get('mismatch_type', ''),
                'recommended_action': route.get('recommended_action', ''),
                'match_type': 'no_match',
                'file': route.get('file', ''),
                'service_code': ''
            }
            writer.writerow(row)

        # OAS operations not in backend
        for op in oas_mismatches:
            row = {
                'type': 'oas_not_in_backend',
                'service': '',
                'method': op.get('method', ''),
                'path': op.get('path', ''),
                'operation_id': op.get('operation_id', ''),
                'mismatch_type': op.get('mismatch_type', ''),
                'recommended_action': op.get('recommended_action', ''),
                'match_type': 'no_match',
                'file': '',
                'service_code': op.get('service_code', '')
            }
            writer.writerow(row)

    # Summary Report
    with open(summary_file, 'w', encoding='utf-8') as f:
        f.write('# Backend ↔ OpenAPI Parity Analysis Summary\n\n')
        f.write('## Executive Summary\n\n')
        f.write(f'**Backend Routes Analyzed:** {len(routes_in_oas) + len(backend_mismatches)}\n')
        f.write(f'**OAS Operations Analyzed:** {len(oas_mismatches) + len(routes_in_oas)}\n')
        f.write(f'**Routes with Full Parity:** {len(routes_in_oas)}\n')
        f.write(f'**Backend Routes Missing OAS:** {len(backend_mismatches)}\n')
        f.write(f'**OAS Operations Missing Backend:** {len(oas_mismatches)}\n\n')

        f.write('## Parity Status\n\n')
        total_routes = len(routes_in_oas) + len(backend_mismatches)
        parity_percentage = len(routes_in_oas) / total_routes * 100 if total_routes > 0 else 0
        f.write(f'**Parity Percentage:** {parity_percentage:.1f}%\n\n')

        f.write('## Mismatch Classification\n\n')

        # Backend mismatches
        f.write('### Backend Routes Not in OAS\n\n')
        backend_types = {}
        for route in backend_mismatches:
            mismatch_type = route.get('mismatch_type', 'unknown')
            backend_types[mismatch_type] = backend_types.get(mismatch_type, 0) + 1

        for mismatch_type, count in sorted(backend_types.items()):
            f.write(f'- **{mismatch_type}:** {count} routes\n')
        f.write('\n')

        # OAS mismatches
        f.write('### OAS Operations Not in Backend\n\n')
        oas_types = {}
        for op in oas_mismatches:
            mismatch_type = op.get('mismatch_type', 'unknown')
            oas_types[mismatch_type] = oas_types.get(mismatch_type, 0) + 1

        for mismatch_type, count in sorted(oas_types.items()):
            f.write(f'- **{mismatch_type}:** {count} operations\n')
        f.write('\n')

        f.write('## Next Steps\n\n')
        f.write('1. **Review High-Priority Mismatches**\n')
        f.write('   - Missing OAS for user-facing operations\n')
        f.write('   - OAS operations without backend implementation\n\n')

        f.write('2. **Update OpenAPI Specifications**\n')
        f.write('   - Add missing operations to OAS\n')
        f.write('   - Remove deprecated operations\n\n')

        f.write('3. **Implement Missing Backend Routes**\n')
        f.write('   - Add backend implementation for OAS operations\n')
        f.write('   - Ensure proper error handling and validation\n\n')

        f.write('4. **Documentation Updates**\n')
        f.write('   - Update API documentation\n')
        f.write('   - Update service contracts\n\n')

    print(f"Generated parity report: {report_file}")
    print(f"Generated summary: {summary_file}")

    return {
        'total_backend_routes': len(routes_in_oas) + len(backend_mismatches),
        'routes_in_oas': len(routes_in_oas),
        'routes_not_in_oas': len(backend_mismatches),
        'oas_without_backend': len(oas_mismatches),
        'parity_percentage': parity_percentage,
        'backend_mismatch_types': backend_types,
        'oas_mismatch_types': oas_types
    }

def main():
    """Main analysis function"""
    print("Phase 11 - Backend <-> Master_OpenAPI Parity Analysis")
    print("=" * 60)

    # Load data
    backend_routes = load_backend_routes()
    oas_operations = load_oas_operations()

    # Compare backend with OAS
    routes_in_oas, routes_not_in_oas = compare_backend_with_oas(backend_routes, oas_operations)

    # Find OAS without backend
    oas_without_backend = find_oas_without_backend(oas_operations, backend_routes)

    # Classify mismatches
    backend_mismatches, oas_mismatches = classify_mismatches(routes_not_in_oas, oas_without_backend)

    # Generate report
    stats = generate_parity_report(routes_in_oas, backend_mismatches, oas_mismatches)

    print("\nFinal Statistics:")
    print(f"  Total Backend Routes: {stats['total_backend_routes']}")
    print(f"  Routes in OAS: {stats['routes_in_oas']}")
    print(f"  Routes not in OAS: {stats['routes_not_in_oas']}")
    print(f"  OAS without Backend: {stats['oas_without_backend']}")
    print(f"  Parity Percentage: {stats['parity_percentage']:.1f}%")

    return stats

if __name__ == "__main__":
    stats = main()
