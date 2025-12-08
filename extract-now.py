#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
استخراج بيانات OpenAPI من المصدر الخارجي
تنفيذ: python extract-now.py
"""
import yaml
import json
import sys
from pathlib import Path
from collections import defaultdict

# تحديد المسارات (يعمل من أي مكان)
script_dir = Path(__file__).parent.absolute()
base = script_dir
source = base / 'ىىىىىىىىىىىىىىىىىىىىىىىىىىى' / 'Master_OpenAPI.yaml'
out = base / 'registry' / 'orchestrator' / 'extracted'

print("=" * 60)
print(" External OpenAPI Data Extraction")
print(" استخراج بيانات OpenAPI من المصدر الخارجي")
print("=" * 60)
print(f"\nSource: {source}")
print(f"Source exists: {source.exists()}")

if not source.exists():
    print(f"\n❌ ERROR: Source file not found: {source}")
    print("Please check the path and try again.")
    sys.exit(1)

# إنشاء المجلدات
dirs = ['operations', 'paths', 'schemas', 'services', 'tags', 'contracts', 'typescript', 'clients', 'docs', 'tests']
for d in dirs:
    (out / d).mkdir(parents=True, exist_ok=True)

# تحميل
print("Loading spec...")
with open(source, 'r', encoding='utf-8') as f:
    spec = yaml.safe_load(f)

print(f"Loaded {len(spec.get('paths', {}))} paths")

# 1. العمليات
print("Extracting operations...")
operations = []
for path, methods in spec.get('paths', {}).items():
    for method, op in methods.items():
        if method.lower() in ['get', 'post', 'put', 'patch', 'delete']:
            operations.append({
                'operationId': op.get('operationId', ''),
                'path': path,
                'method': method.upper(),
                'summary': op.get('summary', ''),
                'description': op.get('description', ''),
                'tags': op.get('tags', []),
                'parameters': op.get('parameters', []),
                'requestBody': op.get('requestBody', {}),
                'responses': op.get('responses', {})
            })

with open(out / 'operations' / 'operations.json', 'w', encoding='utf-8') as f:
    json.dump(operations, f, ensure_ascii=False, indent=2)
print(f"✅ {len(operations)} operations")

# 2. المسارات
print("Extracting paths...")
paths = []
for path, methods in spec.get('paths', {}).items():
    path_methods = [m.upper() for m in methods.keys() if m.lower() in ['get', 'post', 'put', 'patch', 'delete']]
    path_ops = [op.get('operationId', '') for m, op in methods.items() if m.lower() in ['get', 'post', 'put', 'patch', 'delete'] and op.get('operationId')]
    paths.append({
        'path': path,
        'methods': sorted(path_methods),
        'operations': sorted([o for o in path_ops if o])
    })

with open(out / 'paths' / 'paths.json', 'w', encoding='utf-8') as f:
    json.dump(paths, f, ensure_ascii=False, indent=2)
print(f"✅ {len(paths)} paths")

# 3. Schemas
print("Extracting schemas...")
schemas = spec.get('components', {}).get('schemas', {})
with open(out / 'schemas' / 'schemas.json', 'w', encoding='utf-8') as f:
    json.dump(schemas, f, ensure_ascii=False, indent=2)
print(f"✅ {len(schemas)} schemas")

# 4. Service Mapping
print("Extracting service mapping...")
service_map = defaultdict(lambda: {'operations': [], 'paths': []})
for op in operations:
    op_id = op.get('operationId', '')
    if op_id:
        service = op_id.split('_')[0]
        service_map[service]['operations'].append(op_id)
        service_map[service]['paths'].append(op['path'])

for service in service_map:
    service_map[service]['operations'] = sorted(list(set(service_map[service]['operations'])))
    service_map[service]['paths'] = sorted(list(set(service_map[service]['paths'])))

with open(out / 'services' / 'service-mapping.json', 'w', encoding='utf-8') as f:
    json.dump(dict(service_map), f, ensure_ascii=False, indent=2)
print(f"✅ {len(service_map)} services")

# 5. Tags
print("Extracting tags...")
tags = defaultdict(lambda: {'operations': [], 'paths': []})
for op in operations:
    for tag in op.get('tags', []):
        tags[tag]['operations'].append(op['operationId'])
        tags[tag]['paths'].append(op['path'])

for tag in tags:
    tags[tag]['operations'] = sorted(list(set(tags[tag]['operations'])))
    tags[tag]['paths'] = sorted(list(set(tags[tag]['paths'])))

with open(out / 'tags' / 'tags.json', 'w', encoding='utf-8') as f:
    json.dump(dict(tags), f, ensure_ascii=False, indent=2)
print(f"✅ {len(tags)} tags")

# 6. API Contracts
print("Generating API contracts...")
base_spec = {
    'openapi': spec.get('openapi', '3.0.3'),
    'info': spec.get('info', {}),
    'servers': spec.get('servers', []),
    'components': {
        'schemas': {},
        'parameters': spec.get('components', {}).get('parameters', {}),
        'responses': spec.get('components', {}).get('responses', {}),
        'securitySchemes': spec.get('components', {}).get('securitySchemes', {})
    }
}

for service_code, service_data in service_map.items():
    service_spec = yaml.safe_load(yaml.dump(base_spec))
    service_spec['info']['title'] = f'BThwani Platform - {service_code.upper()} Service'
    service_spec['paths'] = {}
    
    service_paths = set(service_data['paths'])
    for path, methods in spec.get('paths', {}).items():
        if path in service_paths:
            service_spec['paths'][path] = methods
    
    # استخراج schemas المستخدمة
    used_schemas = set()
    all_schemas = spec.get('components', {}).get('schemas', {})
    
    for path, methods in service_spec['paths'].items():
        for method, operation in methods.items():
            if method.lower() in ['get', 'post', 'put', 'patch', 'delete']:
                req_body = operation.get('requestBody', {})
                if req_body:
                    content = req_body.get('content', {})
                    for ct, cs in content.items():
                        schema_ref = cs.get('schema', {}).get('$ref', '')
                        if schema_ref:
                            used_schemas.add(schema_ref.split('/')[-1])
                
                for status, response in operation.get('responses', {}).items():
                    content = response.get('content', {})
                    for ct, cs in content.items():
                        schema_ref = cs.get('schema', {}).get('$ref', '')
                        if schema_ref:
                            used_schemas.add(schema_ref.split('/')[-1])
    
    for schema_name in used_schemas:
        if schema_name in all_schemas:
            service_spec['components']['schemas'][schema_name] = all_schemas[schema_name]
    
    with open(out / 'contracts' / f'{service_code}.openapi.yaml', 'w', encoding='utf-8') as f:
        yaml.dump(service_spec, f, allow_unicode=True, sort_keys=False)

print(f"✅ {len(service_map)} contracts")

# 7. TypeScript Types
print("Generating TypeScript types...")
ts_types = ["// Auto-generated TypeScript types\n"]
for schema_name, schema in list(schemas.items())[:100]:
    if schema.get('type') == 'object':
        ts_types.append(f"export interface {schema_name} {{")
        props = schema.get('properties', {})
        required = schema.get('required', [])
        for prop_name, prop_schema in list(props.items())[:20]:
            optional = '?' if prop_name not in required else ''
            prop_type = 'string'
            if prop_schema.get('type') == 'integer' or prop_schema.get('type') == 'number':
                prop_type = 'number'
            elif prop_schema.get('type') == 'boolean':
                prop_type = 'boolean'
            elif prop_schema.get('type') == 'array':
                prop_type = 'any[]'
            ts_types.append(f"  {prop_name}{optional}: {prop_type};")
        ts_types.append("}\n")

with open(out / 'typescript' / 'types.ts', 'w', encoding='utf-8') as f:
    f.write('\n'.join(ts_types))
print("✅ TypeScript types")

# 8. API Clients
print("Generating API clients...")
for service_code, service_data in service_map.items():
    client_lines = [
        f"// Auto-generated API client for {service_code.upper()}",
        "import { httpClient } from '@bthwani/http-core';",
        "",
        f"export class {service_code.upper()}Client {{"
    ]
    
    for op_id in service_data['operations'][:20]:
        op = next((o for o in operations if o['operationId'] == op_id), None)
        if not op:
            continue
        
        method_name = op_id.replace(f"{service_code}_", "").replace("_", "")
        http_method = op['method'].lower()
        path = op['path']
        has_body = http_method in ['post', 'put', 'patch'] and op.get('requestBody')
        
        client_lines.append(f"  async {method_name}({'data: any' if has_body else ''}): Promise<any> {{")
        client_lines.append(f"    return httpClient.{http_method}('{path}'{', data' if has_body else ''});")
        client_lines.append("  }")
        client_lines.append("")
    
    client_lines.append("}")
    
    with open(out / 'clients' / f'{service_code}.client.ts', 'w', encoding='utf-8') as f:
        f.write('\n'.join(client_lines))

print(f"✅ {len(service_map)} clients")

# 9. Documentation
print("Generating documentation...")
for op in operations[:50]:
    op_id = op.get('operationId', '')
    if not op_id:
        continue
    
    doc_lines = [
        f"# {op.get('summary', op_id)}",
        "",
        f"**Operation ID**: `{op_id}`",
        f"**Path**: `{op['method']} {op['path']}`",
        ""
    ]
    
    if op.get('description'):
        doc_lines.extend(["## Description", "", op['description'][:1000], ""])
    
    if op.get('tags'):
        doc_lines.extend(["## Tags", ""])
        doc_lines.extend([f"- `{tag}`" for tag in op['tags']])
        doc_lines.append("")
    
    safe_op_id = op_id.replace('/', '_').replace(':', '_')
    with open(out / 'docs' / f'{safe_op_id}.md', 'w', encoding='utf-8') as f:
        f.write('\n'.join(doc_lines))

print(f"✅ {min(50, len(operations))} docs")

# 10. Test Scenarios
print("Generating test scenarios...")
scenarios = []
for op in operations:
    op_id = op.get('operationId', '')
    if not op_id:
        continue
    
    scenarios.append({
        'operationId': op_id,
        'path': op['path'],
        'method': op['method'],
        'testCases': [{
            'name': f"Test {op_id}",
            'request': {'method': op['method'], 'path': op['path']},
            'expectedStatus': 200 if op['method'] == 'GET' else 201
        }],
        'expectedResponses': {status: resp.get('description', '') for status, resp in op.get('responses', {}).items()}
    })

with open(out / 'tests' / 'scenarios.json', 'w', encoding='utf-8') as f:
    json.dump(scenarios, f, ensure_ascii=False, indent=2)
print(f"✅ {len(scenarios)} scenarios")

print("\n" + "=" * 60)
print("✅ Extraction Complete!")
print("=" * 60)
print(f"\nOutput directory: {out}")
print(f"\nFiles generated:")
print(f"  - Operations: {len(operations)} operations")
print(f"  - Paths: {len(paths)} paths")
print(f"  - Schemas: {len(schemas)} schemas")
print(f"  - Services: {len(service_map)} services")
print(f"  - Tags: {len(tags)} tags")
print(f"  - Contracts: {len(service_map)} contracts")
print(f"  - Clients: {len(service_map)} clients")
print(f"  - Documentation: {min(50, len(operations))} docs")
print(f"  - Test Scenarios: {len(scenarios)} scenarios")
print("\n✅ All data extracted successfully!")
