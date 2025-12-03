#!/usr/bin/env python3
"""
FIN Task 002: Generate OpenAPI
==============================
Generate OpenAPI for 93 FIN operations
"""

import pandas as pd
import yaml
from pathlib import Path
from datetime import datetime
from collections import defaultdict

# Configuration
REPO_ROOT = Path(__file__).resolve().parents[2]
MASTER_OPS = REPO_ROOT / "registry/master-ops/Master_OPERATIONS_UNIVERSE_normalized.csv"
MASTER_OAS = REPO_ROOT / "registry/master-ops/Master_OAS_OPERATIONS.csv"
FIN_OPENAPI_GENERATED = REPO_ROOT / "oas/services/fin/openapi_generated.yaml"
TARGET_CODE = "FIN"


def main():
    """Generate OpenAPI for FIN"""
    print("="*80)
    print("FIN TASK 002: Generate OpenAPI")
    print("="*80)
    
    # Load
    ops_df = pd.read_csv(MASTER_OPS, encoding='utf-8-sig', low_memory=False)
    oas_df = pd.read_csv(MASTER_OAS, encoding='utf-8-sig', low_memory=False)
    
    fin_ops = ops_df[ops_df['service_code'] == TARGET_CODE].copy()
    
    print(f"\n📊 FIN Operations: {len(fin_ops)}")
    
    # Generate OpenAPI YAML
    print(f"\n📝 Generating OpenAPI...")
    
    paths_dict = defaultdict(dict)
    
    for _, op in fin_ops.iterrows():
        if pd.notna(op['path_or_route']) and pd.notna(op['http_method']):
            path = op['path_or_route']
            method = op['http_method'].lower()
            op_uid = op['op_uid']
            surface = op['surface_id'] if pd.notna(op['surface_id']) else 'USER'
            
            operation_id = op_uid.replace(':', '_').replace('/', '_').replace('{', '').replace('}', '')
            
            tag_map = {
                'DASH-ADMIN': 'DASH-ADMIN',
                'DASH-FIN': 'DASH-FIN',
                'USER': 'APP-USER',
                'ADMIN': 'DASH-ADMIN'
            }
            tag = tag_map.get(surface, 'APP-USER')
            
            operation = {
                'operationId': operation_id,
                'summary': f"{method.upper()} {path}",
                'description': f"FIN operation: {op_uid}",
                'tags': [tag],
                'responses': {
                    '200': {
                        'description': 'Successful response',
                        'content': {'application/json': {'schema': {'type': 'object'}}}
                    }
                },
                'security': [{'bearerAuth': []}]
            }
            
            if method in ['post', 'patch', 'put']:
                operation['requestBody'] = {
                    'required': True,
                    'content': {'application/json': {'schema': {'type': 'object'}}}
                }
            
            paths_dict[path][method] = operation
    
    openapi_spec = {
        'openapi': '3.0.3',
        'info': {
            'title': 'BThwani FIN Service API (Generated)',
            'version': datetime.now().strftime('%Y-%m-%d'),
            'description': 'Auto-generated OpenAPI for FIN Unified Finance service'
        },
        'servers': [
            {'url': 'https://api.bthwani.com', 'description': 'Production'}
        ],
        'paths': dict(paths_dict),
        'components': {
            'securitySchemes': {
                'bearerAuth': {'type': 'http', 'scheme': 'bearer', 'bearerFormat': 'JWT'}
            }
        }
    }
    
    FIN_OPENAPI_GENERATED.parent.mkdir(parents=True, exist_ok=True)
    with open(FIN_OPENAPI_GENERATED, 'w', encoding='utf-8') as f:
        yaml.dump(openapi_spec, f, default_flow_style=False, allow_unicode=True, sort_keys=False)
    
    print(f"✅ Generated: {FIN_OPENAPI_GENERATED.relative_to(REPO_ROOT)}")
    print(f"   Paths: {len(paths_dict)}")
    
    # Update Master_OAS
    print(f"\n📝 Updating Master_OAS...")
    oas_df = oas_df[oas_df['service_code'] != TARGET_CODE]
    
    new_ops = []
    for _, op in fin_ops.iterrows():
        if pd.notna(op['path_or_route']) and pd.notna(op['http_method']):
            new_ops.append({
                'operation_id': op['op_uid'].replace(':', '_').replace('/', '_').replace('{', '').replace('}', ''),
                'method': op['http_method'],
                'path': op['path_or_route'],
                'service_code': TARGET_CODE,
                'surface_id': op['surface_id'],
                'summary': f"{op['http_method']} {op['path_or_route']}",
                'description': f"FIN: {op['op_uid']}"
            })
    
    oas_df = pd.concat([oas_df, pd.DataFrame(new_ops)], ignore_index=True)
    oas_df.to_csv(MASTER_OAS, index=False, encoding='utf-8-sig')
    
    print(f"✅ Updated Master_OAS: {len(new_ops)} FIN operations")
    print("="*80)


if __name__ == "__main__":
    main()

