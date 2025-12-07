// ======================================================
// Complete Repository File Inventory Generator
// ======================================================
// Generates a COMPLETE inventory of ALL files on disk
// including ignored files (but marked as ignored)
// ======================================================

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const repoRoot = process.cwd();
const outputPath = path.join(repoRoot, 'registry', 'REPO_FILE_INVENTORY.json');
const outputDir = path.dirname(outputPath);

console.log('Complete Repository File Inventory Generator');
console.log('(Includes ALL files on disk, even ignored ones)');
console.log(`Repository root: ${repoRoot}`);
console.log(`Output path: ${outputPath}`);
console.log('');

// Ensure output directory exists
if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
    console.log(`Created output directory: ${outputDir}`);
}

// Get git ignore patterns
function getGitIgnorePatterns(rootDir) {
    const patterns = [];
    const gitignorePath = path.join(rootDir, '.gitignore');
    
    if (fs.existsSync(gitignorePath)) {
        const content = fs.readFileSync(gitignorePath, 'utf8');
        const lines = content.split(/\r?\n/);
        
        for (const line of lines) {
            const trimmed = line.trim();
            if (trimmed && !trimmed.startsWith('#')) {
                patterns.push(trimmed);
            }
        }
    }
    
    return patterns;
}

// Check if path matches gitignore pattern (not used, but kept for reference)
function matchesIgnorePattern(relativePath, patterns) {
    // Always ignore .git directory
    if (relativePath.startsWith('.git/') || relativePath === '.git') {
        return true;
    }
    return false;
}

// Check git status
function getGitStatus(relativePath) {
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
    
    return { tracked, ignored };
}

try {
    console.log('Scanning ALL files on disk (including ignored files)...');
    
    const files = [];
    const directories = new Map();
    let totalSize = 0;
    let processed = 0;
    let skipped = 0;
    
    // Directories to always skip (even if not in .gitignore)
    const alwaysSkip = [
        '.git',
        'node_modules/.cache',
        '.nx/.cache'
    ];
    
    function shouldSkipDir(dirPath, relativePath) {
        // Check always skip list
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
                if (entry.isDirectory() && shouldSkipDir(fullPath, entryRelativePath)) {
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
                        if (processed % 500 === 0) {
                            console.log(`  Processed ${processed} files... (skipped: ${skipped})`);
                        }
                        
                        const fileStats = fs.statSync(fullPath);
                        const ext = path.extname(entryName);
                        
                        // Get git status (with error handling)
                        let gitStatus = { tracked: false, ignored: false };
                        try {
                            gitStatus = getGitStatus(entryRelativePath);
                        } catch (e) {
                            // If git check fails, assume untracked
                            gitStatus = { tracked: false, ignored: false };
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
    console.log('Starting deep scan...');
    scanDirectory(repoRoot, '');
    
    console.log(`Scan complete: ${processed} files processed, ${skipped} skipped`);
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
    console.log('✅ Complete inventory generated successfully!');
    console.log(`   Total files: ${inventory.metadata.totalFiles}`);
    console.log(`   - Git tracked: ${trackedFiles}`);
    console.log(`   - Git ignored: ${ignoredFiles}`);
    console.log(`   - Untracked: ${untrackedFiles}`);
    console.log(`   Total directories: ${inventory.metadata.totalDirectories}`);
    console.log(`   Total size: ${(inventory.metadata.totalSize / 1024 / 1024).toFixed(2)} MB`);
    console.log(`   Output: ${outputPath}`);
    console.log('');
    console.log('📝 Note: This inventory includes ALL files on disk,');
    console.log('   including those ignored by .gitignore');
    
} catch (error) {
    console.error('❌ Error:', error.message);
    console.error(error.stack);
    process.exit(1);
}
