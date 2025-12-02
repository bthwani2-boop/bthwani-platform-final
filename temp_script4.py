import yaml
import json

# قراءة Master_OpenAPI.yaml
try:
    with open('oas/Master_OpenAPI.yaml', 'r', encoding='utf-8') as f:
        master_openapi = yaml.safe_load(f)
    print('Master_OpenAPI.yaml loaded')

    if 'paths' not in master_openapi:
        master_openapi['paths'] = {}

    print(f'Master currently has {len(master_openapi["paths"])} paths')

except FileNotFoundError:
    print('Master_OpenAPI.yaml not found')
    master_openapi = {'openapi': '3.0.3', 'info': {'title': 'Master OpenAPI', 'version': '1.0.0'}, 'paths': {}}

# قراءة HUB_DASH_PARTNER_OpenAPI.yaml
try:
    with open('dashboards/dash-partner/HUB_DASH_PARTNER_OpenAPI.yaml', 'r', encoding='utf-8') as f:
        partner_openapi = yaml.safe_load(f)

    if 'paths' in partner_openapi:
        added_count = 0
        for path, methods in partner_openapi['paths'].items():
            if path not in master_openapi['paths']:
                # نسخ العملية كاملة مع تعديل tags
                master_openapi['paths'][path] = methods.copy()

                # تعديل tags للإشارة إلى المصدر
                for method_name, method_data in methods.items():
                    if isinstance(method_data, dict) and 'tags' in method_data:
                        if 'DASH-PARTNER' not in method_data['tags']:
                            method_data['tags'].append('DASH-PARTNER')

                added_count += 1

        print(f'Added {added_count} new paths from HUB_DASH_PARTNER')

        # حفظ الملف
        with open('oas/Master_OpenAPI.yaml', 'w', encoding='utf-8') as f:
            yaml.dump(master_openapi, f, default_flow_style=False, allow_unicode=True, sort_keys=False)

        print('✅ Updated Master_OpenAPI.yaml with HUB_DASH_PARTNER operations')

        # التحقق من النتيجة
        with open('oas/Master_OpenAPI.yaml', 'r', encoding='utf-8') as f:
            updated = yaml.safe_load(f)
            print(f'Final file has {len(updated["paths"])} paths')
    else:
        print('No paths found in HUB_DASH_PARTNER_OpenAPI.yaml')

except FileNotFoundError:
    print('HUB_DASH_PARTNER_OpenAPI.yaml not found')
except Exception as e:
    print(f'Error: {e}')
