import * as fs from 'fs';
import * as path from 'path';

interface FileInventoryEntry {
  path: string;
  extension: string;
  sizeBytes: number;
  lastModified: string;
  gitTracked: boolean;
  fromJsonInventory: boolean;
  fromTxtInventory: boolean;
  serviceHint: string;
  layerHint: string;
}

interface InventoryIndex {
  meta: {
    generatedAt: string;
    source: {
      json: string;
      txt: string;
      gitSnapshot: string;
    };
    counts: {
      git: number;
      json: number;
      txt: number;
      effective: number;
    };
    status: 'PASS' | 'FAIL';
  };
  files: FileInventoryEntry[];
  byExtension: Record<string, number>;
  byFolder: Record<string, number>;
}

interface InventoryValidation {
  generatedAt: string;
  counts: {
    git: number;
    json: number;
    txt: number;
    effective: number;
  };
  mismatches: {
    inGitNotInJson: string[];
    inJsonNotInGit: string[];
    inTxtNotInJson: string[];
    inJsonNotInTxt: string[];
  };
  status: 'PASS' | 'FAIL';
  details: {
    gitFiles: number;
    jsonFiles: number;
    txtFiles: number;
    matchingFiles: number;
  };
}

// Get repo root by going up from scripts/orchestrator/analysis
const REPO_ROOT = path.resolve(__dirname, '../../..');
const JSON_INVENTORY = path.join(REPO_ROOT, 'registry', 'FILE_INVENTORY_COMPLETE.json');
const TXT_INVENTORY = path.join(REPO_ROOT, 'registry', 'FILE_INVENTORY_COMPLETE.txt');
const GIT_SNAPSHOT = path.join(REPO_ROOT, 'registry', 'FILE_INVENTORY_GIT_SNAPSHOT.txt');
const OUTPUT_DIR = path.join(REPO_ROOT, 'registry', 'orchestrator', 'reports');

// Ensure output directory exists
if (!fs.existsSync(OUTPUT_DIR)) {
  fs.mkdirSync(OUTPUT_DIR, { recursive: true });
}

function extractExtension(filePath: string): string {
  const ext = path.extname(filePath);
  return ext || 'other';
}

function extractServiceHint(filePath: string): string {
  if (filePath.includes('services/srv-dsh') || filePath.includes('/dsh/')) return 'DSH';
  if (filePath.includes('services/srv-amn') || filePath.includes('/amn/')) return 'AMN';
  if (filePath.includes('services/srv-arb') || filePath.includes('/arb/')) return 'ARB';
  if (filePath.includes('services/srv-wlt') || filePath.includes('/wlt/')) return 'WLT';
  if (filePath.includes('services/srv-knz') || filePath.includes('/knz/')) return 'KNZ';
  if (filePath.includes('services/srv-esf') || filePath.includes('/esf/')) return 'ESF';
  if (filePath.includes('services/srv-kwd') || filePath.includes('/kwd/')) return 'KWD';
  if (filePath.includes('services/srv-mrf') || filePath.includes('/mrf/')) return 'MRF';
  if (filePath.includes('services/srv-snd') || filePath.includes('/snd/')) return 'SND';
  if (filePath.includes('services/srv-fin') || filePath.includes('/fin/')) return 'FIN';
  if (filePath.includes('services/srv-hr') || filePath.includes('/hr/')) return 'HR';
  if (filePath.includes('services/srv-assets') || filePath.includes('/assets/')) return 'ASSETS';
  if (filePath.includes('services/srv-controlplane') || filePath.includes('/controlplane/')) return 'CONTROLPLANE';
  if (filePath.includes('services/srv-shared') || filePath.includes('/shared/')) return 'SHARED';
  if (filePath.includes('services/srv-partner') || filePath.includes('/partner/')) return 'PARTNER';
  return 'UNKNOWN';
}

function extractLayerHint(filePath: string): string {
  if (filePath.startsWith('apps/')) return 'mobile';
  if (filePath.startsWith('services/')) return 'backend';
  if (filePath.startsWith('web/')) return 'web';
  if (filePath.startsWith('web/dashboards/')) return 'dashboards';
  if (filePath.startsWith('scripts/')) return 'scripts';
  if (filePath.startsWith('registry/')) return 'registry';
  if (filePath.startsWith('registry/orchestrator/')) return 'orchestrator';
  return 'unknown';
}

function extractFolderCategory(filePath: string): string {
  if (filePath.startsWith('apps/app-user/')) return 'apps/app-user';
  if (filePath.startsWith('apps/app-partner/')) return 'apps/app-partner';
  if (filePath.startsWith('apps/app-captain/')) return 'apps/app-captain';
  if (filePath.startsWith('apps/app-field/')) return 'apps/app-field';
  if (filePath.startsWith('services/')) return 'services';
  if (filePath.startsWith('web/')) return 'web';
  if (filePath.startsWith('registry/')) return 'registry';
  if (filePath.startsWith('scripts/')) return 'scripts';
  if (filePath.startsWith('registry/orchestrator/')) return 'orchestrator';
  return 'other';
}

function main() {
  console.log('=== Phase 0: Task 0.1 - Inventory Load & Verification ===\n');

  // Step 1: Load JSON inventory
  console.log('Step 1: Loading JSON inventory...');
  const jsonContent = JSON.parse(fs.readFileSync(JSON_INVENTORY, 'utf-8'));
  const jsonFiles = jsonContent.files || [];
  const jsonCount = jsonFiles.length;
  console.log(`  ✓ Loaded ${jsonCount} files from JSON`);

  // Step 2: Load TXT inventory
  console.log('Step 2: Loading TXT inventory...');
  const txtLines = fs.readFileSync(TXT_INVENTORY, 'utf-8')
    .split('\n')
    .map(line => line.trim())
    .filter(line => line.length > 0);
  const txtCount = txtLines.length;
  console.log(`  ✓ Loaded ${txtCount} files from TXT`);

  // Step 3: Load Git snapshot
  console.log('Step 3: Loading Git snapshot...');
  const gitLines = fs.readFileSync(GIT_SNAPSHOT, 'utf-8')
    .split('\n')
    .map(line => line.trim())
    .filter(line => line.length > 0);
  const gitCount = gitLines.length;
  console.log(`  ✓ Loaded ${gitCount} files from Git`);

  // Step 4: Create sets for comparison
  console.log('Step 4: Performing numerical comparison...');
  const jsonPaths = new Set(jsonFiles.map((f: any) => f.path));
  const txtPaths = new Set(txtLines);
  const gitPaths = new Set(gitLines);

  // Find mismatches
  const inGitNotInJson = Array.from(gitPaths).filter(p => !jsonPaths.has(p));
  const inJsonNotInGit = Array.from(jsonPaths).filter(p => !gitPaths.has(p));
  const inTxtNotInJson = Array.from(txtPaths).filter(p => !jsonPaths.has(p));
  const inJsonNotInTxt = Array.from(jsonPaths).filter(p => !txtPaths.has(p));

  console.log(`  - Files in Git but not in JSON: ${inGitNotInJson.length}`);
  console.log(`  - Files in JSON but not in Git: ${inJsonNotInGit.length}`);
  console.log(`  - Files in TXT but not in JSON: ${inTxtNotInJson.length}`);
  console.log(`  - Files in JSON but not in TXT: ${inJsonNotInTxt.length}`);

  // Step 5: Determine status
  const allMatch = 
    gitCount === jsonCount && 
    jsonCount === txtCount && 
    inGitNotInJson.length === 0 && 
    inJsonNotInGit.length === 0 &&
    inTxtNotInJson.length === 0 &&
    inJsonNotInTxt.length === 0;
  
  const status: 'PASS' | 'FAIL' = allMatch ? 'PASS' : 'FAIL';
  console.log(`\n  Status: ${status}`);

  // Step 6: Build unified inventory index
  console.log('Step 6: Building unified inventory index...');
  const effectiveFiles = new Set([...gitPaths, ...jsonPaths, ...txtPaths]);
  const effectiveCount = effectiveFiles.size;

  const filesMap = new Map<string, FileInventoryEntry>();
  const byExtension: Record<string, number> = {};
  const byFolder: Record<string, number> = {};

  // Process JSON files (most complete data)
  for (const file of jsonFiles) {
    const filePath = file.path;
    const ext = extractExtension(filePath);
    const folder = extractFolderCategory(filePath);

    filesMap.set(filePath, {
      path: filePath,
      extension: ext,
      sizeBytes: file.size || 0,
      lastModified: file.modified || file.created || new Date().toISOString(),
      gitTracked: gitPaths.has(filePath),
      fromJsonInventory: true,
      fromTxtInventory: txtPaths.has(filePath),
      serviceHint: extractServiceHint(filePath),
      layerHint: extractLayerHint(filePath),
    });

    byExtension[ext] = (byExtension[ext] || 0) + 1;
    byFolder[folder] = (byFolder[folder] || 0) + 1;
  }

  // Add files from Git/TXT that are not in JSON
  for (const filePath of effectiveFiles) {
    if (!filesMap.has(filePath)) {
      const ext = extractExtension(filePath);
      const folder = extractFolderCategory(filePath);

      filesMap.set(filePath, {
        path: filePath,
        extension: ext,
        sizeBytes: 0, // Unknown
        lastModified: new Date().toISOString(),
        gitTracked: gitPaths.has(filePath),
        fromJsonInventory: false,
        fromTxtInventory: txtPaths.has(filePath),
        serviceHint: extractServiceHint(filePath),
        layerHint: extractLayerHint(filePath),
      });

      byExtension[ext] = (byExtension[ext] || 0) + 1;
      byFolder[folder] = (byFolder[folder] || 0) + 1;
    }
  }

  // Build inventory index
  const inventoryIndex: InventoryIndex = {
    meta: {
      generatedAt: new Date().toISOString(),
      source: {
        json: 'registry/FILE_INVENTORY_COMPLETE.json',
        txt: 'registry/FILE_INVENTORY_COMPLETE.txt',
        gitSnapshot: 'registry/FILE_INVENTORY_GIT_SNAPSHOT.txt',
      },
      counts: {
        git: gitCount,
        json: jsonCount,
        txt: txtCount,
        effective: effectiveCount,
      },
      status: status,
    },
    files: Array.from(filesMap.values()).sort((a, b) => a.path.localeCompare(b.path)),
    byExtension: byExtension,
    byFolder: byFolder,
  };

  // Build validation report
  const validation: InventoryValidation = {
    generatedAt: new Date().toISOString(),
    counts: {
      git: gitCount,
      json: jsonCount,
      txt: txtCount,
      effective: effectiveCount,
    },
    mismatches: {
      inGitNotInJson: inGitNotInJson.sort(),
      inJsonNotInGit: inJsonNotInGit.sort(),
      inTxtNotInJson: inTxtNotInJson.sort(),
      inJsonNotInTxt: inJsonNotInTxt.sort(),
    },
    status: status,
    details: {
      gitFiles: gitCount,
      jsonFiles: jsonCount,
      txtFiles: txtCount,
      matchingFiles: effectiveCount,
    },
  };

  // Step 7: Write output files
  console.log('Step 7: Writing output files...');

  // Write inventory-index.json
  const indexPath = path.join(OUTPUT_DIR, 'inventory-index.json');
  fs.writeFileSync(indexPath, JSON.stringify(inventoryIndex, null, 2), 'utf-8');
  console.log(`  ✓ Created: ${path.relative(REPO_ROOT, indexPath)}`);

  // Write inventory-validation.json
  const validationPath = path.join(OUTPUT_DIR, 'inventory-validation.json');
  fs.writeFileSync(validationPath, JSON.stringify(validation, null, 2), 'utf-8');
  console.log(`  ✓ Created: ${path.relative(REPO_ROOT, validationPath)}`);

  // Write inventory-mismatches.txt (if there are mismatches)
  const totalMismatches = 
    inGitNotInJson.length + 
    inJsonNotInGit.length + 
    inTxtNotInJson.length + 
    inJsonNotInTxt.length;

  if (totalMismatches > 0) {
    const mismatchesPath = path.join(OUTPUT_DIR, 'inventory-mismatches.txt');
    let mismatchesContent = `Inventory Mismatches Report\n`;
    mismatchesContent += `Generated: ${new Date().toISOString()}\n`;
    mismatchesContent += `Total Mismatches: ${totalMismatches}\n\n`;

    if (inGitNotInJson.length > 0) {
      mismatchesContent += `=== Files in Git but NOT in JSON (${inGitNotInJson.length}) ===\n`;
      inGitNotInJson.forEach(p => mismatchesContent += `${p}\n`);
      mismatchesContent += '\n';
    }

    if (inJsonNotInGit.length > 0) {
      mismatchesContent += `=== Files in JSON but NOT in Git (${inJsonNotInGit.length}) ===\n`;
      inJsonNotInGit.forEach(p => mismatchesContent += `${p}\n`);
      mismatchesContent += '\n';
    }

    if (inTxtNotInJson.length > 0) {
      mismatchesContent += `=== Files in TXT but NOT in JSON (${inTxtNotInJson.length}) ===\n`;
      inTxtNotInJson.forEach(p => mismatchesContent += `${p}\n`);
      mismatchesContent += '\n';
    }

    if (inJsonNotInTxt.length > 0) {
      mismatchesContent += `=== Files in JSON but NOT in TXT (${inJsonNotInTxt.length}) ===\n`;
      inJsonNotInTxt.forEach(p => mismatchesContent += `${p}\n`);
      mismatchesContent += '\n';
    }

    fs.writeFileSync(mismatchesPath, mismatchesContent, 'utf-8');
    console.log(`  ✓ Created: ${path.relative(REPO_ROOT, mismatchesPath)}`);
  } else {
    console.log(`  ✓ No mismatches found - skipping inventory-mismatches.txt`);
  }

  // Summary
  console.log('\n=== Summary ===');
  console.log(`Git files: ${gitCount}`);
  console.log(`JSON files: ${jsonCount}`);
  console.log(`TXT files: ${txtCount}`);
  console.log(`Effective files: ${effectiveCount}`);
  console.log(`Status: ${status}`);
  console.log(`\n✅ Phase 0: Task 0.1 completed successfully!`);
}

main();

