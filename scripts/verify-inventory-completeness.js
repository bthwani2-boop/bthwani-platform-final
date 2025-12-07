// ======================================================
// Verify Repository Inventory Completeness
// ======================================================
// Checks if the inventory is complete and up-to-date
// ======================================================

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const repoRoot = process.cwd();
const inventoryPath = path.join(repoRoot, 'registry', 'REPO_FILE_INVENTORY.json');

console.log('Repository Inventory Completeness Verification');
console.log('='.repeat(60));
console.log('');

// Check if inventory exists
if (!fs.existsSync(inventoryPath)) {
    console.error('❌ Inventory file not found:', inventoryPath);
    process.exit(1);
}

// Load inventory
const inventory = JSON.parse(fs.readFileSync(inventoryPath, 'utf8'));

// Get actual files from git
let trackedFiles = [];
let untrackedFiles = [];

try {
    const trackedOutput = execSync('git ls-files', { 
        cwd: repoRoot, 
        encoding: 'utf8',
        stdio: ['pipe', 'pipe', 'pipe']
    });
    trackedFiles = trackedOutput.trim().split('\n').filter(f => f);
} catch (e) {
    console.error('❌ Failed to get tracked files:', e.message);
}

try {
    const untrackedOutput = execSync('git ls-files --others --exclude-standard', { 
        cwd: repoRoot, 
        encoding: 'utf8',
        stdio: ['pipe', 'pipe', 'pipe']
    });
    untrackedFiles = untrackedOutput.trim().split('\n').filter(f => f);
} catch (e) {
    console.error('❌ Failed to get untracked files:', e.message);
}

const allGitFiles = [...new Set([...trackedFiles, ...untrackedFiles])].sort();
const inventoryFiles = inventory.files.map(f => f.path).sort();

console.log('📊 Statistics:');
console.log(`   Git tracked files: ${trackedFiles.length}`);
console.log(`   Git untracked files: ${untrackedFiles.length}`);
console.log(`   Total git files: ${allGitFiles.length}`);
console.log(`   Inventory files: ${inventoryFiles.length}`);
console.log(`   Inventory directories: ${inventory.directories.length}`);
console.log('');

// Compare
const missingInInventory = allGitFiles.filter(f => !inventoryFiles.includes(f));
const extraInInventory = inventoryFiles.filter(f => !allGitFiles.includes(f));

console.log('🔍 Completeness Check:');
if (missingInInventory.length === 0 && extraInInventory.length === 0) {
    console.log('   ✅ Inventory is 100% complete!');
    console.log('   ✅ All git files are in inventory');
    console.log('   ✅ No extra files in inventory');
} else {
    if (missingInInventory.length > 0) {
        console.log(`   ⚠️  Missing ${missingInInventory.length} files in inventory:`);
        missingInInventory.slice(0, 10).forEach(f => {
            console.log(`      - ${f}`);
        });
        if (missingInInventory.length > 10) {
            console.log(`      ... and ${missingInInventory.length - 10} more`);
        }
    }
    
    if (extraInInventory.length > 0) {
        console.log(`   ⚠️  ${extraInInventory.length} files in inventory but not in git:`);
        extraInInventory.slice(0, 10).forEach(f => {
            console.log(`      - ${f}`);
        });
        if (extraInInventory.length > 10) {
            console.log(`      ... and ${extraInInventory.length - 10} more`);
        }
    }
}

console.log('');

// Check freshness
const generatedTime = new Date(inventory.metadata.generated);
const now = new Date();
const ageMinutes = Math.floor((now - generatedTime) / 1000 / 60);

console.log('🕐 Freshness Check:');
console.log(`   Generated: ${generatedTime.toISOString()}`);
console.log(`   Age: ${ageMinutes} minutes`);
if (ageMinutes < 5) {
    console.log('   ✅ Inventory is fresh (< 5 minutes old)');
} else if (ageMinutes < 60) {
    console.log('   ⚠️  Inventory is somewhat old (< 1 hour)');
} else {
    console.log('   ❌ Inventory is outdated (> 1 hour old)');
    console.log('   💡 Run: node scripts/generate-repo-inventory.js');
}

console.log('');

// Check git hooks
console.log('🔗 Git Hooks Check:');
const hooksDir = path.join(repoRoot, '.git', 'hooks');
const hooks = ['pre-commit', 'post-commit', 'post-merge', 'post-checkout'];
let hooksActive = 0;

hooks.forEach(hook => {
    const hookPath = path.join(hooksDir, hook);
    if (fs.existsSync(hookPath)) {
        const content = fs.readFileSync(hookPath, 'utf8');
        if (content.includes('generate-repo-inventory') || content.includes('repo-file-inventory')) {
            console.log(`   ✅ ${hook} is active`);
            hooksActive++;
        } else {
            console.log(`   ⚠️  ${hook} exists but doesn't update inventory`);
        }
    } else {
        console.log(`   ❌ ${hook} not found`);
    }
});

console.log('');
if (hooksActive === hooks.length) {
    console.log('✅ All git hooks are active!');
    console.log('✅ Automatic updates are enabled!');
} else {
    console.log(`⚠️  Only ${hooksActive}/${hooks.length} hooks are active`);
    console.log('💡 Run: pwsh scripts/setup-repo-inventory-hooks.ps1');
}

console.log('');
console.log('='.repeat(60));

// Summary
if (missingInInventory.length === 0 && extraInInventory.length === 0 && ageMinutes < 5 && hooksActive === hooks.length) {
    console.log('✅ VERIFICATION PASSED: Inventory is complete, fresh, and auto-updating!');
    process.exit(0);
} else {
    console.log('⚠️  VERIFICATION WARNINGS: See details above');
    process.exit(1);
}
