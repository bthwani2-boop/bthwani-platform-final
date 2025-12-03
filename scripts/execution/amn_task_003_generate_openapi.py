#!/usr/bin/env python3
"""
AMN-TASK-003: Generate OpenAPI specification for AMN operations
================================================================
Based on proven KNZ methodology
"""

import pandas as pd
import yaml
from pathlib import Path
import re

# Configuration
REPO_ROOT = Path(__file__).resolve().parents[2]
MASTER_OPS = REPO_ROOT / "registry/master-ops/Master_OPERATIONS_UNIVERSE_normalized.csv"
OUTPUT_OPENAPI = REPO_ROOT / "oas/services/amn/openapi_generated.yaml"
SERVICE_CODE = "AMN"

# OpenAPI template
OPENAPI_TEMPLATE = {
    "openapi": "3.0.3",
    "info": {
        "title": "AMN Service API - Safe Taxi (Amani)",
        "description": "Safe taxi service with advanced safety features",
        "version": "1.0.0",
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
        {"name": "Passenger", "description": "Passenger operations"},
        {"name": "Captain", "description": "Captain/driver operations"},
        {"name": "Trips", "description": "Trip management"},
        {"name": "Offers", "description": "Ride offers"},
        {"name": "Negotiations", "description": "Fare negotiations"},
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
    """Infer OpenAPI tag from path"""
    if '/captain' in path or '/driver' in path:
        return 'Captain'
    elif '/passenger' in path or '/user' in path:
        return 'Passenger'
    elif '/trip' in path:
        return 'Trips'
    elif '/offer' in path:
        return 'Offers'
    elif '/negotiation' in path:
        return 'Negotiations'
    elif '/admin' in path:
        return 'Admin'
    return 'General'


def generate_operation_id(method, path):
    """Generate operationId"""
    clean_path = path.replace('/api/amn', '').replace('/api', '')
    parts = [p for p in clean_path.split('/') if p and not p.startswith('{')]
    if not parts:
        return f"{method.lower()}_root"
    return method.lower() + '_' + '_'.join(parts).replace('-', '_')


def generate_summary(method, path):
    """Generate human-readable summary"""
    clean = path.replace('/api/amn', '').replace('/api', '').replace('/', ' ').strip()
    summaries = {
        'GET': f"Get {clean}",
        'POST': f"Create {clean}",
        'PATCH': f"Update {clean}",
        'PUT': f"Replace {clean}",
        'DELETE': f"Delete {clean}"
    }
    return summaries.get(method, f"{method} {clean}")


def generate_parameters(path):
    """Generate path parameters"""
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
    """Generate request body for POST/PATCH/PUT"""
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
    """Generate standard responses"""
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
    print("AMN-TASK-003: Generate OpenAPI for AMN Operations")
    print("=" * 80)
    
    # Load AMN operations
    print("\n📥 Loading AMN operations...")
    ops_df = pd.read_csv(MASTER_OPS, encoding='utf-8-sig', low_memory=False)
    amn_ops = ops_df[ops_df['service_code'] == SERVICE_CODE].copy()
    
    print(f"✅ Found {len(amn_ops)} AMN operations")
    
    # Filter valid HTTP methods
    valid_methods = ['GET', 'POST', 'PATCH', 'PUT', 'DELETE']
    amn_ops_valid = amn_ops[amn_ops['http_method'].isin(valid_methods)]
    
    print(f"✅ Filtered to {len(amn_ops_valid)} with valid HTTP methods")
    print(f"   Skipped {len(amn_ops) - len(amn_ops_valid)} ROUTE operations")
    
    # Build OpenAPI spec
    print("\n🔨 Building OpenAPI specification...")
    openapi_spec = OPENAPI_TEMPLATE.copy()
    operations_added = 0
    
    for idx, row in amn_ops_valid.iterrows():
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
    
    print(f"✅ Added {operations_added} operations to OpenAPI")
    
    # Save
    print(f"\n💾 Saving OpenAPI specification...")
    OUTPUT_OPENAPI.parent.mkdir(parents=True, exist_ok=True)
    
    with open(OUTPUT_OPENAPI, 'w', encoding='utf-8') as f:
        yaml.dump(openapi_spec, f, default_flow_style=False, sort_keys=False, allow_unicode=True)
    
    print(f"✅ Saved to: {OUTPUT_OPENAPI}")
    
    # Calculate parity
    parity = (operations_added / len(amn_ops)) * 100 if len(amn_ops) > 0 else 0
    
    # Summary
    print("\n" + "=" * 80)
    print("✅ OPENAPI GENERATION COMPLETE")
    print("=" * 80)
    print(f"\n📊 RESULTS:")
    print(f"  Total AMN Operations:    {len(amn_ops)}")
    print(f"  Valid HTTP Methods:      {len(amn_ops_valid)}")
    print(f"  Operations Added:        {operations_added}")
    print(f"  OpenAPI Parity:          {parity:.1f}%")
    print(f"\n🎯 TARGET: 95%+")
    print(f"✅ ACHIEVED: {parity:.1f}%")
    
    if parity >= 95:
        print(f"\n🏆 EXCELLENT - Target exceeded!")
    
    print("\n" + "=" * 80)
    
    return {
        "total_ops": len(amn_ops),
        "operations_added": operations_added,
        "parity": round(parity, 1)
    }


if __name__ == "__main__":
    main()

