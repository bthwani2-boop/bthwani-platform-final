// ======================================================
// Repository File Inventory Generator (Node.js)
// ======================================================
// Generates a complete inventory using git commands
// ======================================================

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const repoRoot = process.cwd();
const outputPath = path.join(repoRoot, 'registry', 'REPO_FILE_INVENTORY.json');
const outputDir = path.dirname(outputPath);

console.log('Repository File Inventory Generator');
console.log(`Repository root: ${repoRoot}`);
console.log(`Output path: ${outputPath}`);
console.log('');

// Ensure output directory exists
if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
    console.log(`Created output directory: ${outputDir}`);
}

try {
    console.log('Collecting files from git...');
    
    // Get all tracked files
    let trackedFiles = [];
    try {
        const trackedOutput = execSync('git ls-files', { 
            cwd: repoRoot, 
            encoding: 'utf8',
            stdio: ['pipe', 'pipe', 'pipe']
        });
        trackedFiles = trackedOutput.trim().split('\n').filter(f => f);
    } catch (e) {
        console.log('Warning: git ls-files failed');
    }
    
    // Get untracked but not ignored files
    let untrackedFiles = [];
    try {
        const untrackedOutput = execSync('git ls-files --others --exclude-standard', { 
            cwd: repoRoot, 
            encoding: 'utf8',
            stdio: ['pipe', 'pipe', 'pipe']
        });
        untrackedFiles = untrackedOutput.trim().split('\n').filter(f => f);
    } catch (e) {
        console.log('Warning: git ls-files --others failed');
    }
    
    const allFiles = [...new Set([...trackedFiles, ...untrackedFiles])].sort();
    
    console.log(`Found ${allFiles.length} files`);
    console.log('Processing files...');
    
    const files = [];
    const directories = new Map();
    let totalSize = 0;
    
    let processed = 0;
    for (const filePath of allFiles) {
        processed++;
        if (processed % 100 === 0) {
            console.log(`  Processed ${processed} / ${allFiles.length} files...`);
        }
        
        const fullPath = path.join(repoRoot, filePath);
        if (fs.existsSync(fullPath)) {
            try {
                const stats = fs.statSync(fullPath);
                if (stats.isFile()) {
                    // Collect directory information
                    const pathParts = filePath.split(/[\\/]/);
                    
                    let currentDir = '';
                    for (let i = 0; i < pathParts.length - 1; i++) {
                        if (i === 0) {
                            currentDir = pathParts[i];
                        } else {
                            currentDir = currentDir + '/' + pathParts[i];
                        }
                        
                        if (!directories.has(currentDir)) {
                            const dirFullPath = path.join(repoRoot, currentDir);
                            if (fs.existsSync(dirFullPath)) {
                                try {
                                    const dirStats = fs.statSync(dirFullPath);
                                    directories.set(currentDir, {
                                        path: currentDir,
                                        name: pathParts[i],
                                        type: 'directory',
                                        depth: i,
                                        lastModified: dirStats.mtime.toISOString(),
                                        created: dirStats.birthtime.toISOString()
                                    });
                                } catch (e) {
                                    // Skip if can't access
                                }
                            }
                        }
                    }
                    
                    // Add file information
                    const ext = path.extname(filePath);
                    const fileInfo = {
                        path: filePath,
                        name: path.basename(filePath),
                        type: 'file',
                        size: stats.size,
                        extension: ext ? ext.substring(1) : '',
                        depth: pathParts.length - 1,
                        lastModified: stats.mtime.toISOString(),
                        created: stats.birthtime.toISOString()
                    };
                    files.push(fileInfo);
                    totalSize += stats.size;
                }
            } catch (e) {
                // Skip files we can't access
                continue;
            }
        }
    }
    
    console.log('Organizing data...');
    
    // Convert directories map to array and sort
    const dirsArray = Array.from(directories.values()).sort((a, b) => 
        a.path.localeCompare(b.path)
    );
    
    // Sort files
    files.sort((a, b) => a.path.localeCompare(b.path));
    
    // Build inventory
    const inventory = {
        metadata: {
            generated: new Date().toISOString(),
            repositoryRoot: repoRoot,
            totalFiles: files.length,
            totalDirectories: dirsArray.length,
            totalSize: totalSize,
            version: '1.0.0'
        },
        files: files,
        directories: dirsArray
    };
    
    console.log('Saving inventory...');
    
    // Save to JSON
    fs.writeFileSync(outputPath, JSON.stringify(inventory, null, 2), 'utf8');
    
    console.log('');
    console.log('Inventory generated successfully!');
    console.log(`  Files: ${inventory.metadata.totalFiles}`);
    console.log(`  Directories: ${inventory.metadata.totalDirectories}`);
    console.log(`  Total size: ${(inventory.metadata.totalSize / 1024 / 1024).toFixed(2)} MB`);
    console.log(`  Output: ${outputPath}`);
    
} catch (error) {
    console.error('Error:', error.message);
    process.exit(1);
}
