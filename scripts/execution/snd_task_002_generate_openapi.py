#!/usr/bin/env python3
"""
SND Task 002: Generate OpenAPI and Update Master_OAS
====================================================
Extract SND operations from Universe and add to Master_OAS_OPERATIONS.csv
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
SND_OPENAPI_GENERATED = REPO_ROOT / "oas/services/snd/openapi_generated.yaml"
SERVICE_CODE = "SND"


def extract_snd_operations():
    """Extract SND operations from Universe"""
    print("\n📥 Loading Universe operations...")
    df = pd.read_csv(MASTER_OPS, encoding='utf-8-sig', low_memory=False)
    
    # Filter SND operations
    snd_ops = df[df['service_code'] == SERVICE_CODE].copy()
    print(f"✅ Found {len(snd_ops)} SND operations")
    
    return snd_ops


def generate_openapi_yaml(snd_ops):
    """Generate OpenAPI YAML from operations"""
    print("\n📝 Generating OpenAPI specification...")
    
    # Group by path
    paths_dict = defaultdict(dict)
    
    for _, op in snd_ops.iterrows():
        path = op['path_or_route']
        method = op['http_method'].lower() if pd.notna(op['http_method']) else 'get'
        op_uid = op['op_uid']
        surface = op['surface_id'] if pd.notna(op['surface_id']) else 'USER'
        
        # Create operation ID
        operation_id = op_uid.replace(':', '_').replace('/', '_').replace('{', '').replace('}', '').replace('(', '').replace(')', '')
        
        # Determine tag based on surface
        tag_map = {
            'DASH-ADMIN': 'DASH-ADMIN',
            'DASH-SUPPORT': 'DASH-SUPPORT',
            'APP-PARTNER': 'APP-PARTNER',
            'APP-CAPTAIN': 'APP-CAPTAIN',
            'APP-USER': 'APP-USER'
        }
        tag = tag_map.get(surface, 'APP-USER')
        
        # Create operation object
        operation = {
            'operationId': operation_id,
            'summary': f"{method.upper()} {path}",
            'description': f"SND operation: {op_uid}",
            'tags': [tag],
            'responses': {
                '200': {
                    'description': 'Successful response',
                    'content': {
                        'application/json': {
                            'schema': {'type': 'object'}
                        }
                    }
                }
            },
            'security': [{'bearerAuth': []}]
        }
        
        # Add request body for POST/PATCH
        if method in ['post', 'patch', 'put']:
            operation['requestBody'] = {
                'required': True,
                'content': {
                    'application/json': {
                        'schema': {'type': 'object'}
                    }
                }
            }
        
        paths_dict[path][method] = operation
    
    # Create OpenAPI structure
    openapi_spec = {
        'openapi': '3.0.3',
        'info': {
            'title': 'BThwani SND Service API (Generated)',
            'version': datetime.now().strftime('%Y-%m-%d'),
            'description': 'Auto-generated OpenAPI specification for SND service operations'
        },
        'servers': [
            {'url': 'https://api.bthwani.com', 'description': 'Production'},
            {'url': 'https://api-stage.bthwani.com', 'description': 'Staging'},
            {'url': 'https://api-dev.bthwani.com', 'description': 'Development'}
        ],
        'tags': [
            {'name': 'APP-USER', 'description': 'User-facing endpoints'},
            {'name': 'APP-PARTNER', 'description': 'Provider endpoints'},
            {'name': 'APP-CAPTAIN', 'description': 'Captain endpoints (deprecated)'},
            {'name': 'DASH-ADMIN', 'description': 'Admin dashboard endpoints'},
            {'name': 'DASH-SUPPORT', 'description': 'Support console endpoints'}
        ],
        'paths': dict(paths_dict),
        'components': {
            'securitySchemes': {
                'bearerAuth': {
                    'type': 'http',
                    'scheme': 'bearer',
                    'bearerFormat': 'JWT'
                }
            }
        }
    }
    
    # Save to file
    SND_OPENAPI_GENERATED.parent.mkdir(parents=True, exist_ok=True)
    with open(SND_OPENAPI_GENERATED, 'w', encoding='utf-8') as f:
        yaml.dump(openapi_spec, f, default_flow_style=False, allow_unicode=True, sort_keys=False)
    
    print(f"✅ Generated: {SND_OPENAPI_GENERATED.relative_to(REPO_ROOT)}")
    print(f"   Paths: {len(paths_dict)}")
    print(f"   Operations: {len(snd_ops)}")
    
    return openapi_spec


def update_master_oas(snd_ops):
    """Update Master_OAS_OPERATIONS.csv with SND operations"""
    print("\n📝 Updating Master_OAS_OPERATIONS.csv...")
    
    # Load existing OAS operations
    if MASTER_OAS.exists():
        oas_df = pd.read_csv(MASTER_OAS, encoding='utf-8-sig', low_memory=False)
        print(f"✅ Loaded {len(oas_df)} existing OAS operations")
        
        # Remove existing SND operations (if any)
        service_col = 'service_code' if 'service_code' in oas_df.columns else 'service'
        if service_col in oas_df.columns:
            oas_df = oas_df[oas_df[service_col] != SERVICE_CODE]
            print(f"   Removed existing SND operations")
    else:
        oas_df = pd.DataFrame(columns=[
            'operation_id', 'method', 'path', 'service_code', 'surface_id',
            'summary', 'description', 'tags', 'deprecated'
        ])
        print(f"✅ Created new Master_OAS_OPERATIONS.csv")
    
    # Prepare new SND operations
    new_ops = []
    for _, op in snd_ops.iterrows():
        op_uid = op['op_uid']
        operation_id = op_uid.replace(':', '_').replace('/', '_').replace('{', '').replace('}', '').replace('(', '').replace(')', '')
        
        new_op = {
            'operation_id': operation_id,
            'method': op['http_method'],
            'path': op['path_or_route'],
            'service_code': SERVICE_CODE,
            'surface_id': op['surface_id'] if pd.notna(op['surface_id']) else 'USER',
            'summary': f"{op['http_method']} {op['path_or_route']}",
            'description': f"SND operation: {op_uid}",
            'tags': '',
            'deprecated': False
        }
        new_ops.append(new_op)
    
    # Add new operations
    new_ops_df = pd.DataFrame(new_ops)
    oas_df = pd.concat([oas_df, new_ops_df], ignore_index=True)
    
    # Save
    oas_df.to_csv(MASTER_OAS, index=False, encoding='utf-8-sig')
    print(f"✅ Updated: {MASTER_OAS.relative_to(REPO_ROOT)}")
    print(f"   Total operations: {len(oas_df)}")
    print(f"   SND operations: {len(new_ops_df)}")
    
    return len(new_ops_df)


def main():
    """Main execution"""
    print("="*80)
    print("SND TASK 002: Generate OpenAPI and Update Master_OAS")
    print("="*80)
    
    # Step 1: Extract SND operations
    snd_ops = extract_snd_operations()
    
    # Step 2: Generate OpenAPI YAML
    openapi_spec = generate_openapi_yaml(snd_ops)
    
    # Step 3: Update Master_OAS_OPERATIONS.csv
    count = update_master_oas(snd_ops)
    
    # Verification
    print("\n✅ Verification:")
    oas_df = pd.read_csv(MASTER_OAS, encoding='utf-8-sig', low_memory=False)
    service_col = 'service_code' if 'service_code' in oas_df.columns else 'service'
    snd_in_oas = len(oas_df[oas_df[service_col] == SERVICE_CODE]) if service_col in oas_df.columns else 0
    
    print(f"  Universe SND operations: {len(snd_ops)}")
    print(f"  OAS SND operations: {snd_in_oas}")
    print(f"  Parity: {snd_in_oas / len(snd_ops) * 100:.1f}%")
    
    if snd_in_oas == len(snd_ops):
        print("\n🏆 SUCCESS - 100% OpenAPI parity achieved!")
    else:
        print("\n⚠️  WARNING - Parity not complete")
    
    print("\n" + "="*80)
    print(f"Task 002 Complete!")
    print(f"Generated: {SND_OPENAPI_GENERATED.relative_to(REPO_ROOT)}")
    print(f"Updated: {MASTER_OAS.relative_to(REPO_ROOT)}")
    print(f"SND Operations in OAS: {snd_in_oas}")
    print("="*80)


if __name__ == "__main__":
    main()

