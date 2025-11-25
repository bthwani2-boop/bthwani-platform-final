// Migration Examples: From Unsafe to Safe Logging
// These examples show how to convert existing logging to use SafeLogger

import { safeLogger } from './safeLogger';
import { randomUUID } from 'crypto';

// ================================
// BEFORE (Unsafe Logging)
// ================================

/*
// ❌ Bad: Logging user_id with financial data
logger.info('Wallet debit', {
  userId: 'user-123',
  walletId: 'wallet-456',
  amount: 50000,
  balance: 100000,
  currency: 'YER'
});

// ❌ Bad: Logging PII fields
logger.warn('User verification failed', {
  userId: 'user-123',
  phone: '+966501234567',
  email: 'user@example.com',
  ipAddress: '192.168.1.1'
});

// ❌ Bad: Logging entire request body
logger.error('Payment request failed', {
  body: req.body,
  error: 'Invalid amount'
});

// ❌ Bad: Logging GPS coordinates
logger.info('Captain location update', {
  captainId: 'captain-789',
  latitude: 24.7136,
  longitude: 46.6753,
  timestamp: new Date()
});

// ❌ Bad: Logging sensitive financial data
logger.info('Settlement processed', {
  vendorId: 'vendor-123',
  expectedAmount: 50000,
  actualAmount: 49500,
  difference: -500,
  bankAccount: 'SA123456789'
});
*/

// ================================
// AFTER (Safe Logging with SafeLogger)
// ================================

// ✅ Good: Using SafeLogger with proper context and sanitized payload
function processWalletDebit(userId: string, walletId: string, amount: number, balance: number) {
  const correlationId = randomUUID();

  safeLogger.logBusinessEvent('Wallet debited', {
    correlation_id: correlationId,
    service: 'WLT',
    operation_type: 'debit'
  }, {
    userId,      // Will be hashed → userId_hash
    walletId,    // Will be hashed → walletId_hash
    amount,      // Will be bucketed → amount_bucket: '50k-100k'
    balance      // Will be bucketed → balance_bucket: '100k-500k'
  });

  return correlationId;
}

// ✅ Good: User verification logging
function logVerificationFailure(userId: string, phone: string, email: string, ipAddress: string, reason: string) {
  const correlationId = randomUUID();

  safeLogger.warn('User verification failed', {
    correlation_id: correlationId,
    service: 'AUTH',
    operation_type: 'verification'
  }, {
    userId,     // Will be hashed
    phone,      // Will be masked
    email,      // Will be masked
    ipAddress,  // Safe, kept as-is
    reason      // Safe, kept as-is
  });

  return correlationId;
}

// ✅ Good: Payment error logging without exposing request body
function logPaymentError(correlationId: string, amount: number, userId: string, errorMessage: string) {
  safeLogger.error('Payment request failed', undefined, {
    correlation_id: correlationId,
    service: 'WLT',
    operation_type: 'payment'
  }, {
    amount,      // Will be bucketed
    userId,      // Will be hashed
    errorMessage // Safe, kept as-is
  });
}

// ✅ Good: Captain location logging
function logCaptainLocation(captainId: string, latitude: number, longitude: number) {
  const correlationId = randomUUID();

  safeLogger.info('Captain location updated', {
    correlation_id: correlationId,
    service: 'DSH',
    operation_type: 'location_update'
  }, {
    captainId,  // Will be hashed
    latitude,   // Will be masked
    longitude   // Will be masked
  });

  return correlationId;
}

// ✅ Good: Settlement processing logging
function logSettlementProcessing(vendorId: string, expectedAmount: number, actualAmount: number) {
  const correlationId = randomUUID();
  const difference = actualAmount - expectedAmount;

  safeLogger.logBusinessEvent('Settlement processed', {
    correlation_id: correlationId,
    service: 'DSH',
    operation_type: 'settlement'
  }, {
    vendorId,       // Will be hashed
    expectedAmount, // Will be bucketed
    actualAmount,   // Will be bucketed
    difference      // Will be bucketed with direction
  });

  return correlationId;
}

// ================================
// Express Middleware Example
// ================================

/*
// In your Express app setup:
import { safeLogger } from '@shared/logging/safeLogger';

app.use((req: Request, res: Response, next: NextFunction) => {
  // Generate correlation ID for request tracing
  req.correlationId = req.headers['x-correlation-id'] as string || randomUUID();

  // Log request start
  safeLogger.logOperation('HTTP Request', {
    correlation_id: req.correlationId,
    service: 'API',
    method: req.method,
    route: req.path
  }, {
    userAgent: req.headers['user-agent'],
    ip: req.ip
    // Don't log req.body here - it's unsafe
  });

  next();
});

// In route handlers:
app.post('/api/payments', (req, res) => {
  safeLogger.logOperation('Payment creation', {
    correlation_id: req.correlationId,
    service: 'WLT',
    route: '/api/payments'
  }, {
    amount: req.body.amount,  // Safe - will be bucketed
    userId: req.body.userId   // Safe - will be hashed
  });

  // Process payment...
});
*/

// ================================
// Service Class Example
// ================================

/*
import { Injectable } from '@nestjs/common';
import { safeLogger, SafeLogContext } from '@shared/logging/safeLogger';

@Injectable()
export class PaymentService {
  async processPayment(dto: CreatePaymentDto, correlationId: string) {
    const context: SafeLogContext = {
      correlation_id: correlationId,
      service: 'WLT',
      operation_type: 'payment_processing'
    };

    safeLogger.logOperation('Processing payment', context, {
      amount: dto.amount,
      userId: dto.userId,
      paymentMethod: dto.paymentMethod
    });

    try {
      // Payment processing logic...

      safeLogger.logBusinessEvent('Payment successful', context, {
        amount: dto.amount,
        userId: dto.userId,
        transactionId: 'txn-123'
      });

      return { success: true };
    } catch (error) {
      safeLogger.error('Payment failed', error, context, {
        amount: dto.amount,
        userId: dto.userId,
        errorCode: error.code
      });

      throw error;
    }
  }
}
*/

// ================================
// Migration Checklist
// ================================

/*
Steps to migrate existing logging:

1. Replace console.log/logger calls with safeLogger
2. Add correlation_id to all log contexts
3. Add service and operation_type for better tracing
4. Move sensitive data from context to payload (gets sanitized)
5. Remove req.body logging entirely
6. Use logBusinessEvent for important business operations
7. Use logOperation for request/response tracing
8. Test that logs still provide useful debugging info
9. Run the logging guard to verify compliance

Benefits:
- ✅ Automatic sanitization of sensitive data
- ✅ Consistent correlation ID tracing
- ✅ Structured logging format
- ✅ Compliance with privacy regulations
- ✅ Safe for production environments
*/
