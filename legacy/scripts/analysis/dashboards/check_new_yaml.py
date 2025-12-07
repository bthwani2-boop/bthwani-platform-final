#!/usr/bin/env python3
import yaml

try:
    with open('master/Master_dashboard OpenAPI_new.yaml', 'r', encoding='utf-8') as f:
        data = yaml.safe_load(f)
    print('New master OpenAPI is valid!')
    print(f'Contains {len(data.get("paths", {}))} paths')
except yaml.YAMLError as e:
    print(f'YAML error: {e}')

