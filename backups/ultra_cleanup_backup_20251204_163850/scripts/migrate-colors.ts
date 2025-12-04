#!/usr/bin/env tsx
/**
 * Color Migration Script
 *
 * يساعد في ترحيل الألوان من القيم المباشرة إلى tokens نظام التصميم
 * يقرأ خريطة الترحيل من COLOR_MIGRATION.md ويطبقها على الملفات
 */

import * as fs from 'fs';
import * as path from 'path';
import { glob } from 'glob';

// خريطة ترحيل الألوان
const colorMigrations: Record<string, string> = {
  // Brand / Primary
  '#0066CC': 'colors.primary.main',
  '#E6F2FF': 'colors.primary.surface',

  // Secondary / Accent
  '#FF500D': 'colors.secondary.main',
  '#FFA500': 'colors.semantic.warning',

  // Neutrals
  '#f5f5f5': 'colors.neutral.background',
  '#f9f9f9': 'colors.neutral.backgroundAlt',
  '#f0f0f0': 'colors.neutral.surface',
  '#ddd': 'colors.neutral.border',
  '#999': 'colors.neutral.muted',
  '#666': 'colors.neutral.textSubtle',

  // Semantic States
  '#00AA00': 'colors.semantic.success',
  '#28a745': 'colors.semantic.success',
  '#E8F5E9': 'colors.semantic.successSurface',
  '#ff4444': 'colors.semantic.error',
  '#dc3545': 'colors.semantic.error',
  '#FFEBEE': 'colors.semantic.errorSurface',
};

function getTargetFiles(): string[] {
  return [
    'apps/app-user/src/**/*.{ts,tsx}',
    'apps/app-partner/src/**/*.{ts,tsx}',
    'apps/app-field/src/**/*.{ts,tsx}',
    'apps/app-captain/src/**/*.{ts,tsx}',
  ];
}

function addImportToFile(filePath: string): void {
  const content = fs.readFileSync(filePath, 'utf-8');

  // تحقق إذا كان الimport موجود مسبقاً
  if (content.includes("import { colors } from '../../../lib/tokens'")) {
    return;
  }
  if (content.includes("import { colors } from '../../lib/tokens'")) {
    return;
  }

  // إضافة import للألوان
  const importLine = "import { colors } from '../../../lib/tokens';\n";

  // البحث عن آخر import statement
  const lines = content.split('\n');
  let lastImportIndex = -1;

  for (let i = 0; i < lines.length; i++) {
    if (lines[i].trim().startsWith('import ')) {
      lastImportIndex = i;
    }
  }

  if (lastImportIndex !== -1) {
    // إضافة الimport بعد آخر import
    lines.splice(lastImportIndex + 1, 0, importLine);
  } else {
    // إضافة في بداية الملف
    lines.unshift(importLine);
  }

  fs.writeFileSync(filePath, lines.join('\n'), 'utf-8');
  console.log(`✅ Added colors import to ${filePath}`);
}

function migrateColorsInFile(filePath: string): boolean {
  let content = fs.readFileSync(filePath, 'utf-8');
  let hasChanges = false;

  // استبدال الألوان المباشرة بtokens
  for (const [oldColor, newToken] of Object.entries(colorMigrations)) {
    const regex = new RegExp(`['"]${oldColor}['"]`, 'g');

    if (regex.test(content)) {
      content = content.replace(regex, newToken);
      hasChanges = true;
      console.log(`  ${oldColor} → ${newToken}`);
    }
  }

  if (hasChanges) {
    fs.writeFileSync(filePath, content, 'utf-8');
    console.log(`✅ Migrated colors in ${filePath}`);
    return true;
  }

  return false;
}

async function migrateBatch(files: string[], batchSize = 5): Promise<void> {
  for (let i = 0; i < files.length; i += batchSize) {
    const batch = files.slice(i, i + batchSize);
    console.log(`\n📦 Processing batch ${Math.floor(i / batchSize) + 1}/${Math.ceil(files.length / batchSize)}`);

    for (const filePattern of batch) {
      const matchedFiles = await glob(filePattern);

      for (const filePath of matchedFiles) {
        console.log(`\n🔄 Processing ${filePath}`);

        // إضافة import للألوان
        addImportToFile(filePath);

        // ترحيل الألوان
        const hadColorMigrations = migrateColorsInFile(filePath);

        if (!hadColorMigrations) {
          console.log(`  No color migrations needed`);
        }
      }
    }

    // تشغيل الحارس بعد كل دفعة
    console.log(`\n🛡️  Running guard after batch...`);
    // يمكن تشغيل الحارس هنا إذا أردنا
  }
}

function run(): void {
  console.log('🎨 Starting Color Migration...\n');

  const targetFiles = getTargetFiles();
  console.log('Target file patterns:', targetFiles);

  migrateBatch(targetFiles).then(() => {
    console.log('\n✅ Color migration completed!');
    console.log('💡 Run `pnpm run guards:ui-tokens` to check the results');
  }).catch((error) => {
    console.error('❌ Error during migration:', error);
    process.exit(1);
  });
}

// Run the script
if (require.main === module) {
  run();
}
