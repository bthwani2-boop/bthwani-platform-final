#!/usr/bin/env tsx
/**
 * Generate comprehensive paths listing for file transfer operations
 * Creates files with all paths in multiple formats for maximum compatibility
 */

import * as fs from 'fs';
import * as path from 'path';

interface FileInfo {
  path: string;
  absolutePath: string;
  size: number;
  extension: string;
  depth: number;
}

interface DirectoryInfo {
  path: string;
  absolutePath: string;
  depth: number;
}

function main() {
  const repoRoot = process.cwd();
  console.log('📋 Generating comprehensive paths listing for transfer...');
  console.log('');

  // Read the comprehensive analysis JSON
  const analysisPath = path.join(repoRoot, 'REPO_COMPREHENSIVE_ANALYSIS.json');
  if (!fs.existsSync(analysisPath)) {
    console.error('❌ REPO_COMPREHENSIVE_ANALYSIS.json not found. Please run comprehensive-repo-analysis.ts first.');
    process.exit(1);
  }

  const analysisData = JSON.parse(fs.readFileSync(analysisPath, 'utf-8'));
  const files: FileInfo[] = analysisData.files || [];
  const directories: DirectoryInfo[] = analysisData.directories || [];

  console.log(`✅ Loaded ${files.length} files and ${directories.length} directories`);
  console.log('');

  // 1. Create paths list with Unix-style separators (for cross-platform compatibility)
  console.log('📝 Creating Unix-style paths list...');
  const unixPaths: string[] = [];
  unixPaths.push('# All File Paths (Unix-style)');
  unixPaths.push(`# Generated: ${new Date().toISOString()}`);
  unixPaths.push(`# Total Files: ${files.length}`);
  unixPaths.push('');
  
  files.forEach((file) => {
    const unixPath = file.path.replace(/\\/g, '/');
    unixPaths.push(unixPath);
  });

  const unixPathsFile = path.join(repoRoot, 'REPO_PATHS_UNIX.txt');
  fs.writeFileSync(unixPathsFile, unixPaths.join('\n'), 'utf-8');
  console.log(`✅ Saved: ${unixPathsFile}`);
  console.log('');

  // 2. Create paths list with Windows-style separators
  console.log('📝 Creating Windows-style paths list...');
  const windowsPaths: string[] = [];
  windowsPaths.push('# All File Paths (Windows-style)');
  windowsPaths.push(`# Generated: ${new Date().toISOString()}`);
  windowsPaths.push(`# Total Files: ${files.length}`);
  windowsPaths.push('');
  
  files.forEach((file) => {
    windowsPaths.push(file.path);
  });

  const windowsPathsFile = path.join(repoRoot, 'REPO_PATHS_WINDOWS.txt');
  fs.writeFileSync(windowsPathsFile, windowsPaths.join('\n'), 'utf-8');
  console.log(`✅ Saved: ${windowsPathsFile}`);
  console.log('');

  // 3. Create absolute paths list
  console.log('📝 Creating absolute paths list...');
  const absolutePaths: string[] = [];
  absolutePaths.push('# All Absolute File Paths');
  absolutePaths.push(`# Generated: ${new Date().toISOString()}`);
  absolutePaths.push(`# Total Files: ${files.length}`);
  absolutePaths.push(`# Repository Root: ${repoRoot}`);
  absolutePaths.push('');
  
  files.forEach((file) => {
    absolutePaths.push(file.absolutePath);
  });

  const absolutePathsFile = path.join(repoRoot, 'REPO_PATHS_ABSOLUTE.txt');
  fs.writeFileSync(absolutePathsFile, absolutePaths.join('\n'), 'utf-8');
  console.log(`✅ Saved: ${absolutePathsFile}`);
  console.log('');

  // 4. Create structured JSON for transfer operations
  console.log('📝 Creating transfer-ready JSON...');
  const transferData = {
    metadata: {
      generated: new Date().toISOString(),
      repositoryRoot: repoRoot,
      totalFiles: files.length,
      totalDirectories: directories.length,
      platform: process.platform,
    },
    files: files.map((file) => ({
      relativePath: file.path,
      relativePathUnix: file.path.replace(/\\/g, '/'),
      absolutePath: file.absolutePath,
      size: file.size,
      extension: file.extension,
      depth: file.depth,
    })),
    directories: directories.map((dir) => ({
      relativePath: dir.path,
      relativePathUnix: dir.path.replace(/\\/g, '/'),
      absolutePath: dir.absolutePath,
      depth: dir.depth,
    })),
    // Group by directory for easier processing
    byDirectory: {} as { [key: string]: string[] },
  };

  // Group files by directory
  files.forEach((file) => {
    const dirPath = path.dirname(file.path);
    const dirKey = dirPath === '.' ? 'root' : dirPath.replace(/\\/g, '/');
    if (!transferData.byDirectory[dirKey]) {
      transferData.byDirectory[dirKey] = [];
    }
    transferData.byDirectory[dirKey].push(file.path.replace(/\\/g, '/'));
  });

  const transferJsonFile = path.join(repoRoot, 'REPO_PATHS_TRANSFER.json');
  fs.writeFileSync(transferJsonFile, JSON.stringify(transferData, null, 2), 'utf-8');
  console.log(`✅ Saved: ${transferJsonFile}`);
  console.log('');

  // 5. Create CSV for spreadsheet applications
  console.log('📝 Creating CSV file...');
  const csvLines: string[] = [];
  csvLines.push('Relative Path,Relative Path (Unix),Absolute Path,Size (bytes),Extension,Depth');
  
  files.forEach((file) => {
    const unixPath = file.path.replace(/\\/g, '/');
    // Escape commas and quotes in CSV
    const escapeCsv = (str: string) => {
      if (str.includes(',') || str.includes('"') || str.includes('\n')) {
        return `"${str.replace(/"/g, '""')}"`;
      }
      return str;
    };
    csvLines.push(
      `${escapeCsv(file.path)},${escapeCsv(unixPath)},${escapeCsv(file.absolutePath)},${file.size},${file.extension},${file.depth}`
    );
  });

  const csvFile = path.join(repoRoot, 'REPO_PATHS_TRANSFER.csv');
  fs.writeFileSync(csvFile, csvLines.join('\n'), 'utf-8');
  console.log(`✅ Saved: ${csvFile}`);
  console.log('');

  // 6. Create a manifest file for easy reference
  console.log('📝 Creating manifest file...');
  const manifest = {
    generated: new Date().toISOString(),
    repositoryRoot: repoRoot,
    statistics: {
      totalFiles: files.length,
      totalDirectories: directories.length,
      totalSize: files.reduce((sum, f) => sum + f.size, 0),
    },
    files: {
      unixPaths: 'REPO_PATHS_UNIX.txt',
      windowsPaths: 'REPO_PATHS_WINDOWS.txt',
      absolutePaths: 'REPO_PATHS_ABSOLUTE.txt',
      transferJson: 'REPO_PATHS_TRANSFER.json',
      csv: 'REPO_PATHS_TRANSFER.csv',
      comprehensiveAnalysis: 'REPO_COMPREHENSIVE_ANALYSIS.json',
    },
    usage: {
      unixPaths: 'Use for cross-platform scripts and Linux/Mac operations',
      windowsPaths: 'Use for Windows-specific operations',
      absolutePaths: 'Use when you need full file system paths',
      transferJson: 'Use for programmatic access and transfer operations',
      csv: 'Use for spreadsheet analysis and filtering',
    },
  };

  const manifestFile = path.join(repoRoot, 'REPO_PATHS_MANIFEST.json');
  fs.writeFileSync(manifestFile, JSON.stringify(manifest, null, 2), 'utf-8');
  console.log(`✅ Saved: ${manifestFile}`);
  console.log('');

  console.log('✨ Paths listing generation complete!');
  console.log('');
  console.log('📄 Generated files:');
  console.log(`   1. ${path.basename(unixPathsFile)} - Unix-style paths`);
  console.log(`   2. ${path.basename(windowsPathsFile)} - Windows-style paths`);
  console.log(`   3. ${path.basename(absolutePathsFile)} - Absolute paths`);
  console.log(`   4. ${path.basename(transferJsonFile)} - Transfer-ready JSON`);
  console.log(`   5. ${path.basename(csvFile)} - CSV format`);
  console.log(`   6. ${path.basename(manifestFile)} - Manifest file`);
  console.log('');
  console.log('💡 All paths are saved with 100% accuracy and ready for transfer operations.');
}

if (require.main === module) {
  main();
}

