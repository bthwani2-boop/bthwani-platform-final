#!/usr/bin/env node

/**
 * Legacy Files Guard
 *
 * Ensures no legacy files exist outside the legacy/ directory
 * Guards against accidental creation of backup/old/temp files in active code
 */

const fs = require('fs');
const path = require('path');

const LEGACY_PATTERNS = [
    /\bbackup\b/i,
    /\bold\b/i,
    /\btemp\b/i,
    /\bcopy\b/i,
    /\b\.bak\b/i,
    /\barchive\b/i,
    /\bdeprecated\b/i,
    /\b_v\d+\b/,
    /\b_version\b/i,
    /\b_backup_\b/i,
    /\b_old_\b/i,
    /\b_temp_\b/i,
    /\b_copy_\b/i,
    /\b_bak_\b/i
];

const EXCLUDED_PATHS = [
    'node_modules',
    '.git',
    '.next',
    '.expo',
    'dist',
    'build',
    '.cursor',
    'legacy',
    '.pnpm',
    'coverage'
];

function shouldExcludePath(filePath) {
    return EXCLUDED_PATHS.some(excludePath =>
        filePath.includes(excludePath) ||
        filePath.includes(path.sep + excludePath) ||
        filePath.startsWith(excludePath + path.sep)
    );
}

function matchesLegacyPattern(filename) {
    return LEGACY_PATTERNS.some(pattern => pattern.test(filename));
}

function scanDirectory(dirPath, results = []) {
    if (!fs.existsSync(dirPath)) {
        return results;
    }

    const items = fs.readdirSync(dirPath);

    for (const item of items) {
        const fullPath = path.join(dirPath, item);
        const relativePath = path.relative(process.cwd(), fullPath);

        // Skip excluded paths
        if (shouldExcludePath(relativePath)) {
            continue;
        }

        const stats = fs.statSync(fullPath);

        if (stats.isDirectory()) {
            // Check directory name for legacy patterns
            if (matchesLegacyPattern(item)) {
                results.push({
                    type: 'directory',
                    path: relativePath,
                    name: item,
                    matchedPattern: LEGACY_PATTERNS.find(p => p.test(item))?.toString() || 'unknown',
                    size: 0,
                    modified: stats.mtime
                });
            }

            // Recursively scan subdirectories
            scanDirectory(fullPath, results);
        } else if (stats.isFile()) {
            // Check filename for legacy patterns
            if (matchesLegacyPattern(item)) {
                results.push({
                    type: 'file',
                    path: relativePath,
                    name: item,
                    matchedPattern: LEGACY_PATTERNS.find(p => p.test(item))?.toString() || 'unknown',
                    size: stats.size,
                    modified: stats.mtime
                });
            }
        }
    }

    return results;
}

function main() {
    console.log('🔍 Legacy Files Guard - Scanning for unauthorized legacy files...\n');

    const startDir = process.cwd();
    const legacyItems = scanDirectory(startDir);

    if (legacyItems.length === 0) {
        console.log('✅ SUCCESS: No legacy files found outside legacy/ directory');
        console.log('📁 Repository is clean - all legacy items are properly archived');
        console.log('🎯 All backup, temp, and deprecated files are properly contained.');
        process.exit(0);
    }

    console.log('❌ FAILURE: Found legacy files outside legacy/ directory');
    console.log(`📊 Total legacy items found: ${legacyItems.length}`);
    console.log('⚠️  These files indicate potential cleanup issues or misplaced legacy content.\n');

    // Group by type
    const files = legacyItems.filter(item => item.type === 'file');
    const directories = legacyItems.filter(item => item.type === 'directory');

    console.log(`📄 Legacy files: ${files.length}`);
    console.log(`📁 Legacy directories: ${directories.length}\n`);

    // Display findings
    if (files.length > 0) {
        console.log('📄 LEGACY FILES FOUND:');
        files.forEach((file, index) => {
            const sizeKB = (file.size / 1024).toFixed(1);
            console.log(`${index + 1}. ${file.path} (${sizeKB} KB)`);
        });
        console.log('');
    }

    if (directories.length > 0) {
        console.log('📁 LEGACY DIRECTORIES FOUND:');
        directories.forEach((dir, index) => {
            console.log(`${index + 1}. ${dir.path}/`);
        });
        console.log('');
    }

    console.log('🚨 ACTION REQUIRED:');
    console.log('1. Move all legacy items to appropriate legacy/ subdirectories');
    console.log('2. Use legacy scanner: .\scripts\phase15_legacy_scanner.ps1');
    console.log('3. Update legacy/README.md with new entries');
    console.log('4. Re-run this guard to verify cleanup');
    console.log('');
    console.log('💡 LEGACY ARCHIVE STRUCTURE:');
    console.log('  legacy/app_legacy/     - App-related legacy files');
    console.log('  legacy/service_legacy/ - Service-related legacy files');
    console.log('  legacy/web_legacy/     - Web-related legacy files');
    console.log('  legacy/unknown/        - Unclassified legacy items');

    process.exit(1);
}

// Run if called directly
if (require.main === module) {
    main();
}

module.exports = { scanDirectory, matchesLegacyPattern, shouldExcludePath };
