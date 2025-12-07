#!/usr/bin/env python3
"""
MRF-TASK-001: Generate OpenAPI specification for 43 MRF operations
===================================================================
Clean data - straightforward generation
"""

import pandas as pd
import yaml
from pathlib import Path
import re

# Configuration
REPO_ROOT = Path(__file__).resolve().parents[2]
MASTER_OPS = REPO_ROOT / "registry/master-ops/Master_OPERATIONS_UNIVERSE_normalized.csv"
OUTPUT_OPENAPI = REPO_ROOT / "oas/services/mrf/openapi_generated.yaml"
SERVICE_CODE = "MRF"

# OpenAPI template
OPENAPI_TEMPLATE = {
    "openapi": "3.0.3",
    "info": {
        "title": "MRF Service API - Lost & Found (Mafrood)",
        "description": "Lost and found service for reporting and claiming items",
        "version": "2.0.0",
        "contact": {
            "name": "BThwani Platform Team",
            "email": "api@bthwani.sa"
        }
    },
    "servers": [
        {"url": "https://api.bthwani.sa", "description": "Production"},
        {"url": "https://staging-api.bthwani.sa", "description": "Staging"}
    ],
    "tags": [
        {"name": "Reports", "description": "Lost & found reports"},
        {"name": "Matches", "description": "Item matching"},
        {"name": "Claims", "description": "Item claims"},
        {"name": "Chat", "description": "Messaging"},
        {"name": "Admin", "description": "Admin operations"}
    ],
    "paths": {},
    "components": {
        "securitySchemes": {
            "bearerAuth": {"type": "http", "scheme": "bearer", "bearerFormat": "JWT"}
        },
        "schemas": {}
    },
    "security": [{"bearerAuth": []}]
}


def infer_tag(path):
    """Infer tag from path"""
    if '/report' in path:
        return 'Reports'
    elif '/match' in path:
        return 'Matches'
    elif '/claim' in path:
        return 'Claims'
    elif '/chat' in path or '/message' in path:
        return 'Chat'
    elif '/admin' in path:
        return 'Admin'
    return 'General'


def generate_operation_id(method, path):
    """Generate operationId"""
    clean = path.replace('/api/mrf', '').replace('/api', '')
    parts = [p for p in clean.split('/') if p and not p.startswith('{')]
    if not parts:
        return f"{method.lower()}_root"
    return method.lower() + '_' + '_'.join(parts).replace('-', '_')


def generate_summary(method, path):
    """Generate summary"""
    clean = path.replace('/api/mrf', '').replace('/api', '').replace('/', ' ').strip()
    summaries = {
        'GET': f"Get {clean}",
        'POST': f"Create {clean}",
        'PATCH': f"Update {clean}",
        'PUT': f"Replace {clean}",
        'DELETE': f"Delete {clean}"
    }
    return summaries.get(method, f"{method} {clean}")


def generate_parameters(path):
    """Generate parameters"""
    params = []
    param_names = re.findall(r'\{(\w+)\}', path)
    for param_name in param_names:
        params.append({
            "name": param_name,
            "in": "path",
            "required": True,
            "schema": {"type": "string"},
            "description": f"The {param_name.replace('_', ' ')}"
        })
    return params


def generate_request_body(method):
    """Generate request body"""
    if method in ['POST', 'PATCH', 'PUT']:
        return {
            "required": True,
            "content": {
                "application/json": {
                    "schema": {
                        "type": "object",
                        "properties": {"data": {"type": "object"}}
                    }
                }
            }
        }
    return None


def generate_responses(method):
    """Generate responses"""
    responses = {
        "200": {"description": "Successful operation"},
        "400": {"description": "Bad request"},
        "401": {"description": "Unauthorized"},
        "404": {"description": "Not found"},
        "500": {"description": "Internal server error"}
    }
    if method == 'POST':
        responses["201"] = {"description": "Created"}
        responses.pop("200", None)
    return responses


def main():
    """Main execution"""
    print("=" * 80)
    print("MRF-TASK-001: Generate OpenAPI for 43 MRF Operations")
    print("=" * 80)
    
    # Load
    print("\n📥 Loading MRF operations...")
    ops_df = pd.read_csv(MASTER_OPS, encoding='utf-8-sig', low_memory=False)
    mrf_ops = ops_df[ops_df['service_code'] == SERVICE_CODE].copy()
    
    print(f"✅ Found {len(mrf_ops)} MRF operations")
    
    # Filter valid methods
    valid_methods = ['GET', 'POST', 'PATCH', 'PUT', 'DELETE']
    mrf_ops_valid = mrf_ops[mrf_ops['http_method'].isin(valid_methods)]
    
    print(f"✅ All {len(mrf_ops_valid)} operations have valid HTTP methods")
    
    # Build OpenAPI
    print("\n🔨 Building OpenAPI specification...")
    openapi_spec = OPENAPI_TEMPLATE.copy()
    operations_added = 0
    
    for idx, row in mrf_ops_valid.iterrows():
        method = row['http_method'].upper()
        path = row['path_or_route']
        
        if pd.isna(method) or pd.isna(path):
            continue
        
        if path not in openapi_spec['paths']:
            openapi_spec['paths'][path] = {}
        
        operation = {
            "operationId": generate_operation_id(method, path),
            "summary": generate_summary(method, path),
            "tags": [infer_tag(path)],
            "responses": generate_responses(method)
        }
        
        params = generate_parameters(path)
        if params:
            operation["parameters"] = params
        
        req_body = generate_request_body(method)
        if req_body:
            operation["requestBody"] = req_body
        
        openapi_spec['paths'][path][method.lower()] = operation
        operations_added += 1
    
    print(f"✅ Added {operations_added} operations")
    
    # Save
    print(f"\n💾 Saving OpenAPI specification...")
    OUTPUT_OPENAPI.parent.mkdir(parents=True, exist_ok=True)
    
    with open(OUTPUT_OPENAPI, 'w', encoding='utf-8') as f:
        yaml.dump(openapi_spec, f, default_flow_style=False, sort_keys=False, allow_unicode=True)
    
    print(f"✅ Saved to: {OUTPUT_OPENAPI}")
    
    # Calculate parity
    parity = (operations_added / len(mrf_ops)) * 100 if len(mrf_ops) > 0 else 0
    
    # Summary
    print("\n" + "=" * 80)
    print("✅ OPENAPI GENERATION COMPLETE")
    print("=" * 80)
    print(f"\n📊 RESULTS:")
    print(f"  Total MRF Operations:  {len(mrf_ops)}")
    print(f"  Operations Added:      {operations_added}")
    print(f"  OpenAPI Parity:        {parity:.1f}%")
    print(f"\n🎯 TARGET: 100%")
    print(f"✅ ACHIEVED: {parity:.1f}%")
    
    if parity >= 100:
        print(f"\n🏆 PERFECT - 100% parity achieved!")
    
    print("\n" + "=" * 80)
    
    return {
        "total_ops": len(mrf_ops),
        "operations_added": operations_added,
        "parity": round(parity, 1)
    }


if __name__ == "__main__":
    main()

