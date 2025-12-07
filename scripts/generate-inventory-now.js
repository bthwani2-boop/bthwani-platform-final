// Quick complete inventory generator
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const repoRoot = process.cwd();
const outputPath = path.join(repoRoot, 'registry', 'REPO_FILE_INVENTORY.json');

console.log('Starting complete inventory scan...');
console.log('This will scan ALL files on disk...');
console.log('');

const files = [];
const directories = new Map();
let totalSize = 0;
let processed = 0;
const startTime = Date.now();

function getGitStatus(relativePath) {
    let tracked = false;
    let ignored = false;
    
    try {
        execSync(`git ls-files --error-unmatch "${relativePath}"`, {
            cwd: repoRoot, encoding: 'utf8', stdio: 'pipe'
        });
        tracked = true;
    } catch (e) {
        try {
            const out = execSync(`git check-ignore "${relativePath}"`, {
                cwd: repoRoot, encoding: 'utf8', stdio: 'pipe'
            });
            ignored = out.trim().length > 0;
        } catch (e2) {
            ignored = false;
        }
    }
    return { tracked, ignored };
}

function scanDir(dirPath, relPath = '') {
    try {
        const entries = fs.readdirSync(dirPath, { withFileTypes: true });
        for (const entry of entries) {
            if (entry.name === '.git' && relPath === '') continue;
            
            const fullPath = path.join(dirPath, entry.name);
            const entryRelPath = relPath ? path.join(relPath, entry.name).replace(/\\/g, '/') : entry.name;
            
            try {
                if (entry.isDirectory()) {
                    const stats = fs.statSync(fullPath);
                    if (!directories.has(entryRelPath)) {
                        directories.set(entryRelPath, {
                            path: entryRelPath,
                            name: entry.name,
                            type: 'directory',
                            depth: entryRelPath.split('/').length - 1,
                            lastModified: stats.mtime.toISOString(),
                            created: stats.birthtime.toISOString()
                        });
                    }
                    scanDir(fullPath, entryRelPath);
                } else if (entry.isFile()) {
                    processed++;
                    if (processed % 2000 === 0) {
                        console.log(`  Processed ${processed} files...`);
                    }
                    
                    const stats = fs.statSync(fullPath);
                    const ext = path.extname(entry.name);
                    const gitStatus = getGitStatus(entryRelPath);
                    
                    files.push({
                        path: entryRelPath,
                        name: entry.name,
                        type: 'file',
                        size: stats.size,
                        extension: ext ? ext.substring(1) : '',
                        depth: entryRelPath.split('/').length - 1,
                        lastModified: stats.mtime.toISOString(),
                        created: stats.birthtime.toISOString(),
                        gitTracked: gitStatus.tracked,
                        gitIgnored: gitStatus.ignored
                    });
                    totalSize += stats.size;
                }
            } catch (e) {
                continue;
            }
        }
    } catch (e) {
        return;
    }
}

console.log('Scanning repository...');
scanDir(repoRoot);

const elapsed = ((Date.now() - startTime) / 1000).toFixed(1);
console.log(`Scan complete: ${processed} files (${elapsed}s)`);
console.log('Organizing data...');

const dirsArray = Array.from(directories.values()).sort((a, b) => a.path.localeCompare(b.path));
files.sort((a, b) => a.path.localeCompare(b.path));

const tracked = files.filter(f => f.gitTracked).length;
const ignored = files.filter(f => f.gitIgnored).length;
const untracked = files.filter(f => !f.gitTracked && !f.gitIgnored).length;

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
        statistics: {
            gitTracked: tracked,
            gitIgnored: ignored,
            untracked: untracked
        }
    },
    files: files,
    directories: dirsArray
};

console.log('Saving inventory...');
fs.writeFileSync(outputPath, JSON.stringify(inventory, null, 2), 'utf8');

console.log('');
console.log('✅ Complete inventory generated!');
console.log(`   Total files: ${inventory.metadata.totalFiles.toLocaleString()}`);
console.log(`   - Tracked: ${tracked.toLocaleString()}`);
console.log(`   - Ignored: ${ignored.toLocaleString()}`);
console.log(`   - Untracked: ${untracked.toLocaleString()}`);
console.log(`   Total size: ${(totalSize / 1024 / 1024).toFixed(2)} MB`);
console.log(`   Duration: ${elapsed}s`);
