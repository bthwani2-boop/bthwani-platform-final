import os
import shutil

# إنشاء مجلد docs/apps إذا لم يكن موجوداً
os.makedirs('docs/apps', exist_ok=True)

readme_files = [
    ('dashboards/HUB_WEBAPP_README.md', 'docs/apps/webapp_README.md'),
    ('dashboards/HUB_APP_USER_README.md', 'docs/apps/app-user_README.md'),
    ('dashboards/HUB_DASH_ADMIN_README.md', 'docs/apps/dash-admin_README.md')
]

for source_file, target_file in readme_files:
    try:
        # قراءة الملف الأصلي
        with open(source_file, 'r', encoding='utf-8') as f:
            content = f.read()

        # إنشاء محتوى جديد مع header
        filename = source_file.split('/')[-1]
        header = f'# {filename.replace("_README.md", "").replace("HUB_", "")}\n\n'
        header += '> This documentation was automatically migrated from dashboards/ folder\n'
        header += f'> Source: {source_file}\n'
        header += '> Migration Date: 2025-12-02\n\n'
        header += '---\n\n'

        new_content = header + content

        # كتابة الملف الجديد
        with open(target_file, 'w', encoding='utf-8') as f:
            f.write(new_content)

        print(f'✅ Migrated {filename} to {target_file}')

    except FileNotFoundError:
        print(f'❌ File not found: {source_file}')
    except Exception as e:
        print(f'❌ Error processing {source_file}: {e}')

print('\n📋 Documentation migration completed successfully!')
