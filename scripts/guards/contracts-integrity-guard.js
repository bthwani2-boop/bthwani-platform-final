#!/usr/bin/env node

/**
 * Contracts Integrity Guard
 * Validates contracts/** directory integrity and consistency
 */

const fs = require('fs');
const path = require('path');

const CONTRACTS_DIR = 'contracts';
const REQUIRED_SUBDIRS = ['master', 'ui', 'trace', 'runtime', 'ia', 'services'];
const REQUIRED_FILES = {
    'master': ['Master_OpenAPI.yaml'],
    'ui': ['Master_SCREENS_CATALOG.csv'],
    'trace': ['Master_TRACEABILITY.csv'],
    'runtime': ['Master_RUNTIME_VARS_CATALOG.csv'],
    'ia': ['IA_MAP.json']
};

function validateDirectoryStructure() {
    console.log('🔍 Contracts Integrity Guard - Directory Structure');
    console.log('===================================================');

    const issues = [];

    // Check contracts directory exists
    if (!fs.existsSync(CONTRACTS_DIR)) {
        issues.push({
            type: 'missing_directory',
            path: CONTRACTS_DIR,
            message: '❌ CRITICAL: Contracts directory does not exist. This is required for SSoT management.',
            severity: 'CRITICAL',
            solution: 'Create the contracts/ directory and initialize SSoT files. See docs/REPO_STRUCTURE_AND_SSOT.md for details.'
        });
        return issues;
    }

    // Check required subdirectories
    REQUIRED_SUBDIRS.forEach(subdir => {
        const subdirPath = path.join(CONTRACTS_DIR, subdir);
        if (!fs.existsSync(subdirPath)) {
            issues.push({
                type: 'missing_subdirectory',
                path: subdirPath,
                message: `❌ HIGH: Required SSoT subdirectory '${subdir}' is missing from contracts/.`,
                severity: 'HIGH',
                solution: `Create contracts/${subdir}/ directory and add the required SSoT files. This directory is essential for ${subdir} contract management.`
            });
        } else {
            // Check if it's a directory
            const stats = fs.statSync(subdirPath);
            if (!stats.isDirectory()) {
                issues.push({
                    type: 'not_directory',
                    path: subdirPath,
                    message: `⚠️ MEDIUM: ${subdirPath} exists but is not a directory. Expected a directory for SSoT storage.`,
                    severity: 'MEDIUM',
                    solution: `Remove the file and create a directory at ${subdirPath}. This path must be a directory to store SSoT files.`
                });
            }
        }
    });

    return issues;
}

function validateRequiredFiles() {
    console.log('\n🔍 Contracts Integrity Guard - Required Files');
    console.log('===============================================');

    const issues = [];

    Object.entries(REQUIRED_FILES).forEach(([subdir, files]) => {
        const subdirPath = path.join(CONTRACTS_DIR, subdir);

        files.forEach(file => {
            const filePath = path.join(subdirPath, file);

            if (!fs.existsSync(filePath)) {
                issues.push({
                    type: 'missing_file',
                    path: filePath,
                    message: `❌ HIGH: Required SSoT file '${file}' is missing from contracts/${subdir}/. This file is essential for ${subdir} contract management.`,
                    severity: 'HIGH',
                    solution: `Create the missing SSoT file at ${filePath}. Check docs/process_guides/ssot_update_process.md for file creation guidelines.`
                });
            } else {
                // Check if it's a file
                const stats = fs.statSync(filePath);
                if (!stats.isFile()) {
                    issues.push({
                        type: 'not_file',
                        path: filePath,
                        message: `⚠️ MEDIUM: ${filePath} exists but is not a regular file. Expected a file for SSoT storage.`,
                        severity: 'MEDIUM',
                        solution: `Remove the non-file item and create the proper SSoT file at ${filePath}.`
                    });
                } else {
                    // Basic file validation
                    try {
                        if (file.endsWith('.json')) {
                            JSON.parse(fs.readFileSync(filePath, 'utf8'));
                        } else if (file.endsWith('.csv')) {
                            const content = fs.readFileSync(filePath, 'utf8');
                            if (!content.includes('\n')) {
                                issues.push({
                                    type: 'empty_csv',
                                    path: filePath,
                                    message: `CSV file ${file} appears to be empty or invalid`
                                });
                            }
                        } else if (file.endsWith('.yaml') || file.endsWith('.yml')) {
                            const content = fs.readFileSync(filePath, 'utf8');
                            if (content.trim().length === 0) {
                                issues.push({
                                    type: 'empty_yaml',
                                    path: filePath,
                                    message: `YAML file ${file} appears to be empty`
                                });
                            }
                        }
                    } catch (error) {
                        issues.push({
                            type: 'invalid_file',
                            path: filePath,
                            message: `File ${file} is corrupted or invalid: ${error.message}`
                        });
                    }
                }
            }
        });
    });

    return issues;
}

function validateFileConsistency() {
    console.log('\n🔍 Contracts Integrity Guard - File Consistency');
    console.log('===============================================');

    const issues = [];

    // Check for unexpected files in contracts root
    const contractsItems = fs.readdirSync(CONTRACTS_DIR);
    contractsItems.forEach(item => {
        const itemPath = path.join(CONTRACTS_DIR, item);
        const stats = fs.statSync(itemPath);

        if (stats.isFile()) {
            issues.push({
                type: 'unexpected_file',
                path: itemPath,
                message: `Unexpected file in contracts root: ${item}`
            });
        } else if (stats.isDirectory()) {
            if (!REQUIRED_SUBDIRS.includes(item)) {
                issues.push({
                    type: 'unexpected_directory',
                    path: itemPath,
                    message: `Unexpected directory in contracts root: ${item}`
                });
            }
        }
    });

    // Check for Master_* files outside of their proper locations
    const findMasterFiles = (dir) => {
        const results = [];
        const items = fs.readdirSync(dir);

        items.forEach(item => {
            const itemPath = path.join(dir, item);
            const stats = fs.statSync(itemPath);

            if (stats.isFile() && item.startsWith('Master_')) {
                results.push(itemPath);
            } else if (stats.isDirectory() && !item.startsWith('.') && item !== 'node_modules') {
                results.push(...findMasterFiles(itemPath));
            }
        });

        return results;
    };

    try {
        const allMasterFiles = findMasterFiles('.');
        const contractsMasterFiles = allMasterFiles.filter(file =>
            file.startsWith('contracts/') || file.startsWith('contracts\\')
        );
        const nonContractsMasterFiles = allMasterFiles.filter(file =>
            !file.startsWith('contracts/') && !file.startsWith('contracts\\') &&
            !file.includes('legacy/')
        );

        if (nonContractsMasterFiles.length > 0) {
            nonContractsMasterFiles.forEach(file => {
                issues.push({
                    type: 'master_file_outside_contracts',
                    path: file,
                    message: `Master_* file found outside contracts/ directory`
                });
            });
        }

        console.log(`Found ${contractsMasterFiles.length} Master_* files in contracts/`);
        console.log(`Found ${nonContractsMasterFiles.length} Master_* files outside contracts/`);

    } catch (error) {
        issues.push({
            type: 'scan_error',
            path: '.',
            message: `Error scanning for Master_* files: ${error.message}`
        });
    }

    return issues;
}

function generateReport(allIssues, reportFile) {
    const timestamp = new Date().toISOString();
    const totalIssues = allIssues.length;

    let report = `CONTRACTS INTEGRITY GUARD REPORT
==================================

Execution Time: ${timestamp}
Contracts Directory: ${CONTRACTS_DIR}
Total Issues: ${totalIssues}

`;

    if (totalIssues > 0) {
        report += `ISSUES FOUND:
=============

`;

        allIssues.forEach((issue, index) => {
            report += `${index + 1}. ${issue.type.toUpperCase()}: ${issue.path}
   Message: ${issue.message}

`;
        });
    } else {
        report += `✅ SUCCESS: All contracts integrity checks passed

`;
    }

    report += `REQUIRED STRUCTURE:
==================
Directories: ${REQUIRED_SUBDIRS.join(', ')}

Required Files by Directory:
`;
    Object.entries(REQUIRED_FILES).forEach(([dir, files]) => {
        report += `- ${dir}/: ${files.join(', ')}\n`;
    });

    // Save report
    fs.writeFileSync(reportFile, report, 'utf8');

    return totalIssues;
}

function main() {
    const reportFile = `reports/guards/contracts_integrity_guard_report_${new Date().toISOString().slice(0, 19).replace(/:/g, '')}.txt`;

    try {
        // Run all validations
        const dirIssues = validateDirectoryStructure();
        const fileIssues = validateRequiredFiles();
        const consistencyIssues = validateFileConsistency();

        const allIssues = [...dirIssues, ...fileIssues, ...consistencyIssues];

        // Generate report
        const issueCount = generateReport(allIssues, reportFile);

        console.log(`\nReport saved to: ${reportFile}`);

        if (issueCount > 0) {
            console.log(`❌ Contracts integrity check FAILED: ${issueCount} issues found`);
            process.exit(1);
        } else {
            console.log(`✅ Contracts integrity check PASSED`);
            process.exit(0);
        }

    } catch (error) {
        console.error(`❌ Contracts integrity guard failed: ${error.message}`);
        process.exit(1);
    }
}

// Run if called directly
if (require.main === module) {
    main();
}

module.exports = {
    validateDirectoryStructure,
    validateRequiredFiles,
    validateFileConsistency
};
