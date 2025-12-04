#!/usr/bin/env python3
"""
Phase 10 - TRACE Prioritization for High-Impact User Screens
Identify top priority screens for TRACE implementation
"""

import csv

def load_screens_without_trace():
    """Load screens that don't have TRACE from the gap analysis"""
    trace_gap_file = "reports/parity/TRACE_without_OAS_vv01_11.csv"
    screens_without_trace = []

    with open(trace_gap_file, 'r', encoding='utf-8') as f:
        reader = csv.DictReader(f)
        for row in reader:
            if row.get('trace_type') not in ['frontend_flow_only', 'external_integration', 'legacy']:
                # These are screens without TRACE that should have it
                screens_without_trace.append(row)

    print(f"Loaded {len(screens_without_trace)} screens without TRACE")
    return screens_without_trace

def load_screen_catalog():
    """Load complete screen catalog for enrichment"""
    catalog_file = "contracts/ui/Master_SCREENS_CATALOG.csv"
    screen_catalog = {}

    with open(catalog_file, 'r', encoding='utf-8-sig') as f:
        lines = f.readlines()
        data_lines = [line.strip() for line in lines if line.strip() and not line.startswith('#')]
        csv_content = '\n'.join(data_lines)
        reader = csv.DictReader(csv_content.split('\n'))

        for row in reader:
            screen_id = row.get('ScreenId', '').strip()
            surface_id = row.get('SurfaceId', '').strip()
            screen_key = screen_id or surface_id

            if screen_key:
                screen_catalog[screen_key] = {
                    'screen_id': screen_id,
                    'surface_id': surface_id,
                    'screen_title': row.get('ScreenTitle', '').strip(),
                    'related_service': row.get('RelatedService', '').strip(),
                    'source_file': row.get('SourceFile', '').strip(),
                    'status': row.get('Status', '').strip()
                }

    print(f"Loaded {len(screen_catalog)} screens from catalog")
    return screen_catalog

def prioritize_trace_implementation(screens_without_trace, screen_catalog):
    """Prioritize screens for TRACE implementation based on business impact"""

    prioritized_screens = []

    for screen in screens_without_trace:
        operation_id = screen.get('OperationId', '')
        surface = screen.get('Surface', '')

        # Skip if no surface information
        if not surface:
            continue

        # Find matching screen in catalog
        catalog_match = None
        for screen_key, catalog_data in screen_catalog.items():
            if screen_key in surface or surface in screen_key:
                catalog_match = catalog_data
                break

        # Calculate priority score
        priority_score = calculate_priority_score(operation_id, surface, catalog_match)

        screen_info = {
            'operation_id': operation_id,
            'surface': surface,
            'source_type': screen.get('SourceType', ''),
            'priority_score': priority_score,
            'priority_level': get_priority_level(priority_score),
            'business_impact': get_business_impact(operation_id, surface),
            'estimated_effort': get_estimated_effort(operation_id, surface),
            'catalog_match': catalog_match,
            'justification': get_trace_justification(operation_id, surface, catalog_match)
        }

        prioritized_screens.append(screen_info)

    # Sort by priority score (highest first)
    prioritized_screens.sort(key=lambda x: x['priority_score'], reverse=True)

    return prioritized_screens

def calculate_priority_score(operation_id, surface, catalog_match):
    """Calculate priority score for TRACE implementation"""

    score = 0

    # User-facing app priority
    if 'app-user' in surface:
        score += 50
    elif 'app-captain' in surface:
        score += 45
    elif 'app-partner' in surface:
        score += 40
    elif 'dashboard' in surface.lower() or 'dash' in surface.lower():
        score += 30

    # Business-critical operations
    critical_ops = ['login', 'payment', 'booking', 'trip', 'order', 'profile', 'wallet']
    for op in critical_ops:
        if op in operation_id.lower():
            score += 20
            break

    # High-frequency operations
    freq_ops = ['list', 'get', 'view', 'show', 'display']
    for op in freq_ops:
        if op in operation_id.lower():
            score += 10
            break

    # Status consideration
    if catalog_match:
        status = catalog_match.get('status', '')
        if status == 'ACTIVE':
            score += 15
        elif status == 'DRAFT':
            score += 5

    return score

def get_priority_level(score):
    """Convert score to priority level"""
    if score >= 70:
        return 'CRITICAL'
    elif score >= 50:
        return 'HIGH'
    elif score >= 30:
        return 'MEDIUM'
    else:
        return 'LOW'

def get_business_impact(operation_id, surface):
    """Determine business impact category"""
    if 'app-user' in surface:
        if any(word in operation_id.lower() for word in ['payment', 'booking', 'wallet']):
            return 'REVENUE_CRITICAL'
        elif any(word in operation_id.lower() for word in ['login', 'profile', 'support']):
            return 'USER_EXPERIENCE'
        else:
            return 'USER_ENGAGEMENT'

    elif 'app-captain' in surface:
        if 'trip' in operation_id.lower() or 'earning' in operation_id.lower():
            return 'CAPTAIN_INCOME'
        else:
            return 'CAPTAIN_EXPERIENCE'

    elif 'app-partner' in surface:
        if 'booking' in operation_id.lower() or 'order' in operation_id.lower():
            return 'PARTNER_REVENUE'
        else:
            return 'PARTNER_OPERATIONS'

    elif 'dashboard' in surface.lower():
        return 'OPERATIONAL_INSIGHT'

    else:
        return 'GENERAL_MONITORING'

def get_estimated_effort(operation_id, surface):
    """Estimate implementation effort"""
    base_effort = 4  # hours

    # Complexity factors
    if 'list' in operation_id.lower() or 'get' in operation_id.lower():
        base_effort += 2  # Simple read operations
    elif 'create' in operation_id.lower() or 'update' in operation_id.lower():
        base_effort += 4  # Write operations
    elif 'complex' in operation_id.lower() or 'multi' in operation_id.lower():
        base_effort += 6  # Complex operations

    # Surface factors
    if 'dashboard' in surface.lower():
        base_effort += 2  # Dashboard integrations

    return f"{base_effort} hours"

def get_trace_justification(operation_id, surface, catalog_match):
    """Provide justification for TRACE implementation"""
    justifications = []

    if 'app-user' in surface:
        justifications.append("Direct user experience impact")
    if 'app-captain' in surface:
        justifications.append("Captain earnings and operations")
    if 'app-partner' in surface:
        justifications.append("Partner business operations")
    if 'payment' in operation_id.lower():
        justifications.append("Financial transaction tracking")
    if 'login' in operation_id.lower():
        justifications.append("Authentication flow monitoring")
    if 'list' in operation_id.lower():
        justifications.append("Data access pattern analysis")

    return '; '.join(justifications) if justifications else "General user interaction tracking"

def create_prioritization_report(prioritized_screens):
    """Create detailed prioritization report"""

    report_file = "reports/phase10_trace_prioritization.csv"
    summary_file = "reports/phase10_trace_prioritization_summary.md"

    # CSV report
    fieldnames = ['operation_id', 'surface', 'source_type', 'priority_score', 'priority_level',
                 'business_impact', 'estimated_effort', 'justification', 'screen_title', 'status']

    with open(report_file, 'w', newline='', encoding='utf-8') as f:
        writer = csv.DictWriter(f, fieldnames=fieldnames)
        writer.writeheader()

        for screen in prioritized_screens:
            catalog_match = screen.get('catalog_match', {})
            row = {
                'operation_id': screen['operation_id'],
                'surface': screen['surface'],
                'source_type': screen['source_type'],
                'priority_score': screen['priority_score'],
                'priority_level': screen['priority_level'],
                'business_impact': screen['business_impact'],
                'estimated_effort': screen['estimated_effort'],
                'justification': screen['justification'],
                'screen_title': catalog_match.get('screen_title', '') if catalog_match else '',
                'status': catalog_match.get('status', '') if catalog_match else ''
            }
            writer.writerow(row)

    # Summary report
    priority_counts = {}
    business_impact_counts = {}

    for screen in prioritized_screens:
        level = screen['priority_level']
        impact = screen['business_impact']

        priority_counts[level] = priority_counts.get(level, 0) + 1
        business_impact_counts[impact] = business_impact_counts.get(impact, 0) + 1

    with open(summary_file, 'w', encoding='utf-8') as f:
        f.write('# TRACE Implementation Prioritization Report\n\n')
        f.write(f'**Total Screens:** {len(prioritized_screens)}\n\n')
        f.write('## Priority Distribution\n\n')
        for level, count in sorted(priority_counts.items()):
            f.write(f'- **{level}:** {count} screens\n')
        f.write('\n')

        f.write('## Business Impact Areas\n\n')
        for impact, count in sorted(business_impact_counts.items()):
            f.write(f'- **{impact}:** {count} screens\n')
        f.write('\n')

        f.write('## Top 20 High-Priority Screens\n\n')
        f.write('| Priority | Operation ID | Surface | Business Impact | Effort |\n')
        f.write('|----------|--------------|---------|-----------------|--------|\n')

        for i, screen in enumerate(prioritized_screens[:20]):
            f.write(f"| {i+1} | {screen['operation_id']} | {screen['surface']} | {screen['business_impact']} | {screen['estimated_effort']} |\n")

    print(f"Created prioritization report: {report_file}")
    print(f"Created summary report: {summary_file}")

    return priority_counts, business_impact_counts

def main():
    """Main prioritization function"""
    print("Phase 10 - TRACE Implementation Prioritization")
    print("=" * 50)

    # Load data
    screens_without_trace = load_screens_without_trace()
    screen_catalog = load_screen_catalog()

    # Prioritize screens
    prioritized_screens = prioritize_trace_implementation(screens_without_trace, screen_catalog)

    print(f"Prioritized {len(prioritized_screens)} screens for TRACE implementation")

    # Create reports
    priority_counts, business_impact_counts = create_prioritization_report(prioritized_screens)

    # Show summary
    print("\nPriority Summary:")
    for level, count in sorted(priority_counts.items()):
        print(f"  {level}: {count} screens")

    print("\nTop 5 High-Priority Screens:")
    for i, screen in enumerate(prioritized_screens[:5]):
        print(f"  {i+1}. {screen['operation_id']} ({screen['surface']}) - {screen['business_impact']}")

    return prioritized_screens

if __name__ == "__main__":
    prioritized = main()
