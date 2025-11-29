#!/usr/bin/env node

/**
 * Reports Naming Convention Guard
 *
 * Ensures all reports follow the established naming convention
 * Guards against inconsistent report naming in the reports/ directory
 */

const fs = require('fs');
const path = require('path');

const NAMING_PATTERNS = {
    // Parity reports
    parity: /^[a-zA-Z_]+_[a-zA-Z_]+_parity_[a-zA-Z0-9_]+_[0-9]{8}\.(csv|md|txt|json)$/,

    // Usage scan reports
    usage_scan: /^[a-zA-Z_]+_usage_scan_[a-zA-Z0-9_]+_[0-9]{8}\.(csv|txt)$/,

    // Guard reports
    guard_report: /^[a-zA-Z_]+_guard_report_[0-9]{8}\.txt$/,

    // Phase reports
    phase_report: /^phase[0-9]+_(completion_report|action_plan|cleanup_plan)\.md$/,

    // Final reports
    final_report: /^FINAL_[A-Z_]+_REPORT\.md$/,

    // Stage reports
    stage_report: /^STAGE_[0-9]+_[A-Z_]+_REPORT\.md$/,

    // Mapping reports
    mapping_report: /^[a-zA-Z_]+_to_[a-zA-Z_]+_mapping\.(csv|json)$/,

    // General reports (catch-all for valid names)
    general: /^[a-zA-Z0-9_]+\.(csv|md|txt|json)$/
};

const EXCLUDED_FILES = [
    'README.md',
    '.gitkeep'
];

function validateFileName(filename) {
    if (EXCLUDED_FILES.includes(filename)) {
        return { valid: true, category: 'excluded' };
    }

    // Check parity reports
    if (filename.includes('_parity_')) {
        if (NAMING_PATTERNS.parity.test(filename)) {
            return { valid: true, category: 'parity' };
        } else {
            return { valid: false, category: 'parity', expected: 'SOURCE_TARGET_parity_version_date.ext' };
        }
    }

    // Check usage scan reports
    if (filename.includes('_usage_scan_')) {
        if (NAMING_PATTERNS.usage_scan.test(filename)) {
            return { valid: true, category: 'usage_scan' };
        } else {
            return { valid: false, category: 'usage_scan', expected: 'target_usage_scan_identifier_date.ext' };
        }
    }

    // Check guard reports
    if (filename.includes('_guard_report_')) {
        if (NAMING_PATTERNS.guard_report.test(filename)) {
            return { valid: true, category: 'guard_report' };
        } else {
            return { valid: false, category: 'guard_report', expected: 'target_guard_report_date.txt' };
        }
    }

    // Check phase reports
    if (filename.startsWith('phase') && filename.includes('_')) {
        if (NAMING_PATTERNS.phase_report.test(filename)) {
            return { valid: true, category: 'phase_report' };
        } else {
            return { valid: false, category: 'phase_report', expected: 'phaseN_completion_report.md' };
        }
    }

    // Check final reports
    if (filename.startsWith('FINAL_') && filename.endsWith('_REPORT.md')) {
        if (NAMING_PATTERNS.final_report.test(filename)) {
            return { valid: true, category: 'final_report' };
        } else {
            return { valid: false, category: 'final_report', expected: 'FINAL_CATEGORY_REPORT.md' };
        }
    }

    // Check stage reports
    if (filename.startsWith('STAGE_') && filename.endsWith('_REPORT.md')) {
        if (NAMING_PATTERNS.stage_report.test(filename)) {
            return { valid: true, category: 'stage_report' };
        } else {
            return { valid: false, category: 'stage_report', expected: 'STAGE_N_CATEGORY_REPORT.md' };
        }
    }

    // Check mapping reports
    if (filename.includes('_to_') && filename.includes('_mapping.')) {
        if (NAMING_PATTERNS.mapping_report.test(filename)) {
            return { valid: true, category: 'mapping_report' };
        } else {
            return { valid: false, category: 'mapping_report', expected: 'source_to_target_mapping.ext' };
        }
    }

    // General validation for other files
    if (NAMING_PATTERNS.general.test(filename)) {
        return { valid: true, category: 'general' };
    }

    return { valid: false, category: 'unknown', expected: 'lowercase_with_underscores.ext' };
}

function scanReportsDirectory(dirPath, results = []) {
    if (!fs.existsSync(dirPath)) {
        return results;
    }

    const items = fs.readdirSync(dirPath);

    for (const item of items) {
        const fullPath = path.join(dirPath, item);
        const relativePath = path.relative(process.cwd(), fullPath);

        // Skip certain directories
        if (item === 'node_modules' || item === '.git' || item.startsWith('.')) {
            continue;
        }

        const stats = fs.statSync(fullPath);

        if (stats.isDirectory()) {
            // Recursively scan subdirectories
            scanReportsDirectory(fullPath, results);
        } else if (stats.isFile()) {
            const validation = validateFileName(item);

            if (!validation.valid) {
                results.push({
                    file_path: relativePath,
                    file_name: item,
                    issue: 'invalid_naming',
                    category: validation.category,
                    expected_pattern: validation.expected,
                    current_name: item
                });
            }
        }
    }

    return results;
}

function main() {
    console.log('🔍 Reports Naming Convention Guard - Scanning reports/ directory...\n');

    const reportsDir = path.join(process.cwd(), 'reports');
    const issues = scanReportsDirectory(reportsDir);

    if (issues.length === 0) {
        console.log('✅ SUCCESS: All report files follow naming convention');
        console.log('📁 Reports directory is compliant with naming standards');
        console.log('🎯 Report naming is consistent and well-organized.');
        process.exit(0);
    }

    console.log('❌ FAILURE: Found reports with invalid naming');
    console.log(`📊 Total naming issues: ${issues.length}`);
    console.log('🔍 Reports must follow consistent naming for proper organization.\n');

    // Group by category
    const categories = {};
    issues.forEach(issue => {
        if (!categories[issue.category]) {
            categories[issue.category] = [];
        }
        categories[issue.category].push(issue);
    });

    // Display issues by category
    Object.keys(categories).forEach(category => {
        console.log(`📂 ${category.toUpperCase()} ISSUES:`);
        categories[category].forEach((issue, index) => {
            console.log(`${index + 1}. ${issue.file_path}`);
            console.log(`   Expected: ${issue.expected_pattern}`);
            console.log(`   Current: ${issue.current_name}`);
            console.log('');
        });
    });

    console.log('🚨 ACTION REQUIRED:');
    console.log('1. 🔄 Rename files to follow naming convention (see examples above)');
    console.log('2. 📖 Check reports/README.md for detailed naming rules');
    console.log('3. ✅ Re-run guard after renaming to verify');
    console.log('4. 🏷️  Use consistent naming for future reports');
    console.log('');
    console.log('💡 NAMING CONVENTION RULES:');
    console.log('  • Use lowercase with underscores (snake_case)');
    console.log('  • Include timestamps for uniqueness (YYYYMMDD)');
    console.log('  • Follow category-specific patterns');
    console.log('  • No hyphens (-), only underscores (_)');
    console.log('  • Check reports/README.md for complete examples');

    process.exit(1);
}

// Run if called directly
if (require.main === module) {
    main();
}

module.exports = { validateFileName, scanReportsDirectory };
