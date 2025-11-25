# Safe Logger

A secure logging wrapper that automatically sanitizes sensitive data before logging.

## Problem

Traditional logging often includes sensitive information like:
- User IDs, phone numbers, emails
- Financial amounts and balances
- GPS coordinates
- Authentication tokens
- Entire request/response objects

## Solution

`SafeLogger` automatically sanitizes payloads to remove or mask sensitive data while preserving useful debugging information.

## Usage

### Basic Usage

```typescript
import { safeLogger } from '@shared/logging/safeLogger';

// Instead of:
logger.info('Payment processed', {
  userId: '12345',
  amount: 50000,
  phone: '+966501234567',
  cardNumber: '4111111111111111'
});

// Use:
safeLogger.info('Payment processed', {
  correlation_id: 'uuid-v4-here',
  service: 'WLT'
}, {
  userId: '12345',        // Will be hashed to userId_hash
  amount: 50000,          // Will be bucketed to amount_bucket: '50k-100k'
  phone: '+966501234567', // Will be masked to phone_masked: '***masked***'
  cardNumber: '4111111111111111' // Will be completely removed
});
```

### Business Event Logging

```typescript
safeLogger.logBusinessEvent('Wallet debited', {
  correlation_id: 'txn-123',
  service: 'WLT',
  operation_type: 'debit'
}, {
  wallet_id: 'wallet-456',
  amount: 25000,
  balance_before: 100000,
  balance_after: 75000
});
```

### Operation Logging

```typescript
safeLogger.logOperation('COD settlement', {
  correlation_id: 'settlement-789',
  service: 'DSH',
  route: '/api/settlements'
}, {
  vendor_id: 'vendor-123',
  expected_amount: 50000,
  actual_amount: 49500,
  difference: -500
});
```

### Error Logging

```typescript
try {
  // Some operation
} catch (error) {
  safeLogger.error('Payment failed', error, {
    correlation_id: 'txn-123',
    service: 'WLT'
  }, {
    user_id: 'user-456',
    amount: 30000,
    payment_method: 'wallet'
  });
}
```

## Data Transformation Rules

### Hashed Fields
- `user_id`, `partner_id`, `captain_id`, `donor_id` → `{field}_hash`: SHA256 hash (first 16 chars)

### Masked Fields
- `phone`, `email`, `address`, `national_id`, `id_number` → `{field}_masked`: `***masked***`

### Amount Bucketing
- `amount`, `balance`, `price`, `cost`, `wallet_balance` → `{field}_bucket`: `<1k`, `1k-5k`, `5k-10k`, etc.
- Also adds `{field}_direction`: `positive`, `negative`, or `zero`

### Completely Removed Fields
- `password`, `token`, `secret`, `key`, `auth`, `cvv`, `iban`, `card`, `otp`
- `requestbody`, `body`, `private`, `sensitive`

### Location Data
- GPS coordinates → masked to `***location_masked***`
- Geohash strings → kept as-is (already anonymized)

## Correlation ID

Always include a `correlation_id` (UUID) to trace operations across services:

```typescript
import { randomUUID } from 'crypto';

const correlationId = randomUUID();

// Use throughout the request lifecycle
safeLogger.info('Request started', { correlation_id: correlationId });
safeLogger.info('Processing payment', { correlation_id: correlationId });
safeLogger.info('Request completed', { correlation_id: correlationId });
```

## Migration Guide

### Before (Unsafe)
```typescript
logger.info('User login', {
  userId,
  email,
  ipAddress,
  userAgent: req.headers['user-agent']
});

logger.warn('Payment failed', {
  userId,
  amount,
  cardLast4: '1234',
  error: 'Insufficient funds'
});
```

### After (Safe)
```typescript
safeLogger.info('User login', {
  correlation_id: req.correlationId,
  service: 'AUTH'
}, {
  userId,  // Will be hashed
  email,   // Will be masked
  ipAddress,
  userAgent: req.headers['user-agent']
});

safeLogger.warn('Payment failed', {
  correlation_id: req.correlationId,
  service: 'WLT'
}, {
  userId,      // Will be hashed
  amount,      // Will be bucketed
  cardLast4: '1234', // Safe, already masked
  error: 'Insufficient funds'
});
```

## Integration

### With Express Middleware
```typescript
app.use((req: Request, res: Response, next: NextFunction) => {
  req.correlationId = req.headers['x-correlation-id'] as string || randomUUID();
  next();
});
```

### With Service Classes
```typescript
@Injectable()
export class PaymentService {
  constructor(private readonly logger: SafeLogger) {}

  async processPayment(dto: PaymentDto, correlationId: string) {
    this.logger.logOperation('Process payment', {
      correlation_id: correlationId,
      service: 'WLT'
    }, {
      amount: dto.amount,
      user_id: dto.userId
    });
  }
}
```

## Security Guards

The logging guard (`scripts/guard-logging-no-pii.ts`) allows `SafeLogger` usage but flags direct use of:
- `console.log`, `logger.info`, etc. with sensitive data
- Raw `user_id`, `amount`, `phone` in logs
- Entire `req.body` logging

## Testing

```typescript
describe('SafeLogger', () => {
  it('should hash user IDs', () => {
    const logger = new SafeLogger(mockLogger);
    logger.info('test', {}, { user_id: '123' });

    expect(mockLogger.info).toHaveBeenCalledWith(
      expect.objectContaining({
        payload: expect.objectContaining({
          user_id_hash: expect.any(String) // SHA256 hash
        })
      })
    );
  });
});
```
