import json
import csv

# قراءة العمليات من dashboards
with open('dashboards/all_operations.json', 'r', encoding='utf-8') as f:
    all_ops = json.load(f)

partner_ops = [op for op in all_ops if 'HUB_DASH_PARTNER' in op.get('source_file', '').upper()]
print(f'Found {len(partner_ops)} HUB_DASH_PARTNER operations')

# قراءة ملف Master_OPERATIONS_UNIVERSE_normalized
existing_ops = set()
try:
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
for op in partner_ops:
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
