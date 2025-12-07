#!/usr/bin/env tsx
/**
 * Comprehensive Scripts Usage Analysis
 * Analyzes all scripts in scripts/ directory to identify:
 * - Total count by type
 * - Scripts referenced in package.json
 * - Scripts called by other scripts
 * - Broken/obsolete scripts (by naming patterns)
 * - Duplicate functionality
 * - Unused scripts
 */

import * as fs from 'fs';
import * as path from 'path';

interface ScriptAnalysis {
  file: string;
  relativePath: string;
  type: 'ps1' | 'ts' | 'js' | 'py' | 'bat' | 'sh' | 'mjs' | 'md';
  size: number;
  lines: number;
  referencedInPackageJson: boolean;
  referencedByOtherScripts: string[];
  hasBrokenPattern: boolean;
  hasTempPattern: boolean;
  hasFinalPattern: boolean;
  hasWavePattern: boolean;
  hasLegacyPattern: boolean;
  hasObsoletePattern: boolean;
  lastModified: Date;
  category: string;
}

interface AnalysisResults {
  total: number;
  byType: Record<string, number>;
  referencedInPackageJson: ScriptAnalysis[];
  notReferencedInPackageJson: ScriptAnalysis[];
  referencedByScripts: ScriptAnalysis[];
  notReferencedAnywhere: ScriptAnalysis[];
  broken: ScriptAnalysis[];
  temp: ScriptAnalysis[];
  final: ScriptAnalysis[];
  wave: ScriptAnalysis[];
  duplicates: Array<{ files: string[]; pattern: string }>;
  summary: {
    active: number;
    obsolete: number;
    cleanupCandidates: number;
    keep: number;
  };
}

const REPO_ROOT = process.cwd();
const SCRIPTS_DIR = path.join(REPO_ROOT, 'scripts');
const PACKAGE_JSON_PATH = path.join(REPO_ROOT, 'package.json');

function getAllScripts(): string[] {
  const scripts: string[] = [];
  
  function walkDir(dir: string): void {
    const entries = fs.readdirSync(dir, { withFileTypes: true });
    
    for (const entry of entries) {
      const fullPath = path.join(dir, entry.name);
      const relPath = path.relative(SCRIPTS_DIR, fullPath);
      
      // Skip node_modules, .git, etc.
      if (entry.name.startsWith('.') || entry.name === 'node_modules') {
        continue;
      }
      
      if (entry.isDirectory()) {
        walkDir(fullPath);
      } else {
        const ext = path.extname(entry.name).toLowerCase();
        if (['.ps1', '.ts', '.js', '.py', '.bat', '.sh', '.mjs'].includes(ext)) {
          scripts.push(fullPath);
        }
      }
    }
  }
  
  walkDir(SCRIPTS_DIR);
  return scripts;
}

function getScriptType(filePath: string): ScriptAnalysis['type'] {
  const ext = path.extname(filePath).toLowerCase().slice(1);
  if (ext === 'ps1' || ext === 'ts' || ext === 'js' || ext === 'py' || ext === 'bat' || ext === 'sh' || ext === 'mjs') {
    return ext as ScriptAnalysis['type'];
  }
  return 'js';
}

function analyzeScript(filePath: string): ScriptAnalysis {
  const relPath = path.relative(REPO_ROOT, filePath);
  const fileName = path.basename(filePath);
  const stats = fs.statSync(filePath);
  const content = fs.readFileSync(filePath, 'utf-8');
  const lines = content.split('\n').length;
  
  const analysis: ScriptAnalysis = {
    file: fileName,
    relativePath: relPath,
    type: getScriptType(filePath),
    size: stats.size,
    lines,
    referencedInPackageJson: false,
    referencedByOtherScripts: [],
    hasBrokenPattern: fileName.toLowerCase().includes('broken'),
    hasTempPattern: fileName.toLowerCase().includes('temp'),
    hasFinalPattern: fileName.toLowerCase().match(/\bfinal\b/i) !== null,
    hasWavePattern: fileName.toLowerCase().includes('wave'),
    hasLegacyPattern: fileName.toLowerCase().includes('legacy'),
    hasObsoletePattern: fileName.toLowerCase().match(/\b(old|deprecated|obsolete|unused)\b/i) !== null,
    lastModified: stats.mtime,
    category: categorizeScript(fileName, content),
  };
  
  return analysis;
}

function categorizeScript(fileName: string, content: string): string {
  const lower = fileName.toLowerCase();
  
  if (lower.includes('guard')) return 'Guards';
  if (lower.includes('orchestrator')) return 'Orchestrator';
  if (lower.includes('cleanup')) return 'Cleanup';
  if (lower.includes('build')) return 'Build';
  if (lower.includes('check') || lower.includes('verify')) return 'Validation';
  if (lower.includes('extract')) return 'Extraction';
  if (lower.includes('apply') || lower.includes('fix')) return 'Apply/Fix';
  if (lower.includes('generate')) return 'Generation';
  if (lower.includes('analyze') || lower.includes('analysis')) return 'Analysis';
  if (lower.includes('test') || lower.includes('performance')) return 'Testing';
  if (lower.includes('monitor') || lower.includes('health')) return 'Monitoring';
  if (lower.includes('deploy')) return 'Deployment';
  if (lower.includes('migrate')) return 'Migration';
  if (lower.includes('ops') || lower.includes('operations')) return 'Operations';
  if (lower.includes('ssot') || lower.includes('master')) return 'SSOT/Master';
  if (lower.includes('commit')) return 'Git Utilities';
  if (lower.includes('terminal') || lower.includes('cursor') || lower.includes('agent')) return 'Dev Tools';
  if (lower.includes('temp') || lower.includes('broken')) return 'Temporary/Broken';
  
  return 'Other';
}

function checkPackageJsonReferences(analyses: ScriptAnalysis[]): void {
  if (!fs.existsSync(PACKAGE_JSON_PATH)) {
    console.warn('⚠️  package.json not found');
    return;
  }
  
  const pkgContent = fs.readFileSync(PACKAGE_JSON_PATH, 'utf-8');
  const pkg = JSON.parse(pkgContent);
  
  // Check scripts section
  const scriptsContent = JSON.stringify(pkg.scripts || {});
  
  for (const analysis of analyses) {
    // Check if script path is referenced
    const patterns = [
      analysis.relativePath.replace(/\\/g, '/'),
      analysis.relativePath.replace(/\\/g, '\\'),
      `scripts/${path.basename(analysis.file)}`,
      analysis.file,
    ];
    
    for (const pattern of patterns) {
      if (scriptsContent.includes(pattern)) {
        analysis.referencedInPackageJson = true;
        break;
      }
    }
  }
}

function checkCrossReferences(analyses: ScriptAnalysis[]): void {
  const fileMap = new Map<string, ScriptAnalysis>();
  
  for (const analysis of analyses) {
    fileMap.set(analysis.file, analysis);
    fileMap.set(analysis.relativePath.replace(/\\/g, '/'), analysis);
    fileMap.set(analysis.relativePath.replace(/\\/g, '\\'), analysis);
  }
  
  for (const analysis of analyses) {
    if (analysis.type === 'md') continue;
    
    const content = fs.readFileSync(path.join(REPO_ROOT, analysis.relativePath), 'utf-8');
    
    for (const [refPath, refAnalysis] of fileMap.entries()) {
      if (refAnalysis === analysis) continue;
      
      // Check various reference patterns
      const patterns = [
        new RegExp(`["']${refPath.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}["']`, 'i'),
        new RegExp(`\\./${refPath.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`, 'i'),
        new RegExp(`\\.\\./${refPath.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`, 'i'),
        new RegExp(`\\b${refAnalysis.file.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i'),
      ];
      
      for (const pattern of patterns) {
        if (pattern.test(content)) {
          if (!analysis.referencedByOtherScripts.includes(refAnalysis.relativePath)) {
            analysis.referencedByOtherScripts.push(refAnalysis.relativePath);
          }
          break;
        }
      }
    }
  }
}

function findDuplicates(analyses: ScriptAnalysis[]): Array<{ files: string[]; pattern: string }> {
  const duplicates: Array<{ files: string[]; pattern: string }> = [];
  const seen = new Map<string, string[]>();
  
  // Group by base name patterns
  for (const analysis of analyses) {
    const baseName = analysis.file.replace(/\.[^.]+$/, '').toLowerCase();
    
    // Extract core pattern (remove suffixes like -enhanced, -comprehensive, etc.)
    const corePattern = baseName
      .replace(/-enhanced$/, '')
      .replace(/-comprehensive$/, '')
      .replace(/-simple$/, '')
      .replace(/-final$/, '')
      .replace(/^final-/, '');
    
    if (!seen.has(corePattern)) {
      seen.set(corePattern, []);
    }
    seen.get(corePattern)!.push(analysis.relativePath);
  }
  
  // Find patterns with multiple files
  for (const [pattern, files] of seen.entries()) {
    if (files.length > 1) {
      duplicates.push({ pattern, files });
    }
  }
  
  return duplicates;
}

function generateReport(results: AnalysisResults): string {
  const lines: string[] = [];
  
  lines.push('# Scripts Usage Analysis Report');
  lines.push(`Generated: ${new Date().toISOString()}`);
  lines.push('');
  
  // Summary
  lines.push('## 📊 Summary');
  lines.push('');
  lines.push('| Metric | Count | Percentage |');
  lines.push('|--------|-------|------------|');
  lines.push(`| **Total Scripts** | ${results.total} | 100% |`);
  lines.push(`| **Active (Keep)** | ${results.summary.keep} | ${((results.summary.keep / results.total) * 100).toFixed(1)}% |`);
  lines.push(`| **Obsolete** | ${results.summary.obsolete} | ${((results.summary.obsolete / results.total) * 100).toFixed(1)}% |`);
  lines.push(`| **Cleanup Candidates** | ${results.summary.cleanupCandidates} | ${((results.summary.cleanupCandidates / results.total) * 100).toFixed(1)}% |`);
  lines.push('');
  
  // By Type
  lines.push('## 📁 Scripts by Type');
  lines.push('');
  lines.push('| Type | Count |');
  lines.push('|------|-------|');
  for (const [type, count] of Object.entries(results.byType).sort((a, b) => b[1] - a[1])) {
    lines.push(`| ${type} | ${count} |`);
  }
  lines.push('');
  
  // Referenced in package.json
  lines.push(`## ✅ Referenced in package.json (${results.referencedInPackageJson.length})`);
  lines.push('');
  for (const script of results.referencedInPackageJson) {
    lines.push(`- \`${script.relativePath}\` (${script.type}, ${script.lines} lines)`);
  }
  lines.push('');
  
  // Not referenced
  lines.push(`## ❌ NOT Referenced in package.json (${results.notReferencedInPackageJson.length})`);
  lines.push('');
  for (const script of results.notReferencedInPackageJson.slice(0, 50)) {
    const refs = script.referencedByOtherScripts.length > 0 
      ? ` *(referenced by ${script.referencedByOtherScripts.length} other script(s))*`
      : '';
    lines.push(`- \`${script.relativePath}\`${refs}`);
  }
  if (results.notReferencedInPackageJson.length > 50) {
    lines.push(`\n*... and ${results.notReferencedInPackageJson.length - 50} more*`);
  }
  lines.push('');
  
  // Not referenced anywhere
  lines.push(`## 🗑️  NOT Referenced ANYWHERE (Cleanup Candidates: ${results.notReferencedAnywhere.length})`);
  lines.push('');
  for (const script of results.notReferencedAnywhere) {
    const flags: string[] = [];
    if (script.hasBrokenPattern) flags.push('🚫broken');
    if (script.hasTempPattern) flags.push('📝temp');
    if (script.hasFinalPattern) flags.push('🏁final');
    if (script.hasWavePattern) flags.push('🌊wave');
    const flagStr = flags.length > 0 ? ` ${flags.join(' ')}` : '';
    lines.push(`- \`${script.relativePath}\` (${script.category}, ${script.type}, ${script.lines} lines)${flagStr}`);
  }
  lines.push('');
  
  // Broken scripts
  lines.push(`## 🚫 Broken Scripts (${results.broken.length})`);
  lines.push('');
  for (const script of results.broken) {
    lines.push(`- \`${script.relativePath}\``);
  }
  lines.push('');
  
  // Temp scripts
  lines.push(`## 📝 Temp Scripts (${results.temp.length})`);
  lines.push('');
  for (const script of results.temp) {
    lines.push(`- \`${script.relativePath}\``);
  }
  lines.push('');
  
  // Final scripts (likely one-time execution)
  lines.push(`## 🏁 Final Scripts (${results.final.length}) - Likely One-Time Execution`);
  lines.push('');
  for (const script of results.final) {
    lines.push(`- \`${script.relativePath}\` (${script.category})`);
  }
  lines.push('');
  
  // Wave scripts (project-specific phases)
  lines.push(`## 🌊 Wave Scripts (${results.wave.length}) - Project Phases`);
  lines.push('');
  for (const script of results.wave) {
    lines.push(`- \`${script.relativePath}\` (${script.category})`);
  }
  lines.push('');
  
  // Duplicates
  lines.push(`## 🔄 Duplicate Patterns (${results.duplicates.length})`);
  lines.push('');
  for (const dup of results.duplicates.slice(0, 20)) {
    if (dup.files.length > 1) {
      lines.push(`### Pattern: \`${dup.pattern}\` (${dup.files.length} files)`);
      for (const file of dup.files) {
        lines.push(`- \`${file}\``);
      }
      lines.push('');
    }
  }
  lines.push('');
  
  // Recommendations
  lines.push('## 💡 Recommendations');
  lines.push('');
  lines.push('### High Priority Cleanup (Safe to Remove)');
  lines.push('');
  const highPriority = results.notReferencedAnywhere.filter(s => 
    s.hasBrokenPattern || s.hasTempPattern || (s.hasFinalPattern && s.referencedByOtherScripts.length === 0)
  );
  for (const script of highPriority) {
    lines.push(`- ❌ \`${script.relativePath}\` - ${script.hasBrokenPattern ? 'BROKEN' : script.hasTempPattern ? 'TEMP' : 'FINAL (one-time)'}`);
  }
  lines.push('');
  
  lines.push('### Medium Priority (Review & Archive)');
  lines.push('');
  const mediumPriority = results.notReferencedAnywhere.filter(s => 
    !s.hasBrokenPattern && !s.hasTempPattern && s.hasFinalPattern
  );
  for (const script of mediumPriority.slice(0, 20)) {
    lines.push(`- ⚠️  \`${script.relativePath}\` - Consider moving to legacy/`);
  }
  lines.push('');
  
  lines.push('### Keep (Active Scripts)');
  lines.push('');
  const keep = results.referencedInPackageJson.concat(
    results.referencedByScripts.filter(s => !results.referencedInPackageJson.includes(s))
  );
  lines.push(`Total active scripts: ${keep.length}`);
  lines.push('');
  
  return lines.join('\n');
}

function main() {
  console.log('🔍 Analyzing scripts...\n');
  
  const scriptPaths = getAllScripts();
  console.log(`Found ${scriptPaths.length} scripts\n`);
  
  // Analyze each script
  const analyses: ScriptAnalysis[] = scriptPaths.map(analyzeScript);
  
  // Check references
  console.log('Checking package.json references...');
  checkPackageJsonReferences(analyses);
  
  console.log('Checking cross-references between scripts...');
  checkCrossReferences(analyses);
  
  // Build results
  const results: AnalysisResults = {
    total: analyses.length,
    byType: {},
    referencedInPackageJson: [],
    notReferencedInPackageJson: [],
    referencedByScripts: [],
    notReferencedAnywhere: [],
    broken: [],
    temp: [],
    final: [],
    wave: [],
    duplicates: [],
    summary: {
      active: 0,
      obsolete: 0,
      cleanupCandidates: 0,
      keep: 0,
    },
  };
  
  // Categorize
  for (const analysis of analyses) {
    // By type
    results.byType[analysis.type] = (results.byType[analysis.type] || 0) + 1;
    
    // Referenced
    if (analysis.referencedInPackageJson) {
      results.referencedInPackageJson.push(analysis);
    } else {
      results.notReferencedInPackageJson.push(analysis);
    }
    
    // Cross-referenced
    if (analysis.referencedByOtherScripts.length > 0) {
      results.referencedByScripts.push(analysis);
    }
    
    // Not referenced anywhere
    if (!analysis.referencedInPackageJson && analysis.referencedByOtherScripts.length === 0) {
      results.notReferencedAnywhere.push(analysis);
    }
    
    // Patterns
    if (analysis.hasBrokenPattern) results.broken.push(analysis);
    if (analysis.hasTempPattern) results.temp.push(analysis);
    if (analysis.hasFinalPattern) results.final.push(analysis);
    if (analysis.hasWavePattern) results.wave.push(analysis);
  }
  
  // Duplicates
  results.duplicates = findDuplicates(analyses);
  
  // Summary
  results.summary.keep = results.referencedInPackageJson.length + 
    results.referencedByScripts.filter(s => !results.referencedInPackageJson.includes(s)).length;
  results.summary.obsolete = results.broken.length + results.temp.length + 
    results.final.filter(s => !s.referencedInPackageJson && s.referencedByOtherScripts.length === 0).length;
  results.summary.cleanupCandidates = results.notReferencedAnywhere.length;
  
  // Generate report
  const report = generateReport(results);
  
  // Save report
  const reportPath = path.join(REPO_ROOT, 'reports', 'scripts-usage-analysis.md');
  const reportsDir = path.dirname(reportPath);
  if (!fs.existsSync(reportsDir)) {
    fs.mkdirSync(reportsDir, { recursive: true });
  }
  fs.writeFileSync(reportPath, report, 'utf-8');
  
  console.log('\n✅ Analysis complete!');
  console.log(`📄 Report saved to: ${reportPath}`);
  console.log('\n📊 Quick Summary:');
  console.log(`   Total: ${results.total}`);
  console.log(`   Referenced in package.json: ${results.referencedInPackageJson.length}`);
  console.log(`   Not referenced anywhere: ${results.notReferencedAnywhere.length}`);
  console.log(`   Broken: ${results.broken.length}`);
  console.log(`   Temp: ${results.temp.length}`);
  console.log(`   Final: ${results.final.length}`);
  console.log(`   Duplicates: ${results.duplicates.length} patterns`);
}

main();

