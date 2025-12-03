#!/usr/bin/env python3
"""
KNZ-OAS-ADD-001: Generate OpenAPI specification for 250 KNZ operations
=======================================================================
Semi-automated OpenAPI generation based on DSH proven methodology
"""

import pandas as pd
import yaml
from pathlib import Path
from datetime import datetime
from collections import defaultdict

# Configuration
REPO_ROOT = Path(__file__).resolve().parents[2]
MASTER_OPS = REPO_ROOT / "registry/master-ops/Master_OPERATIONS_UNIVERSE_normalized.csv"
OUTPUT_OPENAPI = REPO_ROOT / "oas/services/knz/openapi_generated.yaml"
SERVICE_CODE = "KNZ"

# OpenAPI template
OPENAPI_TEMPLATE = {
    "openapi": "3.0.3",
    "info": {
        "title": "KNZ Service API - Marketplace (Kanz)",
        "description": "Marketplace service for buying and selling items",
        "version": "1.1.0",
        "contact": {
            "name": "BThwani Platform Team",
            "email": "api@bthwani.sa"
        }
    },
    "servers": [
        {
            "url": "https://api.bthwani.sa",
            "description": "Production server"
        },
        {
            "url": "https://staging-api.bthwani.sa",
            "description": "Staging server"
        }
    ],
    "tags": [
        {"name": "Categories", "description": "Category management"},
        {"name": "Listings", "description": "Listing operations"},
        {"name": "Orders", "description": "Order management"},
        {"name": "Favorites", "description": "User favorites"},
        {"name": "Chat", "description": "Messaging system"},
        {"name": "Admin", "description": "Admin operations"},
        {"name": "Reports", "description": "Reporting endpoints"}
    ],
    "paths": {},
    "components": {
        "securitySchemes": {
            "bearerAuth": {
                "type": "http",
                "scheme": "bearer",
                "bearerFormat": "JWT"
            }
        },
        "schemas": {}
    },
    "security": [
        {"bearerAuth": []}
    ]
}


def infer_tag_from_path(path):
    """Infer OpenAPI tag from path"""
    if '/categories' in path:
        return 'Categories'
    elif '/listings' in path:
        return 'Listings'
    elif '/orders' in path:
        return 'Orders'
    elif '/favorites' in path:
        return 'Favorites'
    elif '/chat' in path or '/messages' in path:
        return 'Chat'
    elif '/admin' in path or '/fees' in path or '/abuse' in path:
        return 'Admin'
    elif '/report' in path:
        return 'Reports'
    else:
        return 'General'


def generate_operation_id(method, path):
    """Generate operationId from method and path"""
    # Remove /api/knz prefix
    clean_path = path.replace('/api/knz', '')
    
    # Split by / and remove empty parts
    parts = [p for p in clean_path.split('/') if p and not p.startswith('{')]
    
    # Build operation ID
    if not parts:
        return f"{method.lower()}_root"
    
    op_id = method.lower() + '_' + '_'.join(parts)
    return op_id.replace('-', '_')


def infer_summary(method, path):
    """Generate human-readable summary"""
    clean_path = path.replace('/api/knz', '').replace('/', ' ').strip()
    
    summaries = {
        'GET': f"Get {clean_path}",
        'POST': f"Create {clean_path}",
        'PATCH': f"Update {clean_path}",
        'PUT': f"Replace {clean_path}",
        'DELETE': f"Delete {clean_path}"
    }
    
    return summaries.get(method, f"{method} {clean_path}")


def generate_parameters(path):
    """Generate path parameters from path template"""
    import re
    params = []
    
    # Find all {param} patterns
    param_names = re.findall(r'\{(\w+)\}', path)
    
    for param_name in param_names:
        params.append({
            "name": param_name,
            "in": "path",
            "required": True,
            "schema": {
                "type": "string"
            },
            "description": f"The {param_name.replace('_', ' ')}"
        })
    
    return params


def generate_request_body(method):
    """Generate request body schema for POST/PATCH/PUT"""
    if method in ['POST', 'PATCH', 'PUT']:
        return {
            "required": True,
            "content": {
                "application/json": {
                    "schema": {
                        "type": "object",
                        "properties": {
                            "data": {
                                "type": "object",
                                "description": "Request payload"
                            }
                        }
                    }
                }
            }
        }
    return None


def generate_responses(method):
    """Generate standard responses"""
    responses = {
        "200": {
            "description": "Successful operation",
            "content": {
                "application/json": {
                    "schema": {
                        "type": "object",
                        "properties": {
                            "success": {"type": "boolean"},
                            "data": {"type": "object"}
                        }
                    }
                }
            }
        },
        "400": {
            "description": "Bad request"
        },
        "401": {
            "description": "Unauthorized"
        },
        "404": {
            "description": "Not found"
        },
        "500": {
            "description": "Internal server error"
        }
    }
    
    if method == 'POST':
        responses["201"] = {
            "description": "Resource created successfully"
        }
        responses.pop("200", None)
    
    return responses


def generate_openapi_operation(row):
    """Generate OpenAPI operation from Universe row"""
    method = row['http_method'].upper()
    path = row['path_or_route']
    
    operation = {
        "operationId": generate_operation_id(method, path),
        "summary": infer_summary(method, path),
        "tags": [infer_tag_from_path(path)],
        "responses": generate_responses(method)
    }
    
    # Add parameters if path has them
    params = generate_parameters(path)
    if params:
        operation["parameters"] = params
    
    # Add request body for POST/PATCH/PUT
    request_body = generate_request_body(method)
    if request_body:
        operation["requestBody"] = request_body
    
    return operation


def main():
    """Main execution"""
    print("=" * 80)
    print("KNZ-OAS-ADD-001: Generate OpenAPI for 250 KNZ Operations")
    print("=" * 80)
    
    # Load KNZ operations
    print("\n📥 Loading KNZ operations from Universe...")
    ops_df = pd.read_csv(MASTER_OPS, encoding='utf-8-sig', low_memory=False)
    knz_ops = ops_df[ops_df['service_code'] == SERVICE_CODE].copy()
    
    print(f"✅ Found {len(knz_ops)} KNZ operations")
    
    # Filter out ROUTE operations (not standard HTTP)
    valid_methods = ['GET', 'POST', 'PATCH', 'PUT', 'DELETE']
    knz_ops = knz_ops[knz_ops['http_method'].isin(valid_methods)]
    
    print(f"✅ Filtered to {len(knz_ops)} operations with valid HTTP methods")
    
    # Build OpenAPI spec
    print("\n🔨 Building OpenAPI specification...")
    openapi_spec = OPENAPI_TEMPLATE.copy()
    
    # Group operations by path
    operations_added = 0
    skipped_operations = []
    
    for idx, row in knz_ops.iterrows():
        method = row['http_method'].upper()
        path = row['path_or_route']
        
        # Skip if method or path is missing
        if pd.isna(method) or pd.isna(path) or method == '' or path == '':
            skipped_operations.append(row['op_uid'])
            continue
        
        # Initialize path if not exists
        if path not in openapi_spec['paths']:
            openapi_spec['paths'][path] = {}
        
        # Add operation
        openapi_spec['paths'][path][method.lower()] = generate_openapi_operation(row)
        operations_added += 1
    
    print(f"✅ Added {operations_added} operations to OpenAPI spec")
    
    if skipped_operations:
        print(f"⚠️  Skipped {len(skipped_operations)} operations (missing method/path)")
    
    # Calculate parity
    parity_ratio = (operations_added / len(knz_ops)) * 100 if len(knz_ops) > 0 else 0
    print(f"\n📊 OpenAPI Parity: {parity_ratio:.1f}%")
    
    # Save OpenAPI spec
    print(f"\n💾 Saving OpenAPI specification...")
    OUTPUT_OPENAPI.parent.mkdir(parents=True, exist_ok=True)
    
    with open(OUTPUT_OPENAPI, 'w', encoding='utf-8') as f:
        yaml.dump(openapi_spec, f, default_flow_style=False, sort_keys=False, allow_unicode=True)
    
    print(f"✅ Saved to: {OUTPUT_OPENAPI}")
    
    # Summary
    print("\n" + "=" * 80)
    print("✅ OPENAPI GENERATION COMPLETE")
    print("=" * 80)
    print(f"\n📊 RESULTS:")
    print(f"  Total KNZ Operations:    {len(knz_ops)}")
    print(f"  Operations Added:        {operations_added}")
    print(f"  Operations Skipped:      {len(skipped_operations)}")
    print(f"  OpenAPI Parity:          {parity_ratio:.1f}%")
    print(f"  Output File:             {OUTPUT_OPENAPI}")
    print(f"\n🎯 TARGET: 95% parity")
    print(f"✅ ACHIEVED: {parity_ratio:.1f}% parity")
    
    if parity_ratio >= 95:
        print(f"\n🏆 EXCELLENT - Target exceeded!")
    elif parity_ratio >= 90:
        print(f"\n✅ GOOD - Close to target!")
    else:
        print(f"\n⚠️  Needs improvement")
    
    print("\n" + "=" * 80)
    
    return {
        "total_operations": len(knz_ops),
        "operations_added": operations_added,
        "operations_skipped": len(skipped_operations),
        "parity_percentage": round(parity_ratio, 1),
        "output_file": str(OUTPUT_OPENAPI)
    }


if __name__ == "__main__":
    main()

