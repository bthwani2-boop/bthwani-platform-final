#!/usr/bin/env python3
# -*- coding: utf-8 -*-
import yaml
import json
import sys
from pathlib import Path
from collections import defaultdict

try:
    REPO = Path(__file__).parent.parent.parent.parent
    SOURCE = REPO / 'ىىىىىىىىىىىىىىىىىىىىىىىىىىى'
    OUT = REPO / 'registry' / 'orchestrator' / 'extracted'
    
    print(f"REPO: {REPO}", file=sys.stderr)
    print(f"SOURCE: {SOURCE}", file=sys.stderr)
    print(f"SOURCE exists: {SOURCE.exists()}", file=sys.stderr)
    print(f"OUT: {OUT}", file=sys.stderr)
    
    # إنشاء المجلدات
    for d in ['operations', 'paths', 'schemas', 'services', 'tags', 'contracts', 'typescript', 'clients', 'docs', 'tests']:
        (OUT / d).mkdir(parents=True, exist_ok=True)
    
    # تحميل Master OpenAPI
    master_path = SOURCE / 'Master_OpenAPI.yaml'
    print(f"Master path: {master_path}", file=sys.stderr)
    print(f"Master exists: {master_path.exists()}", file=sys.stderr)
    
    if not master_path.exists():
        print(f"ERROR: Master_OpenAPI.yaml not found", file=sys.stderr)
        sys.exit(1)
    
    with open(master_path, 'r', encoding='utf-8') as f:
        spec = yaml.safe_load(f)
    
    print(f"Loaded spec with {len(spec.get('paths', {}))} paths", file=sys.stderr)

# 1. استخراج العمليات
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

with open(OUT / 'operations' / 'operations.json', 'w', encoding='utf-8') as f:
    json.dump(operations, f, ensure_ascii=False, indent=2)

# 2. استخراج المسارات
paths = []
for path, methods in spec.get('paths', {}).items():
    path_methods = [m.upper() for m in methods.keys() if m.lower() in ['get', 'post', 'put', 'patch', 'delete']]
    path_ops = [op.get('operationId', '') for m, op in methods.items() if m.lower() in ['get', 'post', 'put', 'patch', 'delete'] and op.get('operationId')]
    paths.append({
        'path': path,
        'methods': sorted(path_methods),
        'operations': sorted([o for o in path_ops if o])
    })

with open(OUT / 'paths' / 'paths.json', 'w', encoding='utf-8') as f:
    json.dump(paths, f, ensure_ascii=False, indent=2)

# 3. استخراج Schemas
schemas = spec.get('components', {}).get('schemas', {})
with open(OUT / 'schemas' / 'schemas.json', 'w', encoding='utf-8') as f:
    json.dump(schemas, f, ensure_ascii=False, indent=2)

# 4. Service Mapping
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

with open(OUT / 'services' / 'service-mapping.json', 'w', encoding='utf-8') as f:
    json.dump(dict(service_map), f, ensure_ascii=False, indent=2)

# 5. Tags
tags = defaultdict(lambda: {'operations': [], 'paths': []})
for op in operations:
    for tag in op.get('tags', []):
        tags[tag]['operations'].append(op['operationId'])
        tags[tag]['paths'].append(op['path'])

for tag in tags:
    tags[tag]['operations'] = sorted(list(set(tags[tag]['operations'])))
    tags[tag]['paths'] = sorted(list(set(tags[tag]['paths'])))

with open(OUT / 'tags' / 'tags.json', 'w', encoding='utf-8') as f:
    json.dump(dict(tags), f, ensure_ascii=False, indent=2)

# 6. API Contracts لكل خدمة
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
                # من requestBody
                req_body = operation.get('requestBody', {})
                if req_body:
                    content = req_body.get('content', {})
                    for ct, cs in content.items():
                        schema_ref = cs.get('schema', {}).get('$ref', '')
                        if schema_ref:
                            used_schemas.add(schema_ref.split('/')[-1])
                
                # من responses
                for status, response in operation.get('responses', {}).items():
                    content = response.get('content', {})
                    for ct, cs in content.items():
                        schema_ref = cs.get('schema', {}).get('$ref', '')
                        if schema_ref:
                            used_schemas.add(schema_ref.split('/')[-1])
    
    for schema_name in used_schemas:
        if schema_name in all_schemas:
            service_spec['components']['schemas'][schema_name] = all_schemas[schema_name]
    
    with open(OUT / 'contracts' / f'{service_code}.openapi.yaml', 'w', encoding='utf-8') as f:
        yaml.dump(service_spec, f, allow_unicode=True, sort_keys=False)

# 7. TypeScript Types
ts_types = ["// Auto-generated TypeScript types\n"]
for schema_name, schema in schemas.items():
    if schema.get('type') == 'object':
        ts_types.append(f"export interface {schema_name} {{")
        props = schema.get('properties', {})
        required = schema.get('required', [])
        for prop_name, prop_schema in props.items():
            optional = '?' if prop_name not in required else ''
            prop_type = 'string'  # مبسط
            if prop_schema.get('type') == 'integer' or prop_schema.get('type') == 'number':
                prop_type = 'number'
            elif prop_schema.get('type') == 'boolean':
                prop_type = 'boolean'
            elif prop_schema.get('type') == 'array':
                prop_type = 'any[]'
            ts_types.append(f"  {prop_name}{optional}: {prop_type};")
        ts_types.append("}\n")

with open(OUT / 'typescript' / 'types.ts', 'w', encoding='utf-8') as f:
    f.write('\n'.join(ts_types))

# 8. API Clients
for service_code, service_data in service_map.items():
    client_lines = [
        f"// Auto-generated API client for {service_code.upper()}",
        "import { httpClient } from '@bthwani/http-core';",
        "",
        f"export class {service_code.upper()}Client {{"
    ]
    
    for op_id in service_data['operations']:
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
    
    with open(OUT / 'clients' / f'{service_code}.client.ts', 'w', encoding='utf-8') as f:
        f.write('\n'.join(client_lines))

# 9. Documentation
for op in operations:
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
        doc_lines.extend(["## Description", "", op['description'], ""])
    
    if op.get('tags'):
        doc_lines.extend(["## Tags", ""])
        doc_lines.extend([f"- `{tag}`" for tag in op['tags']])
        doc_lines.append("")
    
    safe_op_id = op_id.replace('/', '_').replace(':', '_')
    with open(OUT / 'docs' / f'{safe_op_id}.md', 'w', encoding='utf-8') as f:
        f.write('\n'.join(doc_lines))

# 10. Test Scenarios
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

with open(OUT / 'tests' / 'scenarios.json', 'w', encoding='utf-8') as f:
    json.dump(scenarios, f, ensure_ascii=False, indent=2)

print("✅ Extraction complete!", file=sys.stderr)
print(f"Operations: {len(operations)}", file=sys.stderr)
print(f"Paths: {len(paths)}", file=sys.stderr)
print(f"Schemas: {len(schemas)}", file=sys.stderr)
print(f"Services: {len(service_map)}", file=sys.stderr)
print(f"Tags: {len(tags)}", file=sys.stderr)
print(f"Output: {OUT}", file=sys.stderr)
