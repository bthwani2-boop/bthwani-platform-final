// ======================================================
// Complete Repository File Inventory Generator (Optimized)
// ======================================================
// Generates a COMPLETE inventory of ALL files on disk
// ======================================================

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const repoRoot = process.cwd();
const outputPath = path.join(repoRoot, 'registry', 'REPO_FILE_INVENTORY.json');
const outputDir = path.dirname(outputPath);

console.log('='.repeat(60));
console.log('Complete Repository File Inventory Generator');
console.log('(Scanning ALL files on disk, including ignored ones)');
console.log('='.repeat(60));
console.log(`Repository root: ${repoRoot}`);
console.log(`Output path: ${outputPath}`);
console.log('');

// Ensure output directory exists
if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
    console.log(`Created output directory: ${outputDir}`);
}

// Check git status for a file (optimized - batch check)
const gitStatusCache = new Map();

function getGitStatus(relativePath) {
    // Check cache first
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
        ignored = false;
    } catch (e) {
        // Not tracked, check if ignored
        try {
            const ignoredOutput = execSync(`git check-ignore "${relativePath}"`, {
                cwd: repoRoot,
                encoding: 'utf8',
                stdio: ['pipe', 'pipe', 'pipe']
            });
            ignored = ignoredOutput.trim().length > 0;
        } catch (e2) {
            // git check-ignore returns non-zero if not ignored
            ignored = false;
        }
    }
    
    const status = { tracked, ignored };
    gitStatusCache.set(relativePath, status);
    return status;
}

try {
    console.log('Starting complete disk scan...');
    console.log('This may take a few minutes for large repositories...');
    console.log('');
    
    const files = [];
    const directories = new Map();
    let totalSize = 0;
    let processed = 0;
    let skipped = 0;
    const startTime = Date.now();
    
    // Directories to always skip
    const alwaysSkip = [
        '.git',
        'node_modules/.cache',
        '.nx/.cache'
    ];
    
    function shouldSkipDir(relativePath) {
        for (const skip of alwaysSkip) {
            if (relativePath === skip || relativePath.startsWith(skip + '/')) {
                return true;
            }
        }
        return false;
    }
    
    function scanDirectory(dirPath, relativePath = '') {
        try {
            const entries = fs.readdirSync(dirPath, { withFileTypes: true });
            
            for (const entry of entries) {
                const entryName = entry.name;
                const fullPath = path.join(dirPath, entryName);
                const entryRelativePath = relativePath 
                    ? path.join(relativePath, entryName).replace(/\\/g, '/')
                    : entryName;
                
                // Skip .git directory entirely
                if (entryName === '.git' && relativePath === '') {
                    continue;
                }
                
                // Skip always-skip directories
                if (entry.isDirectory() && shouldSkipDir(entryRelativePath)) {
                    continue;
                }
                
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
                        if (processed % 1000 === 0) {
                            const elapsed = ((Date.now() - startTime) / 1000).toFixed(1);
                            console.log(`  Processed ${processed} files... (${elapsed}s elapsed)`);
                        }
                        
                        const fileStats = fs.statSync(fullPath);
                        const ext = path.extname(entryName);
                        
                        // Get git status (with error handling)
                        let gitStatus = { tracked: false, ignored: false };
                        try {
                            gitStatus = getGitStatus(entryRelativePath);
                        } catch (e) {
                            // If git check fails, assume untracked
                        }
                        
                        const fileInfo = {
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
                        };
                        
                        files.push(fileInfo);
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
    
    // Start scanning from repo root
    scanDirectory(repoRoot, '');
    
    const elapsed = ((Date.now() - startTime) / 1000).toFixed(1);
    console.log('');
    console.log(`Scan complete: ${processed} files processed, ${skipped} skipped (${elapsed}s)`);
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
    console.log('='.repeat(60));
    console.log('✅ Complete inventory generated successfully!');
    console.log('='.repeat(60));
    console.log(`   Total files: ${inventory.metadata.totalFiles.toLocaleString()}`);
    console.log(`   - Git tracked: ${trackedFiles.toLocaleString()}`);
    console.log(`   - Git ignored: ${ignoredFiles.toLocaleString()}`);
    console.log(`   - Untracked: ${untrackedFiles.toLocaleString()}`);
    console.log(`   Total directories: ${inventory.metadata.totalDirectories.toLocaleString()}`);
    console.log(`   Total size: ${(inventory.metadata.totalSize / 1024 / 1024).toFixed(2)} MB`);
    console.log(`   Scan duration: ${elapsed}s`);
    console.log(`   Output: ${outputPath}`);
    console.log('');
    console.log('📝 Note: This inventory includes ALL files on disk,');
    console.log('   including those ignored by .gitignore');
    console.log('='.repeat(60));
    
} catch (error) {
    console.error('');
    console.error('❌ Error:', error.message);
    console.error(error.stack);
    process.exit(1);
}
