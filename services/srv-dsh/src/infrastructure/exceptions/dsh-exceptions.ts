import { HttpException, HttpStatus } from '@nestjs/common';

export class DshException extends HttpException {
  constructor(
    message: string,
    status: HttpStatus,
    errorCode: string,
    details?: Record<string, any>,
  ) {
    super(
      {
        type: `https://errors.bthwani.com/dsh/${errorCode.toLowerCase()}`,
        title: message,
        status,
        detail: message,
        code: `DSH-${status}-${errorCode}`,
        ...(details && { details }),
      },
      status,
    );
  }
}

// Order-related exceptions
export class OrderNotFoundException extends DshException {
  constructor(orderId: string) {
    super(
      'Order not found',
      HttpStatus.NOT_FOUND,
      'ORDER_NOT_FOUND',
      { orderId },
    );
  }
}

export class OrderAlreadyExistsException extends DshException {
  constructor(idempotencyKey: string) {
    super(
      'Order already exists',
      HttpStatus.CONFLICT,
      'ORDER_ALREADY_EXISTS',
      { idempotencyKey },
    );
  }
}

export class InvalidOrderStatusException extends DshException {
  constructor(currentStatus: string, requestedStatus: string) {
    super(
      'Invalid order status transition',
      HttpStatus.CONFLICT,
      'INVALID_ORDER_STATUS',
      { currentStatus, requestedStatus },
    );
  }
}

export class OrderCancellationException extends DshException {
  constructor(reason: string) {
    super(
      'Order cannot be cancelled',
      HttpStatus.CONFLICT,
      'ORDER_CANNOT_CANCEL',
      { reason },
    );
  }
}

// Payment-related exceptions
export class PaymentFailedException extends DshException {
  constructor(reason: string, details?: Record<string, any>) {
    super(
      'Payment processing failed',
      HttpStatus.PAYMENT_REQUIRED,
      'PAYMENT_FAILED',
      { reason, ...details },
    );
  }
}

export class InsufficientFundsException extends DshException {
  constructor(required: number, available: number) {
    super(
      'Insufficient funds',
      HttpStatus.PAYMENT_REQUIRED,
      'INSUFFICIENT_FUNDS',
      { required, available },
    );
  }
}

// Validation exceptions
export class ValidationException extends DshException {
  constructor(errors: Record<string, string[]>) {
    super(
      'Validation failed',
      HttpStatus.BAD_REQUEST,
      'VALIDATION_ERROR',
      { errors },
    );
  }
}

export class ProductNotFoundException extends DshException {
  constructor(sku: string) {
    super(
      'Product not found',
      HttpStatus.BAD_REQUEST,
      'PRODUCT_NOT_FOUND',
      { sku },
    );
  }
}

// Business logic exceptions
export class BusinessRuleViolationException extends DshException {
  constructor(rule: string, details?: Record<string, any>) {
    super(
      'Business rule violation',
      HttpStatus.UNPROCESSABLE_ENTITY,
      'BUSINESS_RULE_VIOLATION',
      { rule, ...details },
    );
  }
}

export class ServiceUnavailableException extends DshException {
  constructor(service: string, reason?: string) {
    super(
      'Service temporarily unavailable',
      HttpStatus.SERVICE_UNAVAILABLE,
      'SERVICE_UNAVAILABLE',
      { service, reason },
    );
  }
}

export class RateLimitExceededException extends DshException {
  constructor(limit: number, resetTime: number) {
    super(
      'Rate limit exceeded',
      HttpStatus.TOO_MANY_REQUESTS,
      'RATE_LIMIT_EXCEEDED',
      { limit, resetTime },
    );
  }
}

// Security exceptions
export class SecurityViolationException extends DshException {
  constructor(violation: string, details?: Record<string, any>) {
    super(
      'Security violation detected',
      HttpStatus.FORBIDDEN,
      'SECURITY_VIOLATION',
      { violation, ...details },
    );
  }
}

export class IdempotencyViolationException extends DshException {
  constructor(key: string, reason: string) {
    super(
      'Idempotency violation',
      HttpStatus.CONFLICT,
      'IDEMPOTENCY_VIOLATION',
      { key, reason },
    );
  }
}
