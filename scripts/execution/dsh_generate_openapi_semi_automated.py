#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
DSH: Semi-Automated OpenAPI Generation
=======================================

Generate OpenAPI spec for all 411 DSH operations
Using Master_OPERATIONS as source of truth
"""

import pandas as pd
import json
import yaml
import sys
from datetime import datetime
from collections import defaultdict

if sys.stdout.encoding != 'utf-8':
    sys.stdout.reconfigure(encoding='utf-8')

print("=" * 80)
print("🏗️  DSH: Semi-Automated OpenAPI Generation")
print("=" * 80)
print(f"⏰ Started at: {datetime.now().isoformat()}")
print()

# Load DSH operations
ops_df = pd.read_csv('registry/master-ops/Master_OPERATIONS_UNIVERSE_normalized.csv', encoding='utf-8-sig')
dsh_ops = ops_df[ops_df['service_code'] == 'DSH']

print(f"📊 Initial Analysis:")
print(f"  • Total DSH operations: {len(dsh_ops)}")
print()

# Group by surface
surface_groups = dsh_ops.groupby('surface_id')

print(f"  By Surface:")
for surface, group in surface_groups:
    print(f"    • {surface}: {len(group)} ops")
print()

# Create OpenAPI structure
openapi_spec = {
    'openapi': '3.0.0',
    'info': {
        'title': 'DSH (Delivery & Services Hub) API',
        'version': '1.0.0',
        'description': 'Auto-generated OpenAPI specification for DSH service',
        'contact': {
            'name': 'BThwani Platform',
        }
    },
    'servers': [
        {
            'url': 'https://api.bthwani.com',
            'description': 'Production server'
        }
    ],
    'paths': {},
    'components': {
        'schemas': {},
        'securitySchemes': {
            'bearerAuth': {
                'type': 'http',
                'scheme': 'bearer',
                'bearerFormat': 'JWT'
            }
        }
    },
    'security': [
        {'bearerAuth': []}
    ]
}

print(f"🔧 Generating OpenAPI paths...")
print()

paths_created = 0
methods_map = {
    'GET': 'get',
    'POST': 'post',
    'PUT': 'put',
    'PATCH': 'patch',
    'DELETE': 'delete',
}

# Process each operation
for idx, op in dsh_ops.iterrows():
    path = op.get('path_or_route')
    method = op.get('http_method')
    
    if pd.isna(path) or pd.isna(method) or method == 'ROUTE':
        continue
    
    # Normalize path
    path = str(path).strip()
    if not path.startswith('/'):
        path = '/' + path
    
    # Get HTTP method in lowercase
    http_method = methods_map.get(method.upper())
    if not http_method:
        continue
    
    # Create path if not exists
    if path not in openapi_spec['paths']:
        openapi_spec['paths'][path] = {}
    
    # Extract parameters from path
    parameters = []
    if ':' in path:
        # Path parameters
        import re
        param_matches = re.findall(r':(\w+)', path)
        for param_name in param_matches:
            parameters.append({
                'name': param_name,
                'in': 'path',
                'required': True,
                'schema': {'type': 'string'},
                'description': f'{param_name} identifier'
            })
    
    # Create operation
    operation = {
        'summary': f'{method} {path}',
        'description': f'Operation: {op.get("op_uid", "N/A")}',
        'operationId': op.get('op_uid', '').replace(':', '_').replace('/', '_'),
        'tags': [op.get('surface_id', 'DSH')],
        'responses': {
            '200': {
                'description': 'Successful response',
                'content': {
                    'application/json': {
                        'schema': {
                            'type': 'object',
                            'properties': {
                                'success': {'type': 'boolean'},
                                'data': {'type': 'object'}
                            }
                        }
                    }
                }
            },
            '400': {
                'description': 'Bad request'
            },
            '401': {
                'description': 'Unauthorized'
            },
            '404': {
                'description': 'Not found'
            },
            '500': {
                'description': 'Internal server error'
            }
        }
    }
    
    # Add parameters if any
    if len(parameters) > 0:
        operation['parameters'] = parameters
    
    # Add request body for POST/PUT/PATCH
    if method in ['POST', 'PUT', 'PATCH']:
        operation['requestBody'] = {
            'required': True,
            'content': {
                'application/json': {
                    'schema': {
                        'type': 'object',
                        'description': 'Request payload'
                    }
                }
            }
        }
    
    # Add to spec
    openapi_spec['paths'][path][http_method] = operation
    paths_created += 1

print(f"  ✅ Created {paths_created} path operations")
print()

# Save as YAML
output_file = 'oas/services/dsh/openapi_generated.yaml'

# Create directory if not exists
import os
os.makedirs(os.path.dirname(output_file), exist_ok=True)

with open(output_file, 'w', encoding='utf-8') as f:
    yaml.dump(openapi_spec, f, default_flow_style=False, allow_unicode=True, sort_keys=False)

print(f"  ✅ Saved to: {output_file}")
print()

# Statistics
print("=" * 80)
print("📊 GENERATION SUMMARY")
print("=" * 80)
print()
print(f"✅ OpenAPI Spec Generated:")
print(f"  • Total operations: {paths_created}")
print(f"  • Unique paths: {len(openapi_spec['paths'])}")
print(f"  • File: {output_file}")
print()

# Breakdown by method
method_counts = defaultdict(int)
for path_obj in openapi_spec['paths'].values():
    for method in path_obj.keys():
        method_counts[method] += 1

print(f"  By HTTP Method:")
for method, count in sorted(method_counts.items()):
    print(f"    • {method.upper()}: {count} operations")
print()

# Parity calculation
parity_percentage = (paths_created / len(dsh_ops)) * 100 if len(dsh_ops) > 0 else 0

print(f"📊 Parity Status:")
print(f"  • DSH ops in Master: {len(dsh_ops)}")
print(f"  • Operations in OpenAPI: {paths_created}")
print(f"  • Parity ratio: {parity_percentage:.1f}%")
print()

if parity_percentage >= 80:
    print(f"  🏆 Excellent parity achieved!")
elif parity_percentage >= 50:
    print(f"  ✅ Good parity - review and refine")
else:
    print(f"  ⚠️  Low parity - needs investigation")
print()

print("=" * 80)
print("📋 NEXT STEPS")
print("=" * 80)
print()
print(f"  1. Review generated OpenAPI:")
print(f"     {output_file}")
print()
print(f"  2. Refine descriptions and schemas")
print()
print(f"  3. Add proper request/response schemas")
print()
print(f"  4. Validate with OpenAPI tools")
print()
print(f"  5. Move to final location:")
print(f"     oas/services/dsh/openapi.yaml")
print()

results = {
    'timestamp': datetime.now().isoformat(),
    'operations_generated': int(paths_created),
    'unique_paths': len(openapi_spec['paths']),
    'parity_percentage': float(parity_percentage),
    'output_file': output_file,
    'status': 'GENERATED - NEEDS REVIEW',
}

with open('reports/dsh_openapi_generation_results.json', 'w', encoding='utf-8') as f:
    json.dump(results, f, ensure_ascii=False, indent=2)

print(f"💾 Results saved: reports/dsh_openapi_generation_results.json")
print()

print("=" * 80)
print(f"✅ Generation Complete!")
print(f"⏰ Finished at: {datetime.now().isoformat()}")
print("=" * 80)

