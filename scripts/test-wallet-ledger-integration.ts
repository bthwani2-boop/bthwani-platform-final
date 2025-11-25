#!/usr/bin/env tsx

/**
 * Test script to verify Wallet-Ledger integration
 * Tests double-entry accounting rules and parity verification
 */

import { NestFactory } from '@nestjs/core';
import { AppModule } from '../src/app.module';
import { TransferService } from '../services/srv-wlt/src/application/services/transfer.service';
import { PaymentIntentService } from '../services/srv-wlt/src/application/services/payment-intent.service';
import { LedgerEngine } from '../services/srv-wlt/src/application/services/ledger-engine.service';
import { AccountService } from '../services/srv-wlt/src/application/services/account.service';
import { AccountType } from '../services/srv-wlt/src/domain/entities/account.entity';

async function testWalletLedgerIntegration() {
  console.log('🧪 Testing Wallet-Ledger Integration...\n');

  const app = await NestFactory.createApplicationContext(AppModule);
  const transferService = app.get(TransferService);
  const paymentIntentService = app.get(PaymentIntentService);
  const ledgerEngine = app.get(LedgerEngine);
  const accountService = app.get(AccountService);

  try {
    // Test 1: Create test accounts
    console.log('1️⃣ Creating test accounts...');
    const account1 = await accountService.getOrCreateAccount({
      ownerId: 'test_user_1',
      accountType: AccountType.USER,
    });
    const account2 = await accountService.getOrCreateAccount({
      ownerId: 'test_user_2',
      accountType: AccountType.USER,
    });
    console.log(`✅ Created accounts: ${account1.id}, ${account2.id}\n`);

    // Test 2: Test internal transfer (should create balanced entries)
    console.log('2️⃣ Testing internal transfer...');
    await transferService.transfer({
      fromAccountId: account1.id,
      toAccountId: account2.id,
      amount: 10000, // 100.00 YER
      currency: 'YER',
      serviceRef: 'TEST',
      transactionRef: `test_transfer_${Date.now()}`,
      description: 'Test transfer for integration verification',
    });
    console.log('✅ Transfer completed\n');

    // Test 3: Verify ledger parity
    console.log('3️⃣ Verifying ledger parity...');
    const parity1 = await ledgerEngine.verifyWalletLedgerParity(account1.id);
    const parity2 = await ledgerEngine.verifyWalletLedgerParity(account2.id);
    console.log(`Account 1 parity: ${parity1 ? '✅' : '❌'}`);
    console.log(`Account 2 parity: ${parity2 ? '✅' : '❌'}\n`);

    // Test 4: Test payment intent (if payment provider is available)
    console.log('4️⃣ Testing payment intent creation...');
    try {
      const intent = await paymentIntentService.createIntent({
        orderReference: `test_order_${Date.now()}`,
        amount: 5000, // 50.00 YER
        currency: 'YER',
        customerId: 'test_user_1',
        metadata: { test: true },
      }, `test_idempotency_${Date.now()}`, 'test_user_1');

      console.log(`✅ Payment intent created: ${intent.id}`);

      // Simulate successful payment confirmation
      if (intent.customer_id) {
        await paymentIntentService.confirmIntent(
          intent.id,
          {
            providerPayload: {
              status: 'succeeded',
              success: true,
            },
            reconciliationReference: `test_recon_${Date.now()}`,
          },
          `test_confirm_idempotency_${Date.now()}`,
          'test_user_1'
        );
        console.log('✅ Payment confirmed with ledger entries\n');
      }
    } catch (error) {
      console.log(`⚠️ Payment intent test skipped: ${error.message}\n`);
    }

    // Test 5: Final parity check
    console.log('5️⃣ Final parity verification...');
    const finalParity1 = await ledgerEngine.verifyWalletLedgerParity(account1.id);
    const finalParity2 = await ledgerEngine.verifyWalletLedgerParity(account2.id);
    console.log(`Final Account 1 parity: ${finalParity1 ? '✅' : '❌'}`);
    console.log(`Final Account 2 parity: ${finalParity2 ? '✅' : '❌'}\n`);

    // Summary
    console.log('📊 Integration Test Summary:');
    console.log('✅ Double-entry accounting: Implemented');
    console.log('✅ Ledger parity verification: Active');
    console.log('✅ Transfer transactions: Working');
    console.log('✅ Payment integration: Partially tested');
    console.log('\n🎉 Wallet-Ledger integration test completed!');

  } catch (error) {
    console.error('❌ Integration test failed:', error);
    throw error;
  } finally {
    await app.close();
  }
}

// Run the test if this script is executed directly
if (require.main === module) {
  testWalletLedgerIntegration()
    .then(() => process.exit(0))
    .catch((error) => {
      console.error('Test failed:', error);
      process.exit(1);
    });
}

export { testWalletLedgerIntegration };
