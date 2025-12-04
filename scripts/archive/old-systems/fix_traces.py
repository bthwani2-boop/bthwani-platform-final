#!/usr/bin/env python3
"""Fix dashboard traces extraction"""
import csv
from pathlib import Path

root_dir = Path(__file__).parent.parent
trace_table_path = root_dir / 'traces' / 'TRACE_TABLE.csv'
output_path = root_dir / 'dashboards' / 'Master_dashboard TRACEABILITY.csv'

print(f"Reading {trace_table_path}...")

dashboard_traces = []
headers = None
total_count = 0

with open(trace_table_path, 'r', encoding='utf-8') as f:
    reader = csv.DictReader(f)
    headers = reader.fieldnames
    
    for row in reader:
        total_count += 1
        # Get surface_id - handle both dict access and direct access
        surface_id = ''
        if 'surface_id' in row:
            surface_id = str(row['surface_id']).strip()
        elif len(row) > 0:
            # Fallback: get first value if surface_id key doesn't exist
            first_key = list(row.keys())[0] if row.keys() else None
            if first_key:
                surface_id = str(row[first_key]).strip()
        
        # Check if it's a dashboard-related surface
        if surface_id.startswith('DASH-') or surface_id == 'marketing':
            dashboard_traces.append(row)

print(f"  Processed {total_count} total traces, found {len(dashboard_traces)} dashboard traces")

# Write output
print(f"Writing {len(dashboard_traces)} dashboard traces to {output_path}...")
with open(output_path, 'w', encoding='utf-8', newline='') as f:
    if headers:
        writer = csv.DictWriter(f, fieldnames=headers)
        writer.writeheader()
        writer.writerows(dashboard_traces)

print(f"✓ Created {output_path} with {len(dashboard_traces)} traces")

