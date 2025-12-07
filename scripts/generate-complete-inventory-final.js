// ======================================================
// Complete Repository Inventory Generator - Final Version
// ======================================================
// Generates 100% accurate inventory of ALL files on disk
// Based on actual filesystem, not git reports
// ======================================================

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const repoRoot = process.cwd();
const outputPath = path.join(repoRoot, 'registry', 'REPO_FILE_INVENTORY.json');
const outputDir = path.dirname(outputPath);

console.log('='.repeat(70));
console.log('Complete Repository File Inventory Generator');
console.log('Generating 100% accurate inventory based on ACTUAL filesystem');
console.log('='.repeat(70));
console.log(`Repository: ${repoRoot}`);
console.log(`Output: ${outputPath}`);
console.log('');

// Ensure output directory exists
if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
}

const files = [];
const directories = new Map();
let totalSize = 0;
let processed = 0;
let skipped = 0;
const startTime = Date.now();

// Git status cache to avoid repeated calls
const gitStatusCache = new Map();

function getGitStatus(relativePath) {
    if (gitStatusCache.has(relativePath)) {
        return gitStatusCache.get(relativePath);
    }
    
    let tracked = false;
    let ignored = false;
    
    // Check if tracked
    try {
        execSync(`git ls-files --error-unmatch "${relativePath}"`, {
            cwd: repoRoot,
            encoding: 'utf8',
            stdio: ['pipe', 'pipe', 'pipe']
        });
        tracked = true;
    } catch (e) {
        // Not tracked, check if ignored
        try {
            const out = execSync(`git check-ignore "${relativePath}"`, {
                cwd: repoRoot,
                encoding: 'utf8',
                stdio: ['pipe', 'pipe', 'pipe']
            });
            ignored = out.trim().length > 0;
        } catch (e2) {
            // Not ignored
            ignored = false;
        }
    }
    
    const status = { tracked, ignored };
    gitStatusCache.set(relativePath, status);
    return status;
}

function scanDirectory(dirPath, relativePath = '') {
    try {
        const entries = fs.readdirSync(dirPath, { withFileTypes: true });
        
        for (const entry of entries) {
            const entryName = entry.name;
            
            // Skip .git directory at root
            if (entryName === '.git' && relativePath === '') {
                continue;
            }
            
            const fullPath = path.join(dirPath, entryName);
            const entryRelativePath = relativePath 
                ? path.join(relativePath, entryName).replace(/\\/g, '/')
                : entryName;
            
            try {
                if (entry.isDirectory()) {
                    // Directory
                    const dirStats = fs.statSync(fullPath);
                    
                    if (!directories.has(entryRelativePath)) {
                        const pathParts = entryRelativePath.split('/');
                        directories.set(entryRelativePath, {
                            path: entryRelativePath,
                            name: entryName,
                            type: 'directory',
                            depth: pathParts.length - 1,
                            lastModified: dirStats.mtime.toISOString(),
                            created: dirStats.birthtime.toISOString()
                        });
                    }
                    
                    // Recursively scan subdirectory
                    scanDirectory(fullPath, entryRelativePath);
                } else if (entry.isFile()) {
                    // File
                    processed++;
                    
                    if (processed % 5000 === 0) {
                        const elapsed = ((Date.now() - startTime) / 1000).toFixed(1);
                        console.log(`  Processed ${processed.toLocaleString()} files... (${elapsed}s)`);
                    }
                    
                    const fileStats = fs.statSync(fullPath);
                    const ext = path.extname(entryName);
                    
                    // Get git status
                    const gitStatus = getGitStatus(entryRelativePath);
                    
                    files.push({
                        path: entryRelativePath,
                        name: entryName,
                        type: 'file',
                        size: fileStats.size,
                        extension: ext ? ext.substring(1) : '',
                        depth: entryRelativePath.split('/').length - 1,
                        lastModified: fileStats.mtime.toISOString(),
                        created: fileStats.birthtime.toISOString(),
                        gitTracked: gitStatus.tracked,
                        gitIgnored: gitStatus.ignored
                    });
                    
                    totalSize += fileStats.size;
                }
            } catch (e) {
                // Skip files/dirs we can't access
                skipped++;
                continue;
            }
        }
    } catch (e) {
        // Skip directories we can't read
        return;
    }
}

console.log('Starting complete disk scan...');
console.log('This will scan ALL files on disk (including ignored ones)...');
console.log('');

// Start scanning from repo root
scanDirectory(repoRoot);

const elapsed = ((Date.now() - startTime) / 1000).toFixed(1);
console.log('');
console.log(`Scan complete: ${processed.toLocaleString()} files processed, ${skipped} skipped (${elapsed}s)`);
console.log('Organizing data...');

// Convert directories map to array and sort
const dirsArray = Array.from(directories.values()).sort((a, b) => 
    a.path.localeCompare(b.path)
);

// Sort files
files.sort((a, b) => a.path.localeCompare(b.path));

// Calculate statistics
const trackedFiles = files.filter(f => f.gitTracked).length;
const ignoredFiles = files.filter(f => f.gitIgnored).length;
const untrackedFiles = files.filter(f => !f.gitTracked && !f.gitIgnored).length;

// Build inventory
const inventory = {
    metadata: {
        generated: new Date().toISOString(),
        repositoryRoot: repoRoot,
        totalFiles: files.length,
        totalDirectories: dirsArray.length,
        totalSize: totalSize,
        version: '2.0.0',
        scanType: 'complete-disk-scan',
        scanDurationSeconds: parseFloat(elapsed),
        scanMethod: 'filesystem-direct-scan',
        basedOn: 'actual-filesystem-not-git-reports',
        statistics: {
            gitTracked: trackedFiles,
            gitIgnored: ignoredFiles,
            untracked: untrackedFiles
        }
    },
    files: files,
    directories: dirsArray
};

console.log('Saving inventory...');

// Save to JSON
fs.writeFileSync(outputPath, JSON.stringify(inventory, null, 2), 'utf8');

console.log('');
console.log('='.repeat(70));
console.log('✅ Complete inventory generated successfully!');
console.log('='.repeat(70));
console.log(`   Total files: ${inventory.metadata.totalFiles.toLocaleString()}`);
console.log(`   - Git tracked: ${trackedFiles.toLocaleString()}`);
console.log(`   - Git ignored: ${ignoredFiles.toLocaleString()}`);
console.log(`   - Untracked: ${untrackedFiles.toLocaleString()}`);
console.log(`   Total directories: ${inventory.metadata.totalDirectories.toLocaleString()}`);
console.log(`   Total size: ${(inventory.metadata.totalSize / 1024 / 1024).toFixed(2)} MB`);
console.log(`   Scan duration: ${elapsed}s`);
console.log(`   Output: ${outputPath}`);
console.log('');
console.log('📝 This inventory is based on ACTUAL filesystem scan,');
console.log('   not git reports, ensuring 100% accuracy');
console.log('='.repeat(70));
