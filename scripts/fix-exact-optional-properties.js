#!/usr/bin/env node

/**
 * Script to help fix exactOptionalPropertyTypes errors
 *
 * This script identifies common patterns of exactOptionalPropertyTypes errors
 * and provides guidance on how to fix them.
 *
 * Usage:
 *   node scripts/fix-exact-optional-properties.js
 */

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

console.log('🔍 Analyzing TypeScript errors related to exactOptionalPropertyTypes...\n');

try {
  // Get all TypeScript errors
  const output = execSync('npx tsc --noEmit --project tsconfig.json 2>&1', {
    encoding: 'utf-8',
    maxBuffer: 10 * 1024 * 1024, // 10MB
  });

  const errors = output.split('\n').filter((line) => line.includes('error TS'));

  // Categorize errors
  const categories = {
    exactOptional: [],
    parameterOrder: [],
    moduleNotFound: [],
    typeMismatch: [],
    other: [],
  };

  errors.forEach((error) => {
    if (
      error.includes('exactOptionalPropertyTypes') ||
      error.includes('TS2379') ||
      error.includes('TS2375')
    ) {
      categories.exactOptional.push(error);
    } else if (error.includes('TS1016') || error.includes('required parameter cannot follow')) {
      categories.parameterOrder.push(error);
    } else if (error.includes('TS2307') || error.includes('Cannot find module')) {
      categories.moduleNotFound.push(error);
    } else if (
      error.includes('TS2322') ||
      error.includes('TS2345') ||
      error.includes('not assignable')
    ) {
      categories.typeMismatch.push(error);
    } else {
      categories.other.push(error);
    }
  });

  // Print summary
  console.log('📊 Error Summary:\n');
  console.log(`  exactOptionalPropertyTypes: ${categories.exactOptional.length}`);
  console.log(`  Parameter Ordering: ${categories.parameterOrder.length}`);
  console.log(`  Module Not Found: ${categories.moduleNotFound.length}`);
  console.log(`  Type Mismatch: ${categories.typeMismatch.length}`);
  console.log(`  Other: ${categories.other.length}`);
  console.log(`  Total: ${errors.length}\n`);

  // Save detailed report
  const reportPath = path.join(__dirname, '..', 'dist', 'typescript-errors-report.txt');
  const reportDir = path.dirname(reportPath);
  if (!fs.existsSync(reportDir)) {
    fs.mkdirSync(reportDir, { recursive: true });
  }

  let report = '# TypeScript Errors Report\n\n';
  report += `Generated: ${new Date().toISOString()}\n\n`;
  report += `Total Errors: ${errors.length}\n\n`;

  report += '## exactOptionalPropertyTypes Errors\n\n';
  categories.exactOptional.slice(0, 50).forEach((err) => {
    report += `${err}\n`;
  });
  if (categories.exactOptional.length > 50) {
    report += `\n... and ${categories.exactOptional.length - 50} more\n`;
  }

  report += '\n## Parameter Ordering Errors\n\n';
  categories.parameterOrder.forEach((err) => {
    report += `${err}\n`;
  });

  report += '\n## Module Not Found Errors\n\n';
  categories.moduleNotFound.slice(0, 50).forEach((err) => {
    report += `${err}\n`;
  });
  if (categories.moduleNotFound.length > 50) {
    report += `\n... and ${categories.moduleNotFound.length - 50} more\n`;
  }

  fs.writeFileSync(reportPath, report);
  console.log(`📄 Detailed report saved to: ${reportPath}\n`);

  // Provide fix guidance
  console.log('💡 Fix Guidance:\n');
  console.log('1. exactOptionalPropertyTypes errors:');
  console.log('   - Use conditional assignment: if (value !== undefined) { obj.prop = value; }');
  console.log('   - Use spread operator: { ...(value !== undefined && { prop: value }) }');
  console.log('   - Avoid: obj.prop = value; where value might be undefined\n');

  console.log('2. Parameter Ordering errors:');
  console.log('   - Required parameters must come before optional ones');
  console.log('   - Fix: Move @Param() and @CurrentUser() before @Query()\n');

  console.log('3. Module Not Found errors:');
  console.log('   - Check import paths');
  console.log('   - Verify files exist');
  console.log('   - Check tsconfig.json paths configuration\n');
} catch (error) {
  console.error('❌ Error running TypeScript compiler:', error.message);
  process.exit(1);
}
