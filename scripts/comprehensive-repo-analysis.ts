#!/usr/bin/env tsx
/**
 * Comprehensive Repository Analysis Script
 * Analyzes and maps all files and folders in the BThwani Platform repository
 */

import * as fs from 'fs';
import * as path from 'path';

interface FileInfo {
  path: string;
  relativePath: string;
  type: 'file' | 'directory';
  size?: number;
  extension?: string;
  depth: number;
}

interface DirectoryStructure {
  [key: string]: {
    files: FileInfo[];
    subdirectories: string[];
    totalFiles: number;
    totalSize: number;
  };
}

const IGNORE_PATTERNS = [
  'node_modules',
  '.git',
  '.nx',
  'dist',
  'build',
  '.next',
  'coverage',
  '.turbo',
  '.vscode',
  '.idea',
  '*.log',
  '.DS_Store',
  'Thumbs.db',
];

function shouldIgnore(filePath: string): boolean {
  const normalized = filePath.replace(/\\/g, '/');
  return IGNORE_PATTERNS.some((pattern) => {
    if (pattern.includes('*')) {
      const regex = new RegExp(pattern.replace(/\*/g, '.*'));
      return regex.test(normalized);
    }
    return normalized.includes(pattern);
  });
}

function getAllFilesAndFolders(
  dir: string,
  baseDir: string,
  depth: number = 0,
  maxDepth: number = 20
): FileInfo[] {
  const results: FileInfo[] = [];
  
  if (depth > maxDepth || shouldIgnore(dir)) {
    return results;
  }

  try {
    const entries = fs.readdirSync(dir, { withFileTypes: true });

    for (const entry of entries) {
      const fullPath = path.join(dir, entry.name);
      const relativePath = path.relative(baseDir, fullPath);

      if (shouldIgnore(fullPath)) {
        continue;
      }

      if (entry.isDirectory()) {
        const dirInfo: FileInfo = {
          path: fullPath,
          relativePath: relativePath,
          type: 'directory',
          depth: depth,
        };
        results.push(dirInfo);

        // Recursively get subdirectory contents
        const subResults = getAllFilesAndFolders(
          fullPath,
          baseDir,
          depth + 1,
          maxDepth
        );
        results.push(...subResults);
      } else if (entry.isFile()) {
        try {
          const stats = fs.statSync(fullPath);
          const ext = path.extname(entry.name).slice(1) || 'no-extension';
          
          const fileInfo: FileInfo = {
            path: fullPath,
            relativePath: relativePath,
            type: 'file',
            size: stats.size,
            extension: ext,
            depth: depth,
          };
          results.push(fileInfo);
        } catch (err) {
          // Skip files that can't be accessed
          console.warn(`Warning: Could not access ${fullPath}`);
        }
      }
    }
  } catch (err) {
    console.warn(`Warning: Could not read directory ${dir}`);
  }

  return results;
}

function organizeByDirectory(items: FileInfo[]): DirectoryStructure {
  const structure: DirectoryStructure = {};

  for (const item of items) {
    const dirPath = path.dirname(item.relativePath);
    const dirKey = dirPath === '.' ? 'root' : dirPath;

    if (!structure[dirKey]) {
      structure[dirKey] = {
        files: [],
        subdirectories: [],
        totalFiles: 0,
        totalSize: 0,
      };
    }

    if (item.type === 'file') {
      structure[dirKey].files.push(item);
      structure[dirKey].totalFiles++;
      structure[dirKey].totalSize += item.size || 0;
    } else if (item.type === 'directory') {
      if (!structure[dirKey].subdirectories.includes(item.relativePath)) {
        structure[dirKey].subdirectories.push(item.relativePath);
      }
    }
  }

  return structure;
}

function generateReport(
  allItems: FileInfo[],
  structure: DirectoryStructure
): string {
  const report: string[] = [];
  const timestamp = new Date().toISOString();

  report.push('# 📊 BThwani Platform - Comprehensive Repository Analysis');
  report.push('');
  report.push(`**Generated:** ${timestamp}`);
  report.push(`**Total Items Analyzed:** ${allItems.length}`);
  report.push('');

  // Statistics
  const files = allItems.filter((item) => item.type === 'file');
  const directories = allItems.filter((item) => item.type === 'directory');
  const totalSize = files.reduce((sum, file) => sum + (file.size || 0), 0);

  // Extension statistics
  const extensionStats: { [ext: string]: { count: number; size: number } } = {};
  files.forEach((file) => {
    const ext = file.extension || 'no-extension';
    if (!extensionStats[ext]) {
      extensionStats[ext] = { count: 0, size: 0 };
    }
    extensionStats[ext].count++;
    extensionStats[ext].size += file.size || 0;
  });

  report.push('## 📈 Statistics');
  report.push('');
  report.push(`- **Total Files:** ${files.length}`);
  report.push(`- **Total Directories:** ${directories.length}`);
  report.push(`- **Total Size:** ${(totalSize / 1024 / 1024).toFixed(2)} MB`);
  report.push(`- **Unique Extensions:** ${Object.keys(extensionStats).length}`);
  report.push('');

  // Top extensions
  report.push('### Top 10 File Extensions by Count');
  report.push('');
  report.push('| Extension | Count | Size (MB) |');
  report.push('|-----------|-------|-----------|');
  const sortedExtensions = Object.entries(extensionStats)
    .sort((a, b) => b[1].count - a[1].count)
    .slice(0, 10);
  sortedExtensions.forEach(([ext, stats]) => {
    report.push(
      `| ${ext} | ${stats.count} | ${(stats.size / 1024 / 1024).toFixed(2)} |`
    );
  });
  report.push('');

  // Directory structure
  report.push('## 📁 Directory Structure');
  report.push('');
  report.push('### Root Level Directories');
  report.push('');
  const rootDirs = Object.keys(structure)
    .filter((key) => !key.includes(path.sep) || key === 'root')
    .sort();
  rootDirs.forEach((dir) => {
    const info = structure[dir];
    report.push(`- **${dir === 'root' ? '/' : dir}/**`);
    report.push(`  - Files: ${info.totalFiles}`);
    report.push(`  - Size: ${(info.totalSize / 1024).toFixed(2)} KB`);
    report.push(`  - Subdirectories: ${info.subdirectories.length}`);
    report.push('');
  });

  // Complete file listing by directory
  report.push('## 📋 Complete File Listing');
  report.push('');
  report.push('### Organized by Directory');
  report.push('');

  const sortedDirs = Object.keys(structure).sort();
  for (const dir of sortedDirs) {
    const info = structure[dir];
    if (info.files.length === 0 && info.subdirectories.length === 0) {
      continue;
    }

    report.push(`#### \`${dir === 'root' ? '/' : dir}/\``);
    report.push('');
    report.push(`**Files:** ${info.totalFiles} | **Size:** ${(info.totalSize / 1024).toFixed(2)} KB`);
    report.push('');

    if (info.files.length > 0) {
      report.push('**Files:**');
      report.push('```');
      info.files
        .sort((a, b) => a.relativePath.localeCompare(b.relativePath))
        .forEach((file) => {
          const sizeStr = file.size
            ? ` (${(file.size / 1024).toFixed(2)} KB)`
            : '';
          report.push(`  ${file.relativePath}${sizeStr}`);
        });
      report.push('```');
      report.push('');
    }

    if (info.subdirectories.length > 0) {
      report.push('**Subdirectories:**');
      report.push('```');
      info.subdirectories
        .sort()
        .forEach((subdir) => {
          report.push(`  ${subdir}/`);
        });
      report.push('```');
      report.push('');
    }
  }

  // Complete path listing
  report.push('## 🔍 Complete Path Listing');
  report.push('');
  report.push('### All Files (Sorted by Path)');
  report.push('');
  report.push('```');
  files
    .sort((a, b) => a.relativePath.localeCompare(b.relativePath))
    .forEach((file) => {
      report.push(file.relativePath);
    });
  report.push('```');
  report.push('');

  report.push('### All Directories (Sorted by Path)');
  report.push('');
  report.push('```');
  directories
    .sort((a, b) => a.relativePath.localeCompare(b.relativePath))
    .forEach((dir) => {
      report.push(dir.relativePath);
    });
  report.push('```');
  report.push('');

  // JSON export
  report.push('## 📦 JSON Export');
  report.push('');
  report.push('The complete analysis data is also available in JSON format.');
  report.push('');

  return report.join('\n');
}

function generateJSONExport(allItems: FileInfo[]): object {
  const files = allItems.filter((item) => item.type === 'file');
  const directories = allItems.filter((item) => item.type === 'directory');

  return {
    metadata: {
      generated: new Date().toISOString(),
      totalFiles: files.length,
      totalDirectories: directories.length,
      totalSize: files.reduce((sum, file) => sum + (file.size || 0), 0),
    },
    files: files.map((file) => ({
      path: file.relativePath,
      absolutePath: file.path,
      size: file.size,
      extension: file.extension,
      depth: file.depth,
    })),
    directories: directories.map((dir) => ({
      path: dir.relativePath,
      absolutePath: dir.path,
      depth: dir.depth,
    })),
    structure: organizeByDirectory(allItems),
  };
}

function main() {
  const repoRoot = process.cwd();
  console.log(`🔍 Starting comprehensive analysis of: ${repoRoot}`);
  console.log('');

  console.log('📂 Scanning repository...');
  const allItems = getAllFilesAndFolders(repoRoot, repoRoot);
  console.log(`✅ Found ${allItems.length} items`);
  console.log('');

  console.log('📊 Organizing structure...');
  const structure = organizeByDirectory(allItems);
  console.log(`✅ Organized into ${Object.keys(structure).length} directories`);
  console.log('');

  console.log('📝 Generating report...');
  const report = generateReport(allItems, structure);
  const reportPath = path.join(repoRoot, 'REPO_COMPREHENSIVE_ANALYSIS.md');
  fs.writeFileSync(reportPath, report, 'utf-8');
  console.log(`✅ Report saved to: ${reportPath}`);
  console.log('');

  console.log('💾 Generating JSON export...');
  const jsonData = generateJSONExport(allItems);
  const jsonPath = path.join(repoRoot, 'REPO_COMPREHENSIVE_ANALYSIS.json');
  fs.writeFileSync(jsonPath, JSON.stringify(jsonData, null, 2), 'utf-8');
  console.log(`✅ JSON export saved to: ${jsonPath}`);
  console.log('');

  // Generate simplified path listing
  console.log('📋 Generating path listing...');
  const pathListing: string[] = [];
  pathListing.push('# Complete Repository Path Listing');
  pathListing.push('');
  pathListing.push(`Generated: ${new Date().toISOString()}`);
  pathListing.push('');
  pathListing.push('## All Files');
  pathListing.push('');
  allItems
    .filter((item) => item.type === 'file')
    .sort((a, b) => a.relativePath.localeCompare(b.relativePath))
    .forEach((file) => {
      pathListing.push(file.relativePath);
    });
  pathListing.push('');
  pathListing.push('## All Directories');
  pathListing.push('');
  allItems
    .filter((item) => item.type === 'directory')
    .sort((a, b) => a.relativePath.localeCompare(b.relativePath))
    .forEach((dir) => {
      pathListing.push(dir.relativePath);
    });

  const pathListingPath = path.join(repoRoot, 'REPO_PATHS_LISTING.txt');
  fs.writeFileSync(pathListingPath, pathListing.join('\n'), 'utf-8');
  console.log(`✅ Path listing saved to: ${pathListingPath}`);
  console.log('');

  console.log('✨ Analysis complete!');
  console.log('');
  console.log('📄 Generated files:');
  console.log(`   - ${reportPath}`);
  console.log(`   - ${jsonPath}`);
  console.log(`   - ${pathListingPath}`);
}

if (require.main === module) {
  main();
}

