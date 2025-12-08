#!/usr/bin/env python3
"""
استخراج شامل لبيانات OpenAPI من المصدر الخارجي
"""

import os
import json
import yaml
from pathlib import Path
from collections import defaultdict
from typing import Dict, List, Any, Optional
import re

# تحديد المسارات
REPO_ROOT = Path(__file__).parent.parent.parent.parent
SOURCE_PATH = REPO_ROOT / 'ىىىىىىىىىىىىىىىىىىىىىىىىىىى'
OUTPUT_BASE = REPO_ROOT / 'registry' / 'orchestrator' / 'extracted'

# إنشاء مجلدات الإخراج
OUTPUT_BASE.mkdir(parents=True, exist_ok=True)
(OUTPUT_BASE / 'operations').mkdir(exist_ok=True)
(OUTPUT_BASE / 'paths').mkdir(exist_ok=True)
(OUTPUT_BASE / 'schemas').mkdir(exist_ok=True)
(OUTPUT_BASE / 'services').mkdir(exist_ok=True)
(OUTPUT_BASE / 'tags').mkdir(exist_ok=True)
(OUTPUT_BASE / 'contracts').mkdir(exist_ok=True)
(OUTPUT_BASE / 'typescript').mkdir(exist_ok=True)
(OUTPUT_BASE / 'clients').mkdir(exist_ok=True)
(OUTPUT_BASE / 'docs').mkdir(exist_ok=True)
(OUTPUT_BASE / 'tests').mkdir(exist_ok=True)


def extract_operations(spec: Dict) -> List[Dict]:
    """استخراج جميع العمليات"""
    operations = []
    
    for path, methods in spec.get('paths', {}).items():
        for method, operation in methods.items():
            if method.lower() not in ['get', 'post', 'put', 'patch', 'delete', 'head', 'options']:
                continue
            
            op_data = {
                'operationId': operation.get('operationId', ''),
                'path': path,
                'method': method.upper(),
                'summary': operation.get('summary', ''),
                'description': operation.get('description', ''),
                'tags': operation.get('tags', []),
                'parameters': operation.get('parameters', []),
                'requestBody': operation.get('requestBody', {}),
                'responses': operation.get('responses', {}),
                'security': operation.get('security', []),
                'deprecated': operation.get('deprecated', False)
            }
            
            # استخراج معلومات إضافية من description
            desc = operation.get('description', '')
            if desc:
                op_data['serviceScope'] = extract_from_description(desc, 'Service Scope')
                op_data['financeImpact'] = extract_from_description(desc, 'Finance Impact')
                op_data['privacyImpact'] = extract_from_description(desc, 'Privacy Impact')
                op_data['surface'] = extract_from_description(desc, 'Surface')
                op_data['guardTags'] = extract_from_description(desc, 'Guard Tags')
            
            operations.append(op_data)
    
    return operations


def extract_from_description(desc: str, key: str) -> Optional[str]:
    """استخراج قيمة من description"""
    pattern = rf'{key}:\s*([^\n]+)'
    match = re.search(pattern, desc, re.IGNORECASE)
    return match.group(1).strip() if match else None


def extract_paths(spec: Dict) -> List[Dict]:
    """استخراج جميع المسارات"""
    paths = []
    
    for path, methods in spec.get('paths', {}).items():
        path_methods = []
        path_operations = []
        
        for method, operation in methods.items():
            if method.lower() in ['get', 'post', 'put', 'patch', 'delete', 'head', 'options']:
                path_methods.append(method.upper())
                op_id = operation.get('operationId', '')
                if op_id:
                    path_operations.append(op_id)
        
        path_data = {
            'path': path,
            'methods': sorted(path_methods),
            'operations': sorted(path_operations),
            'parameters': methods.get('parameters', []) if isinstance(methods, dict) else []
        }
        
        paths.append(path_data)
    
    return paths


def extract_schemas(spec: Dict) -> Dict[str, Dict]:
    """استخراج جميع Schemas"""
    schemas = spec.get('components', {}).get('schemas', {})
    return schemas


def extract_tags(spec: Dict, operations: List[Dict]) -> Dict[str, Dict]:
    """استخراج جميع Tags مع العمليات المرتبطة"""
    tags_data = defaultdict(lambda: {'operations': [], 'paths': []})
    
    for op in operations:
        for tag in op.get('tags', []):
            tags_data[tag]['operations'].append(op['operationId'])
            tags_data[tag]['paths'].append(op['path'])
    
    # إزالة التكرارات
    for tag in tags_data:
        tags_data[tag]['operations'] = sorted(list(set(tags_data[tag]['operations'])))
        tags_data[tag]['paths'] = sorted(list(set(tags_data[tag]['paths'])))
    
    return dict(tags_data)


def extract_service_mapping(operations: List[Dict]) -> Dict[str, Dict]:
    """استخراج ربط الخدمات"""
    service_map = defaultdict(lambda: {
        'operations': [],
        'paths': [],
        'schemas': []
    })
    
    for op in operations:
        op_id = op.get('operationId', '')
        if op_id:
            parts = op_id.split('_')
            if parts:
                service_code = parts[0]
                service_map[service_code]['operations'].append(op_id)
                service_map[service_code]['paths'].append(op['path'])
    
    # إزالة التكرارات
    for service in service_map:
        service_map[service]['operations'] = sorted(list(set(service_map[service]['operations'])))
        service_map[service]['paths'] = sorted(list(set(service_map[service]['paths'])))
    
    return dict(service_map)


def generate_service_contracts(spec: Dict, service_map: Dict[str, Dict]) -> None:
    """توليد عقود OpenAPI منفصلة لكل خدمة"""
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
        service_spec = base_spec.copy()
        service_spec['info']['title'] = f'BThwani Platform - {service_code.upper()} Service'
        service_spec['paths'] = {}
        
        # استخراج paths للخدمة
        service_paths = set(service_data['paths'])
        for path, methods in spec.get('paths', {}).items():
            if path in service_paths:
                service_spec['paths'][path] = methods
        
        # استخراج schemas المستخدمة
        used_schemas = set()
        for path, methods in service_spec['paths'].items():
            for method, operation in methods.items():
                if method.lower() in ['get', 'post', 'put', 'patch', 'delete']:
                    # البحث عن schemas في requestBody
                    req_body = operation.get('requestBody', {})
                    if req_body:
                        content = req_body.get('content', {})
                        for content_type, content_schema in content.items():
                            schema_ref = content_schema.get('schema', {}).get('$ref', '')
                            if schema_ref:
                                schema_name = schema_ref.split('/')[-1]
                                used_schemas.add(schema_name)
                    
                    # البحث عن schemas في responses
                    responses = operation.get('responses', {})
                    for status, response in responses.items():
                        content = response.get('content', {})
                        for content_type, content_schema in content.items():
                            schema_ref = content_schema.get('schema', {}).get('$ref', '')
                            if schema_ref:
                                schema_name = schema_ref.split('/')[-1]
                                used_schemas.add(schema_name)
        
        # إضافة schemas المستخدمة
        all_schemas = spec.get('components', {}).get('schemas', {})
        for schema_name in used_schemas:
            if schema_name in all_schemas:
                service_spec['components']['schemas'][schema_name] = all_schemas[schema_name]
        
        # حفظ العقد
        contract_path = OUTPUT_BASE / 'contracts' / f'{service_code}.openapi.yaml'
        with open(contract_path, 'w', encoding='utf-8') as f:
            yaml.dump(service_spec, f, allow_unicode=True, sort_keys=False)
        
        print(f"  ✅ Generated contract for {service_code}")


def schema_to_typescript(schema: Dict, name: str, indent: int = 0) -> str:
    """تحويل Schema إلى TypeScript interface"""
    indent_str = '  ' * indent
    
    if schema.get('type') == 'object':
        lines = [f"{indent_str}export interface {name} {{"]
        props = schema.get('properties', {})
        required = schema.get('required', [])
        
        for prop_name, prop_schema in props.items():
            optional = '?' if prop_name not in required else ''
            prop_type = schema_type_to_ts(prop_schema)
            desc = prop_schema.get('description', '')
            desc_line = f" // {desc}" if desc else ""
            lines.append(f"{indent_str}  {prop_name}{optional}: {prop_type};{desc_line}")
        
        lines.append(f"{indent_str}}}")
        return '\n'.join(lines)
    elif schema.get('type') == 'array':
        items = schema.get('items', {})
        item_type = schema_type_to_ts(items)
        return f"{name}: {item_type}[]"
    else:
        return f"{name}: {schema_type_to_ts(schema)}"


def schema_type_to_ts(schema: Dict) -> str:
    """تحويل نوع Schema إلى TypeScript type"""
    if '$ref' in schema:
        ref = schema['$ref']
        return ref.split('/')[-1]
    
    schema_type = schema.get('type', 'any')
    
    if schema_type == 'string':
        if 'enum' in schema:
            return ' | '.join([f"'{v}'" for v in schema['enum']])
        if 'format' == 'date-time':
            return 'string'  # Date as string
        return 'string'
    elif schema_type == 'integer' or schema_type == 'number':
        return 'number'
    elif schema_type == 'boolean':
        return 'boolean'
    elif schema_type == 'array':
        items = schema.get('items', {})
        item_type = schema_type_to_ts(items)
        return f"{item_type}[]"
    elif schema_type == 'object':
        return 'Record<string, any>'
    else:
        return 'any'


def generate_typescript_types(schemas: Dict) -> None:
    """توليد TypeScript types"""
    types_content = []
    types_content.append("// Auto-generated TypeScript types from OpenAPI schemas")
    types_content.append("")
    
    for schema_name, schema in schemas.items():
        if schema.get('type') == 'object':
            ts_interface = schema_to_typescript(schema, schema_name)
            types_content.append(ts_interface)
            types_content.append("")
    
    # حفظ في ملف واحد
    types_path = OUTPUT_BASE / 'typescript' / 'types.ts'
    with open(types_path, 'w', encoding='utf-8') as f:
        f.write('\n'.join(types_content))
    
    print(f"  ✅ Generated TypeScript types")


def generate_api_clients(operations: List[Dict], service_map: Dict[str, Dict]) -> None:
    """توليد API clients لكل خدمة"""
    for service_code, service_data in service_map.items():
        client_content = []
        client_content.append(f"// Auto-generated API client for {service_code.upper()} service")
        client_content.append("")
        client_content.append("import { httpClient } from '@bthwani/http-core';")
        client_content.append("")
        client_content.append(f"export class {service_code.upper()}Client {{")
        client_content.append("")
        
        # إضافة methods لكل عملية
        for op_id in service_data['operations']:
            op = next((o for o in operations if o['operationId'] == op_id), None)
            if not op:
                continue
            
            method_name = op_id.replace(f"{service_code}_", "").replace("_", "")
            method_name = ''.join(word.capitalize() for word in method_name.split('_'))
            method_name = method_name[0].lower() + method_name[1:] if method_name else method_name
            
            http_method = op['method'].lower()
            path = op['path']
            
            # بناء method signature
            has_body = http_method in ['post', 'put', 'patch'] and op.get('requestBody')
            params_type = 'any'  # يمكن تحسينه لاحقاً
            
            method_def = f"  async {method_name}("
            if has_body:
                method_def += f"data: {params_type}"
            method_def += "): Promise<any> {"
            
            client_content.append(method_def)
            client_content.append(f"    return httpClient.{http_method}('{path}'" + (", data" if has_body else "") + ");")
            client_content.append("  }")
            client_content.append("")
        
        client_content.append("}")
        
        # حفظ client
        client_path = OUTPUT_BASE / 'clients' / f'{service_code}.client.ts'
        with open(client_path, 'w', encoding='utf-8') as f:
            f.write('\n'.join(client_content))
        
        print(f"  ✅ Generated client for {service_code}")


def generate_documentation(operations: List[Dict]) -> None:
    """توليد توثيق Markdown"""
    for op in operations:
        op_id = op.get('operationId', '')
        if not op_id:
            continue
        
        doc_content = []
        doc_content.append(f"# {op.get('summary', op_id)}")
        doc_content.append("")
        doc_content.append(f"**Operation ID**: `{op_id}`")
        doc_content.append(f"**Path**: `{op['method']} {op['path']}`")
        doc_content.append("")
        
        if op.get('description'):
            doc_content.append("## Description")
            doc_content.append("")
            doc_content.append(op['description'])
            doc_content.append("")
        
        if op.get('tags'):
            doc_content.append("## Tags")
            doc_content.append("")
            for tag in op['tags']:
                doc_content.append(f"- `{tag}`")
            doc_content.append("")
        
        if op.get('parameters'):
            doc_content.append("## Parameters")
            doc_content.append("")
            for param in op['parameters']:
                param_name = param.get('name', '')
                param_in = param.get('in', '')
                param_desc = param.get('description', '')
                param_required = param.get('required', False)
                doc_content.append(f"- `{param_name}` ({param_in}){' [required]' if param_required else ''}: {param_desc}")
            doc_content.append("")
        
        if op.get('requestBody'):
            doc_content.append("## Request Body")
            doc_content.append("")
            doc_content.append("```json")
            doc_content.append("{}")
            doc_content.append("```")
            doc_content.append("")
        
        if op.get('responses'):
            doc_content.append("## Responses")
            doc_content.append("")
            for status, response in op['responses'].items():
                doc_content.append(f"### {status}")
                if response.get('description'):
                    doc_content.append(response['description'])
                doc_content.append("")
        
        # حفظ التوثيق
        safe_op_id = op_id.replace('/', '_').replace(':', '_')
        doc_path = OUTPUT_BASE / 'docs' / f'{safe_op_id}.md'
        with open(doc_path, 'w', encoding='utf-8') as f:
            f.write('\n'.join(doc_content))
    
    print(f"  ✅ Generated documentation for {len(operations)} operations")


def generate_test_scenarios(operations: List[Dict]) -> None:
    """توليد سيناريوهات اختبار"""
    scenarios = []
    
    for op in operations:
        op_id = op.get('operationId', '')
        if not op_id:
            continue
        
        scenario = {
            'operationId': op_id,
            'path': op['path'],
            'method': op['method'],
            'testCases': [],
            'edgeCases': [],
            'expectedResponses': {}
        }
        
        # استخراج test cases من description
        desc = op.get('description', '')
        if desc:
            # يمكن إضافة منطق لاستخراج test cases من description
        
        # إضافة test case أساسي
        scenario['testCases'].append({
            'name': f"Test {op_id}",
            'request': {
                'method': op['method'],
                'path': op['path']
            },
            'expectedStatus': 200 if op['method'] == 'GET' else 201
        })
        
        # إضافة expected responses
        for status, response in op.get('responses', {}).items():
            scenario['expectedResponses'][status] = response.get('description', '')
        
        scenarios.append(scenario)
    
    # حفظ scenarios
    scenarios_path = OUTPUT_BASE / 'tests' / 'scenarios.json'
    with open(scenarios_path, 'w', encoding='utf-8') as f:
        json.dump(scenarios, f, ensure_ascii=False, indent=2)
    
    print(f"  ✅ Generated test scenarios for {len(scenarios)} operations")


def main():
    import sys
    import io
    
    # إعداد stdout للـ UTF-8
    if sys.stdout.encoding != 'utf-8':
        sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')
    
    print("=" * 60, flush=True)
    print(" External OpenAPI Data Extraction", flush=True)
    print(" استخراج بيانات OpenAPI من المصدر الخارجي", flush=True)
    print("=" * 60, flush=True)
    print("", flush=True)
    
    master_path = SOURCE_PATH / 'Master_OpenAPI.yaml'
    
    print(f"Checking source path: {SOURCE_PATH}", flush=True)
    print(f"Source exists: {SOURCE_PATH.exists()}", flush=True)
    print(f"Master path: {master_path}", flush=True)
    print(f"Master exists: {master_path.exists()}", flush=True)
    print("", flush=True)
    
    if not master_path.exists():
        print(f"ERROR: Master_OpenAPI.yaml not found at {master_path}", flush=True)
        return 1
    
    print(f"[1] Loading Master_OpenAPI.yaml...")
    with open(master_path, 'r', encoding='utf-8') as f:
        spec = yaml.safe_load(f)
    print("  ✅ Loaded")
    print("")
    
    print("[2] Extracting Operations...")
    operations = extract_operations(spec)
    operations_path = OUTPUT_BASE / 'operations' / 'operations.json'
    with open(operations_path, 'w', encoding='utf-8') as f:
        json.dump(operations, f, ensure_ascii=False, indent=2)
    print(f"  ✅ Extracted {len(operations)} operations")
    print("")
    
    print("[3] Extracting Paths...")
    paths = extract_paths(spec)
    paths_path = OUTPUT_BASE / 'paths' / 'paths.json'
    with open(paths_path, 'w', encoding='utf-8') as f:
        json.dump(paths, f, ensure_ascii=False, indent=2)
    print(f"  ✅ Extracted {len(paths)} paths")
    print("")
    
    print("[4] Extracting Schemas...")
    schemas = extract_schemas(spec)
    schemas_path = OUTPUT_BASE / 'schemas' / 'schemas.json'
    with open(schemas_path, 'w', encoding='utf-8') as f:
        json.dump(schemas, f, ensure_ascii=False, indent=2)
    print(f"  ✅ Extracted {len(schemas)} schemas")
    print("")
    
    print("[5] Extracting Service Mapping...")
    service_map = extract_service_mapping(operations)
    service_map_path = OUTPUT_BASE / 'services' / 'service-mapping.json'
    with open(service_map_path, 'w', encoding='utf-8') as f:
        json.dump(service_map, f, ensure_ascii=False, indent=2)
    print(f"  ✅ Extracted mapping for {len(service_map)} services")
    print("")
    
    print("[6] Extracting Tags...")
    tags = extract_tags(spec, operations)
    tags_path = OUTPUT_BASE / 'tags' / 'tags.json'
    with open(tags_path, 'w', encoding='utf-8') as f:
        json.dump(tags, f, ensure_ascii=False, indent=2)
    print(f"  ✅ Extracted {len(tags)} tags")
    print("")
    
    print("[7] Generating API Contracts...")
    generate_service_contracts(spec, service_map)
    print("")
    
    print("[8] Generating TypeScript Types...")
    generate_typescript_types(schemas)
    print("")
    
    print("[9] Generating API Clients...")
    generate_api_clients(operations, service_map)
    print("")
    
    print("[10] Generating Documentation...")
    generate_documentation(operations)
    print("")
    
    print("[11] Generating Test Scenarios...")
    generate_test_scenarios(operations)
    print("")
    
    print("=" * 60)
    print(" ✅ Extraction Complete!")
    print("=" * 60)
    print(f"Output directory: {OUTPUT_BASE}")
    print("")
    
    return 0


if __name__ == '__main__':
    exit(main())
