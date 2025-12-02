#!/usr/bin/env python3
"""Extract traceability links from external OpenAPI file"""

import re
import csv

def extract_operation_surface_mapping(file_path):
    """Extract operationId -> Surface mappings from OpenAPI file."""
    with open(file_path, 'r', encoding='utf-8') as f:
        content = f.read()
    
    # Find all operations with their surfaces
    mappings = []
    
    # Split by operationId
    operations = re.split(r'operationId:\s+(\S+)', content)[1:]  # Skip first empty
    
    for i in range(0, len(operations), 2):
        if i + 1 < len(operations):
            op_id = operations[i].strip()
            op_content = operations[i + 1]
            
            # Extract Surface from description
            surface_match = re.search(r'Surface:\s+([^\n]+)', op_content)
            if surface_match:
                surfaces_str = surface_match.group(1).strip()
                # Split by comma for multiple surfaces
                surfaces = [s.strip() for s in surfaces_str.split(',')]
                
                for surface in surfaces:
                    mappings.append({
                        'operation_id': op_id,
                        'surface': surface
                    })
    
    return mappings

def surface_to_screen_id(surface):
    """Convert surface string to screen_id."""
    return surface.replace(':', '_').replace('/', '_').replace('-', '_')

def main():
    print("Extracting operation-surface mappings from external OpenAPI...")
    mappings = extract_operation_surface_mapping('ززززززززززززززززززززززOpenAPI.yaml')
    
    print(f"Found {len(mappings)} operation-surface mappings\n")
    
    # Read existing trace links
    existing_traces = set()
    try:
        with open('contracts/trace/Master_TRACEABILITY.csv', 'r', encoding='utf-8') as f:
            reader = csv.DictReader(f)
            for row in reader:
                if row.get('OperationId') and row.get('ScreenId'):
                    existing_traces.add((row['OperationId'], row['ScreenId']))
    except Exception as e:
        print(f"Note: Could not read existing traces: {e}")
    
    print(f"Existing trace links: {len(existing_traces)}")
    
    # Generate new trace links
    new_traces = []
    for mapping in mappings:
        op_id = mapping['operation_id']
        surface = mapping['surface']
        screen_id = surface_to_screen_id(surface)
        
        if (op_id, screen_id) not in existing_traces:
            # Parse surface for additional info
            surface_type = surface.split(':')[0] if ':' in surface else surface
            
            new_traces.append({
                'SourceFile': 'External_OpenAPI_Intake',
                'SourceType': 'OpenAPI',
                'Surface': surface,
                'ScreenId': screen_id,
                'OperationId': op_id,
                'Method': '',
                'Path': '',
                'Interaction': '',
                'surfaceId': surface_type.upper()
            })
    
    print(f"New trace links to add: {len(new_traces)}\n")
    
    if new_traces:
        # Append to Master_TRACEABILITY.csv
        with open('contracts/trace/Master_TRACEABILITY.csv', 'a', encoding='utf-8', newline='') as f:
            # Check if file has header
            f.seek(0, 2)  # Go to end
            file_size = f.tell()
            
            writer = csv.DictWriter(f, fieldnames=[
                'SourceFile', 'SourceType', 'Surface', 'ScreenId', 'OperationId',
                'Method', 'Path', 'Interaction', 'surfaceId'
            ], quoting=csv.QUOTE_ALL)
            
            # Write header if file is empty
            if file_size == 0:
                writer.writeheader()
            
            for trace in new_traces:
                writer.writerow(trace)
        
        print(f"✓ Added {len(new_traces)} new trace links to Master_TRACEABILITY.csv")
        
        # Show first 10
        print("\nFirst 10 new trace links:")
        for i, trace in enumerate(new_traces[:10], 1):
            print(f"  {i}. {trace['OperationId']} -> {trace['ScreenId']}")
    else:
        print("No new trace links to add - all mappings already in catalog")

if __name__ == '__main__':
    main()

