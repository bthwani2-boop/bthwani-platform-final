import json
import yaml

# قراءة العمليات من all_screens_100_percent.json
with open('dashboards/all_screens_100_percent.json', 'r', encoding='utf-8') as f:
    all_data = json.load(f)

# فلترة العمليات من HUB_DASH_PARTNER
partner_operations = []
for item in all_data:
    if 'HUB_DASH_PARTNER_OpenAPI.yaml' in item.get('source_file', ''):
        # استخراج العمليات من OpenAPI
        try:
            with open(f"dashboards/{item['source_file']}", 'r', encoding='utf-8') as f:
                openapi_data = yaml.safe_load(f)
                if 'paths' in openapi_data:
                    for path, methods in openapi_data['paths'].items():
                        for method, details in methods.items():
                            if isinstance(details, dict) and 'operationId' in details:
                                operation = {
                                    'operation_id': details['operationId'],
                                    'method': method.upper(),
                                    'path': path,
                                    'description': details.get('summary', ''),
                                    'x_action_id': details.get('x-action-id', ''),
                                    'source_file': item['source_file']
                                }
                                partner_operations.append(operation)
        except:
            pass

print(f'Found {len(partner_operations)} HUB_DASH_PARTNER operations')

# قراءة ملف Master_OPERATIONS_UNIVERSE_normalized
existing_ops = set()
try:
    import csv
    with open('registry/master/Master_OPERATIONS_UNIVERSE_normalized.csv', 'r', encoding='utf-8') as f:
        reader = csv.DictReader(f)
        for row in reader:
            op_uid = row.get('op_uid', '').strip()
            existing_ops.add(op_uid)
    print(f'Existing operations in master: {len(existing_ops)}')
except FileNotFoundError:
    print('Master_OPERATIONS_UNIVERSE_normalized.csv not found')

# العمليات الجديدة فقط
new_ops = []
for op in partner_operations:
    op_uid = f"DSH:{op.get('method','GET')}:{op.get('path','')}"
    if op_uid not in existing_ops:
        new_ops.append(op)

print(f'New operations to add: {len(new_ops)}')

if new_ops:
    print('Adding operations...')
    # إضافة العمليات الجديدة
    with open('registry/master/Master_OPERATIONS_UNIVERSE_normalized.csv', 'a', encoding='utf-8', newline='') as f:
        writer = csv.writer(f)
        for op in new_ops:
            writer.writerow([
                f"DSH:{op.get('method','GET')}:{op.get('path','')}",  # op_uid
                'api',  # op_type
                'DSH',  # service_code
                op.get('method', 'GET'),  # http_method
                op.get('path', ''),  # path_or_route
                'USER',  # surface_id
                '',  # dashboard_tab_id
                op.get('x_action_id', ''),  # action_id
                'dashboards/HUB_DASH_PARTNER_OpenAPI.yaml',  # source_file
                'true',  # is_from_openapi
                'false',  # is_from_code
                'false',  # is_from_ui
                '2025-12-02',  # extracted_at
                '2025-12-02',  # consolidated_at
                '100',  # priority_score
                '',  # duplicate_group
                'true',  # conflict_resolved
                'dashboard_operation',  # category
                '5',  # complexity_score
                'Delivery & Shopping'  # service_domain
            ])
    print('✅ Successfully added PARTNER operations')
else:
    print('ℹ️ No new operations to add')
