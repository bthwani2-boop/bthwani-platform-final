#!/usr/bin/env python3
"""
Phase 10 - Simple SCREENS TRACE IA Parity Analysis
Create basic parity report with available data
"""

import csv
import os

def create_basic_parity_report():
    """Create a basic parity report based on available data"""

    print("Phase 10 - Basic SCREENS TRACE IA Parity Analysis")
    print("=" * 60)

    # Load what we can
    trace_file = "contracts/trace/Master_TRACEABILITY.csv"
    trace_data = []

    # Load TRACE data manually
    with open(trace_file, 'r', encoding='utf-8-sig') as f:
        lines = f.readlines()
        data_lines = [line.strip() for line in lines if line.strip() and not line.startswith('#')]
        csv_content = '\n'.join(data_lines)
        reader = csv.DictReader(csv_content.split('\n'))
        trace_data = list(reader)

    print(f"Loaded {len(trace_data)} TRACE records")

    # Extract unique surfaces from TRACE
    trace_surfaces = set()
    surface_counts = {}

    for row in trace_data:
        surface = row.get('Surface', '').strip()
        if surface:
            trace_surfaces.add(surface)
            surface_counts[surface] = surface_counts.get(surface, 0) + 1

    print(f"Found {len(trace_surfaces)} unique surfaces in TRACE")

    # Try to load screens data
    screens_file = "contracts/ui/Master_SCREENS_CATALOG.csv"
    screens_data = []

    try:
        with open(screens_file, 'r', encoding='utf-8-sig') as f:
            lines = f.readlines()
            data_lines = [line.strip() for line in lines if line.strip() and not line.startswith('#')]
            if len(data_lines) > 1:
                csv_content = '\n'.join(data_lines)
                reader = csv.DictReader(csv_content.split('\n'))
                screens_data = list(reader)

        print(f"Loaded {len(screens_data)} screen definitions")

        # Extract screen keys
        screen_keys = set()
        for row in screens_data:
            screen_id = row.get('ScreenId', '').strip()
            surface_id = row.get('SurfaceId', '').strip()
            if screen_id:
                screen_keys.add(screen_id)
            if surface_id:
                screen_keys.add(surface_id)

        print(f"Found {len(screen_keys)} unique screen keys")

        # Compare
        screens_with_trace = set()
        screens_without_trace = set()

        for screen_key in screen_keys:
            found_in_trace = any(screen_key in surface or surface in screen_key for surface in trace_surfaces)
            if found_in_trace:
                screens_with_trace.add(screen_key)
            else:
                screens_without_trace.add(screen_key)

        print(f"Screens with TRACE: {len(screens_with_trace)}")
        print(f"Screens without TRACE: {len(screens_without_trace)}")

    except Exception as e:
        print(f"Could not load screens data: {e}")
        screens_data = []
        screen_keys = set()

    # Create basic report
    report_file = "reports/parity/SCREENS_TRACE_IA_parity_vv01_11.csv"
    os.makedirs(os.path.dirname(report_file), exist_ok=True)

    with open(report_file, 'w', newline='', encoding='utf-8') as f:
        writer = csv.writer(f)
        writer.writerow(['Analysis_Type', 'Item', 'Status', 'Details'])

        # TRACE surfaces summary
        writer.writerow(['TRACE_SURFACES', 'Total_Unique', 'INFO', len(trace_surfaces)])
        writer.writerow(['TRACE_SURFACES', 'Top_Surface', 'INFO', max(surface_counts.items(), key=lambda x: x[1]) if surface_counts else 'None'])

        # Screens analysis
        if screens_data:
            writer.writerow(['SCREENS_ANALYSIS', 'Total_Screens', 'INFO', len(screen_keys)])
            writer.writerow(['SCREENS_ANALYSIS', 'Screens_With_TRACE', 'SUCCESS', len(screens_with_trace)])
            writer.writerow(['SCREENS_ANALYSIS', 'Screens_Without_TRACE', 'WARNING', len(screens_without_trace)])

            # List screens without TRACE
            for screen in list(screens_without_trace)[:50]:  # Limit to 50 for readability
                writer.writerow(['SCREEN_NO_TRACE', screen, 'NEEDS_REVIEW', 'No TRACE records found'])
        else:
            writer.writerow(['SCREENS_ANALYSIS', 'Screens_Data', 'ERROR', 'Could not load screens catalog'])

        # IA analysis (placeholder)
        writer.writerow(['IA_ANALYSIS', 'IA_Map_Status', 'INFO', 'IA analysis requires JSON parsing fix'])

    print(f"Created basic parity report: {report_file}")

    return {
        'trace_surfaces': len(trace_surfaces),
        'screens_loaded': len(screens_data),
        'screens_with_trace': len(screens_with_trace) if screens_data else 0,
        'screens_without_trace': len(screens_without_trace) if screens_data else 0
    }

if __name__ == "__main__":
    stats = create_basic_parity_report()
    print("\nSummary:")
    print(f"  TRACE surfaces analyzed: {stats['trace_surfaces']}")
    print(f"  Screen definitions loaded: {stats['screens_loaded']}")
    if stats['screens_loaded'] > 0:
        print(f"  Screens with TRACE: {stats['screens_with_trace']}")
        print(f"  Screens without TRACE: {stats['screens_without_trace']}")
