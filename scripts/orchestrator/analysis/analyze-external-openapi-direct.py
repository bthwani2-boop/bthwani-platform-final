#!/usr/bin/env python3
"""
تحليل شامل لمصدر OpenAPI الخارجي
استخراج جميع العمليات والمسارات والبيانات
"""

import os
import json
import re
import yaml
from pathlib import Path
from collections import defaultdict
from typing import Dict, List, Any

def analyze_master_openapi(master_path: str) -> Dict[str, Any]:
    """تحليل Master_OpenAPI.yaml"""
    print(f"[1] Analyzing Master_OpenAPI.yaml...")
    
    if not os.path.exists(master_path):
        print(f"  ⚠️  Master_OpenAPI.yaml not found")
        return {}
    
    try:
        with open(master_path, 'r', encoding='utf-8') as f:
            content = f.read()
        
        # تحميل YAML
        spec = yaml.safe_load(content)
        
        # استخراج المسارات
        paths = list(spec.get('paths', {}).keys())
        
        # استخراج العمليات
        operations = []
        path_methods = {}
        service_operations = defaultdict(list)
        
        for path, methods in spec.get('paths', {}).items():
            path_methods[path] = []
            for method, operation in methods.items():
                if method.lower() in ['get', 'post', 'put', 'patch', 'delete', 'head', 'options']:
                    path_methods[path].append(method.upper())
                    operation_id = operation.get('operationId', '')
                    if operation_id:
                        operations.append(operation_id)
                        # استخراج service code من operationId
                        parts = operation_id.split('_')
                        if parts:
                            service_code = parts[0]
                            service_operations[service_code].append(operation_id)
        
        # استخراج Schemas
        schemas = list(spec.get('components', {}).get('schemas', {}).keys())
        
        # استخراج Tags
        tags = []
        for path, methods in spec.get('paths', {}).items():
            for method, operation in methods.items():
                if method.lower() in ['get', 'post', 'put', 'patch', 'delete']:
                    op_tags = operation.get('tags', [])
                    tags.extend(op_tags)
        tags = list(set(tags))
        
        file_info = {
            'fileSize': os.path.getsize(master_path),
            'lineCount': len(content.splitlines())
        }
        
        result = {
            'fileInfo': file_info,
            'totalPaths': len(paths),
            'totalOperations': len(operations),
            'totalSchemas': len(schemas),
            'totalTags': len(tags),
            'paths': paths,
            'operations': operations,
            'pathMethods': path_methods,
            'tags': tags,
            'schemas': schemas,
            'serviceOperations': dict(service_operations)
        }
        
        print(f"  ✅ Master OpenAPI analyzed")
        print(f"     Paths: {len(paths)}, Operations: {len(operations)}")
        print(f"     Schemas: {len(schemas)}, Tags: {len(tags)}")
        print(f"     Services: {len(service_operations)}")
        
        return result
        
    except Exception as e:
        print(f"  ❌ Error analyzing Master OpenAPI: {e}")
        return {'error': str(e)}


def analyze_service_files(services_path: str) -> Dict[str, Any]:
    """تحليل ملفات الخدمات"""
    print(f"[2] Analyzing Service OpenAPI Files...")
    
    if not os.path.exists(services_path):
        print(f"  ⚠️  services directory not found")
        return {}
    
    services_analysis = {}
    service_dirs = [d for d in os.listdir(services_path) if os.path.isdir(os.path.join(services_path, d))]
    
    for service_code in service_dirs:
        print(f"  Analyzing service: {service_code}...")
        service_dir = os.path.join(services_path, service_code)
        
        service_analysis = {
            'serviceCode': service_code,
            'files': [],
            'operations': [],
            'paths': [],
            'schemas': []
        }
        
        # البحث عن ملفات YAML
        yaml_files = list(Path(service_dir).glob('*.yaml')) + list(Path(service_dir).glob('*.yml'))
        
        for yaml_file in yaml_files:
            try:
                with open(yaml_file, 'r', encoding='utf-8') as f:
                    content = f.read()
                    spec = yaml.safe_load(content)
                
                file_info = {
                    'fileName': yaml_file.name,
                    'filePath': str(yaml_file.relative_to(Path(services_path).parent)),
                    'fileSize': os.path.getsize(yaml_file),
                    'lineCount': len(content.splitlines())
                }
                
                # استخراج operations
                ops = []
                paths_data = spec.get('paths', {})
                for path, methods in paths_data.items():
                    for method, operation in methods.items():
                        if method.lower() in ['get', 'post', 'put', 'patch', 'delete']:
                            op_id = operation.get('operationId', '')
                            if op_id:
                                ops.append(op_id)
                
                # استخراج paths
                ps = list(paths_data.keys())
                
                # استخراج schemas
                scs = list(spec.get('components', {}).get('schemas', {}).keys())
                
                file_info['operations'] = ops
                file_info['paths'] = ps
                file_info['schemas'] = scs
                
                service_analysis['files'].append(file_info)
                service_analysis['operations'].extend(ops)
                service_analysis['paths'].extend(ps)
                service_analysis['schemas'].extend(scs)
                
            except Exception as e:
                print(f"    ⚠️  Error reading {yaml_file.name}: {e}")
        
        # إزالة التكرارات
        service_analysis['operations'] = list(set(service_analysis['operations']))
        service_analysis['paths'] = list(set(service_analysis['paths']))
        service_analysis['schemas'] = list(set(service_analysis['schemas']))
        
        services_analysis[service_code] = service_analysis
        
        print(f"    ✅ {service_code}: {len(service_analysis['files'])} files, {len(service_analysis['operations'])} operations")
    
    return services_analysis


def generate_summary(master_analysis: Dict, services_analysis: Dict) -> Dict[str, Any]:
    """توليد ملخص شامل"""
    print(f"[3] Generating Summary...")
    
    total_service_files = sum(len(s['files']) for s in services_analysis.values())
    total_service_operations = sum(len(s['operations']) for s in services_analysis.values())
    total_service_paths = sum(len(s['paths']) for s in services_analysis.values())
    total_service_schemas = sum(len(s['schemas']) for s in services_analysis.values())
    
    summary = {
        'masterOpenAPI': {
            'paths': master_analysis.get('totalPaths', 0),
            'operations': master_analysis.get('totalOperations', 0),
            'schemas': master_analysis.get('totalSchemas', 0),
            'tags': master_analysis.get('totalTags', 0),
            'services': len(master_analysis.get('serviceOperations', {}))
        },
        'serviceFiles': {
            'totalFiles': total_service_files,
            'totalOperations': total_service_operations,
            'totalPaths': total_service_paths,
            'totalSchemas': total_service_schemas,
            'servicesCount': len(services_analysis)
        },
        'services': sorted(services_analysis.keys())
    }
    
    print(f"  ✅ Summary generated")
    return summary


def identify_extractable_data(master_analysis: Dict) -> Dict[str, Any]:
    """تحديد البيانات القابلة للاستخراج"""
    print(f"[4] Identifying Extractable Data...")
    
    extractable = {
        'operations': {
            'description': 'جميع العمليات (operations) مع operationId',
            'count': master_analysis.get('totalOperations', 0),
            'format': 'JSON/CSV',
            'fields': ['operationId', 'path', 'method', 'summary', 'description', 'tags', 'parameters', 'requestBody', 'responses']
        },
        'paths': {
            'description': 'جميع المسارات (paths) مع HTTP methods',
            'count': master_analysis.get('totalPaths', 0),
            'format': 'JSON/CSV',
            'fields': ['path', 'methods', 'operations', 'parameters']
        },
        'schemas': {
            'description': 'جميع Schemas (نماذج البيانات)',
            'count': master_analysis.get('totalSchemas', 0),
            'format': 'JSON/TypeScript',
            'fields': ['schemaName', 'properties', 'required', 'type', 'description']
        },
        'serviceMapping': {
            'description': 'ربط العمليات بالخدمات',
            'count': len(master_analysis.get('serviceOperations', {})),
            'format': 'JSON',
            'fields': ['serviceCode', 'operations', 'paths', 'schemas']
        },
        'tags': {
            'description': 'جميع Tags (تصنيفات)',
            'count': master_analysis.get('totalTags', 0),
            'format': 'JSON/CSV',
            'fields': ['tag', 'operations', 'paths']
        },
        'apiContracts': {
            'description': 'عقود API كاملة لكل خدمة',
            'count': len(master_analysis.get('serviceOperations', {})),
            'format': 'OpenAPI YAML',
            'fields': ['serviceCode', 'openapiSpec', 'operations', 'schemas']
        },
        'typeDefinitions': {
            'description': 'تعريفات الأنواع (TypeScript types)',
            'count': master_analysis.get('totalSchemas', 0),
            'format': 'TypeScript',
            'fields': ['typeName', 'properties', 'required', 'description']
        },
        'clientCode': {
            'description': 'كود API clients (TypeScript/JavaScript)',
            'count': len(master_analysis.get('serviceOperations', {})),
            'format': 'TypeScript',
            'fields': ['serviceCode', 'clientClass', 'methods', 'types']
        },
        'documentation': {
            'description': 'توثيق API (Markdown/HTML)',
            'count': master_analysis.get('totalOperations', 0),
            'format': 'Markdown',
            'fields': ['operationId', 'summary', 'description', 'examples', 'parameters']
        },
        'testScenarios': {
            'description': 'سيناريوهات اختبار (من descriptions)',
            'count': master_analysis.get('totalOperations', 0),
            'format': 'JSON/YAML',
            'fields': ['operationId', 'testCases', 'edgeCases', 'expectedResponses']
        }
    }
    
    print(f"  ✅ Extractable data identified")
    print(f"  Extractable Items:")
    for key, item in extractable.items():
        print(f"    - {key}: {item['count']} items ({item['format']})")
    
    return extractable


def main():
    import sys
    
    # تحديد المسارات
    repo_root = Path(__file__).parent.parent.parent.parent
    source_path = repo_root / 'ىىىىىىىىىىىىىىىىىىىىىىىىىىى'
    output_path = repo_root / 'registry' / 'orchestrator' / 'reports'
    
    if len(sys.argv) > 1:
        source_path = Path(sys.argv[1])
    if len(sys.argv) > 2:
        output_path = Path(sys.argv[2])
    
    print("")
    print("=" * 50)
    print(" External OpenAPI Source Analysis")
    print(" تحليل شامل لمصدر OpenAPI الخارجي")
    print("=" * 50)
    print("")
    
    if not source_path.exists():
        print(f"ERROR: Source path not found: {source_path}")
        return 1
    
    analysis = {
        'timestamp': str(Path(__file__).stat().st_mtime),
        'sourcePath': str(source_path),
        'masterOpenAPI': {},
        'services': {},
        'summary': {},
        'extractableData': {}
    }
    
    # تحليل Master OpenAPI
    master_path = source_path / 'Master_OpenAPI.yaml'
    analysis['masterOpenAPI'] = analyze_master_openapi(str(master_path))
    print("")
    
    # تحليل ملفات الخدمات
    services_path = source_path / 'services'
    analysis['services'] = analyze_service_files(str(services_path))
    print("")
    
    # توليد الملخص
    analysis['summary'] = generate_summary(analysis['masterOpenAPI'], analysis['services'])
    print("")
    
    # تحديد البيانات القابلة للاستخراج
    analysis['extractableData'] = identify_extractable_data(analysis['masterOpenAPI'])
    print("")
    
    # حفظ التقرير
    output_path.mkdir(parents=True, exist_ok=True)
    report_path = output_path / 'external-openapi-analysis.json'
    
    with open(report_path, 'w', encoding='utf-8') as f:
        json.dump(analysis, f, ensure_ascii=False, indent=2)
    
    print(f"[5] Saving Analysis Report...")
    print(f"  ✅ Report saved to: {report_path}")
    print("")
    
    # عرض الملخص النهائي
    print("=" * 50)
    print(" Analysis Summary")
    print("=" * 50)
    print("")
    print("Master OpenAPI:")
    print(f"  - Paths: {analysis['summary']['masterOpenAPI']['paths']}")
    print(f"  - Operations: {analysis['summary']['masterOpenAPI']['operations']}")
    print(f"  - Schemas: {analysis['summary']['masterOpenAPI']['schemas']}")
    print(f"  - Tags: {analysis['summary']['masterOpenAPI']['tags']}")
    print(f"  - Services: {analysis['summary']['masterOpenAPI']['services']}")
    print("")
    print("Service Files:")
    print(f"  - Total Files: {analysis['summary']['serviceFiles']['totalFiles']}")
    print(f"  - Total Operations: {analysis['summary']['serviceFiles']['totalOperations']}")
    print(f"  - Total Paths: {analysis['summary']['serviceFiles']['totalPaths']}")
    print(f"  - Total Schemas: {analysis['summary']['serviceFiles']['totalSchemas']}")
    print(f"  - Services: {analysis['summary']['serviceFiles']['servicesCount']}")
    print("")
    print("Services Found:")
    print(f"  {', '.join(analysis['summary']['services'])}")
    print("")
    
    return 0


if __name__ == '__main__':
    exit(main())
