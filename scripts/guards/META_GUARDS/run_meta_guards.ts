#!/usr/bin/env tsx
/**
 * تشغيل جميع حراس حكام
 */

import { runGuardsCoverageGuard } from './guard-guards-coverage';
import { runGuardsDuplicationGuard } from './guard-guards-duplication';
import { runGuardsHealthGuard } from './guard-guards-health';
import { runGuardsInventoryGuard } from './guard-guards-inventory';
import { runGuardsRegistryGuard } from './guard-guards-registry';
import { runPlatformCompletenessGuard } from './guard-platform-completeness';
import { runCodeQualityGuard } from './guard-code-quality';
import { runIntegrationCompleteGuard } from './guard-integration-complete';
import { runRoutesParityGuard } from './guard-routes-parity';
import { GuardResult } from '../TYPES/guard-issue.types';

async function runMetaGuards(): Promise<GuardResult[]> {
  const results: GuardResult[] = [];

  console.log('🔍 تشغيل حراس حكام...\n');

  // تشغيل G-GUARDS-COVERAGE
  console.log('  ✓ G-GUARDS-COVERAGE...');
  const coverageResult = await runGuardsCoverageGuard();
  results.push(coverageResult);

  // تشغيل G-GUARDS-DUPLICATION
  console.log('  ✓ G-GUARDS-DUPLICATION...');
  const duplicationResult = await runGuardsDuplicationGuard();
  results.push(duplicationResult);

  // تشغيل G-GUARDS-HEALTH
  console.log('  ✓ G-GUARDS-HEALTH...');
  const healthResult = await runGuardsHealthGuard();
  results.push(healthResult);

  // تشغيل G-GUARDS-INVENTORY
  console.log('  ✓ G-GUARDS-INVENTORY...');
  const inventoryResult = await runGuardsInventoryGuard();
  results.push(inventoryResult);

  // تشغيل G-GUARDS-REGISTRY
  console.log('  ✓ G-GUARDS-REGISTRY...');
  const registryResult = await runGuardsRegistryGuard();
  results.push(registryResult);

  // تشغيل G-PLATFORM-COMPLETENESS
  console.log('  ✓ G-PLATFORM-COMPLETENESS...');
  const completenessResult = await runPlatformCompletenessGuard();
  results.push(completenessResult);

  // تشغيل G-CODE-QUALITY
  console.log('  ✓ G-CODE-QUALITY...');
  const qualityResult = await runCodeQualityGuard();
  results.push(qualityResult);

  // تشغيل G-INTEGRATION-COMPLETE
  console.log('  ✓ G-INTEGRATION-COMPLETE...');
  const integrationResult = await runIntegrationCompleteGuard();
  results.push(integrationResult);

  // تشغيل G-ROUTES-PARITY
  console.log('  ✓ G-ROUTES-PARITY...');
  const routesParityResult = await runRoutesParityGuard();
  results.push(routesParityResult);

  console.log('\n✅ اكتمل تشغيل جميع حراس حكام\n');

  return results;
}

// تشغيل حراس حكام إذا تم استدعاؤها مباشرة
if (require.main === module) {
  runMetaGuards()
    .then((results) => {
      console.log(JSON.stringify(results, null, 2));

      const totalErrors = results.reduce((sum, r) => sum + r.summary.errors, 0);
      const guardsMode = (process.env.GUARDS_MODE || 'warn').toLowerCase();
      const isWarnMode = guardsMode === 'warn';

      if (totalErrors > 0) {
        if (isWarnMode) {
          console.warn(`\n⚠️  Found ${totalErrors} errors but running in WARN mode - not failing build`);
          process.exit(0);
        } else {
          console.error(`\n❌ Found ${totalErrors} errors - failing build`);
          process.exit(1);
        }
      } else {
        process.exit(0);
      }
    })
    .catch((error) => {
      console.error('Error:', error);
      const guardsMode = (process.env.GUARDS_MODE || 'warn').toLowerCase();
      const isWarnMode = guardsMode === 'warn';
      process.exit(isWarnMode ? 0 : 1);
    });
}

export { runMetaGuards };
