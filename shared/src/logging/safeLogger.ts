import { createHash } from 'crypto';

// Simple hash function for IDs (not for passwords)
function hashId(value: string | number): string {
  if (typeof value === 'number') {
    value = value.toString();
  }
  return createHash('sha256').update(value).digest('hex').substring(0, 16);
}

// Bucket amounts into ranges to avoid logging exact financial values
function getAmountBucket(value: number): string {
  if (value < 0) return 'negative';
  if (value === 0) return 'zero';
  if (value < 1000) return '<1k';
  if (value < 5000) return '1k-5k';
  if (value < 10000) return '5k-10k';
  if (value < 50000) return '10k-50k';
  if (value < 100000) return '50k-100k';
  if (value < 500000) return '100k-500k';
  if (value < 1000000) return '500k-1M';
  return '>1M';
}

// Safe logging context interface
export interface SafeLogContext {
  correlation_id?: string;
  service?: string;
  route?: string;
  method?: string;
  user_hash?: string;
  operation_type?: string;
  // Add other safe context fields as needed
}

// Sanitize payload by removing or masking sensitive data
function sanitizePayload(payload: Record<string, unknown>): Record<string, unknown> {
  const clone: Record<string, unknown> = {};

  for (const [key, value] of Object.entries(payload)) {
    const k = key.toLowerCase();

    // Block completely forbidden fields
    if (
      k.includes('password') ||
      k.includes('token') ||
      k.includes('secret') ||
      k.includes('key') ||
      k.includes('auth') ||
      k.includes('cvv') ||
      k.includes('iban') ||
      k.includes('card') ||
      k.includes('otp') ||
      k.includes('requestbody') ||
      k === 'body' ||
      k.includes('private') ||
      k.includes('sensitive')
    ) {
      continue; // Completely remove these fields
    }

    // Hash user identifiers
    if (k === 'user_id' || k === 'userid' || k === 'partner_id' || k === 'captain_id' || k === 'donor_id') {
      clone[`${key}_hash`] = typeof value === 'string' || typeof value === 'number' ? hashId(value) : 'masked';
      continue;
    }

    // Mask PII fields
    if (k === 'phone' || k === 'email' || k === 'address' || k === 'national_id' || k === 'id_number') {
      clone[`${key}_masked`] = '***masked***';
      continue;
    }

    // Bucket financial amounts
    if (k.includes('amount') || k.includes('balance') || k.includes('price') || k.includes('cost') || k.includes('wallet_balance')) {
      if (typeof value === 'number') {
        clone[`${key}_bucket`] = getAmountBucket(value);
        clone[`${key}_direction`] = value > 0 ? 'positive' : value < 0 ? 'negative' : 'zero';
      } else {
        clone[`${key}_masked`] = 'masked_amount';
      }
      continue;
    }

    // Handle location data
    if (k.includes('lat') || k.includes('lng') || k.includes('latitude') || k.includes('longitude') || k.includes('coordinates')) {
      if (typeof value === 'number') {
        clone[`${key}_masked`] = '***location_masked***';
      } else {
        clone[key] = value; // Keep non-numeric location data (like geohash strings)
      }
      continue;
    }

    // Handle arrays and objects recursively
    if (Array.isArray(value)) {
      clone[key] = value.map(item => {
        if (typeof item === 'object' && item !== null) {
          return sanitizePayload(item as Record<string, unknown>);
        }
        return item;
      });
      continue;
    }

    if (typeof value === 'object' && value !== null && !(value instanceof Date)) {
      clone[key] = sanitizePayload(value as Record<string, unknown>);
      continue;
    }

    // Keep safe primitive values
    clone[key] = value;
  }

  return clone;
}

// Main SafeLogger class
class SafeLogger {
  private logger: any; // Assume you have a logger instance

  constructor(loggerInstance?: any) {
    // In a real implementation, inject the actual logger
    this.logger = loggerInstance || console;
  }

  // Business operation logging (safe by default)
  logBusinessEvent(message: string, context: SafeLogContext = {}, payload: Record<string, unknown> = {}) {
    const safePayload = sanitizePayload(payload);
    this.logger.info({
      level: 'info',
      message,
      ...context,
      payload: safePayload,
      event_type: 'business'
    });
  }

  // Operation logging with correlation
  logOperation(operation: string, context: SafeLogContext = {}, payload: Record<string, unknown> = {}) {
    const safePayload = sanitizePayload(payload);
    this.logger.info({
      level: 'info',
      message: `Operation: ${operation}`,
      operation,
      ...context,
      payload: safePayload,
      timestamp: new Date().toISOString()
    });
  }

  // Info level logging
  info(message: string, context: SafeLogContext = {}, payload: Record<string, unknown> = {}) {
    const safePayload = sanitizePayload(payload);
    this.logger.info({
      level: 'info',
      message,
      ...context,
      payload: safePayload
    });
  }

  // Warning level logging
  warn(message: string, context: SafeLogContext = {}, payload: Record<string, unknown> = {}) {
    const safePayload = sanitizePayload(payload);
    this.logger.warn({
      level: 'warn',
      message,
      ...context,
      payload: safePayload
    });
  }

  // Error level logging (be careful with stack traces)
  error(message: string, error?: Error, context: SafeLogContext = {}, payload: Record<string, unknown> = {}) {
    const safePayload = sanitizePayload(payload);

    // Sanitize error if present
    let safeError = undefined;
    if (error) {
      safeError = {
        name: error.name,
        message: error.message,
        // Don't include stack trace as it might contain sensitive paths
        // stack: error.stack
      };
    }

    this.logger.error({
      level: 'error',
      message,
      error: safeError,
      ...context,
      payload: safePayload
    });
  }

  // Debug level logging (use sparingly in production)
  debug(message: string, context: SafeLogContext = {}, payload: Record<string, unknown> = {}) {
    const safePayload = sanitizePayload(payload);
    this.logger.debug({
      level: 'debug',
      message,
      ...context,
      payload: safePayload
    });
  }
}

// Export singleton instance
export const safeLogger = new SafeLogger();

// Export class for custom instances
export { SafeLogger };
export default safeLogger;
