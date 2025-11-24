import { Injectable, Logger } from '@nestjs/common';
import { LoggerService } from '../../core/services/logger.service';

export interface RateLimitOptions {
  maxRequests: number;
  windowMs: number; // Time window in milliseconds
  blockDurationMs?: number; // How long to block after limit exceeded
}

export interface RateLimitResult {
  allowed: boolean;
  remainingRequests: number;
  resetTime: number;
  blockedUntil?: number;
}

export interface SecurityCheckResult {
  passed: boolean;
  reason?: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
}

@Injectable()
export class SecurityService {
  private readonly logger = new Logger(SecurityService.name);
  private rateLimits = new Map<string, {
    count: number;
    resetTime: number;
    blockedUntil?: number;
  }>();

  // SQL injection patterns
  private readonly sqlInjectionPatterns = [
    /(\b(union|select|insert|delete|update|drop|create|alter|exec|execute)\b)/i,
    /('|(\\x27)|(\\x2D\\x2D)|(\-\-)|(\\x23)|(#)|(\%27)|(%2D%2D))/i,
    /(<script|javascript:|vbscript:|onload=|onerror=)/i,
  ];

  // XSS patterns
  private readonly xssPatterns = [
    /<script[^>]*>.*?<\/script>/gi,
    /javascript:/gi,
    /vbscript:/gi,
    /onload=/gi,
    /onerror=/gi,
    /<iframe[^>]*>/gi,
  ];

  constructor(private readonly loggerService: LoggerService) {
    // Clean up expired rate limits every minute
    setInterval(() => {
      this.cleanupExpiredLimits();
    }, 60000);
  }

  /**
   * Check rate limit for a key
   */
  checkRateLimit(
    key: string,
    options: RateLimitOptions = { maxRequests: 100, windowMs: 60000 }
  ): RateLimitResult {
    const now = Date.now();
    const { maxRequests, windowMs, blockDurationMs = windowMs * 2 } = options;

    let limit = this.rateLimits.get(key);

    // Initialize if not exists
    if (!limit) {
      limit = { count: 0, resetTime: now + windowMs };
      this.rateLimits.set(key, limit);
    }

    // Check if still blocked
    if (limit.blockedUntil && now < limit.blockedUntil) {
      return {
        allowed: false,
        remainingRequests: 0,
        resetTime: limit.resetTime,
        blockedUntil: limit.blockedUntil,
      };
    }

    // Reset if window expired
    if (now > limit.resetTime) {
      limit.count = 0;
      limit.resetTime = now + windowMs;
      limit.blockedUntil = undefined;
    }

    // Check limit
    if (limit.count >= maxRequests) {
      limit.blockedUntil = now + blockDurationMs;
      this.logger.warn(`Rate limit exceeded for key: ${key}`);

      return {
        allowed: false,
        remainingRequests: 0,
        resetTime: limit.resetTime,
        blockedUntil: limit.blockedUntil,
      };
    }

    // Increment counter
    limit.count++;

    return {
      allowed: true,
      remainingRequests: maxRequests - limit.count,
      resetTime: limit.resetTime,
    };
  }

  /**
   * Check for SQL injection
   */
  checkSqlInjection(input: string): SecurityCheckResult {
    if (!input || typeof input !== 'string') {
      return { passed: true, severity: 'low' };
    }

    for (const pattern of this.sqlInjectionPatterns) {
      if (pattern.test(input)) {
        this.logger.warn(`SQL injection attempt detected: ${input.substring(0, 100)}...`);
        return {
          passed: false,
          reason: 'Potential SQL injection detected',
          severity: 'critical'
        };
      }
    }

    return { passed: true, severity: 'low' };
  }

  /**
   * Check for XSS attacks
   */
  checkXss(input: string): SecurityCheckResult {
    if (!input || typeof input !== 'string') {
      return { passed: true, severity: 'low' };
    }

    for (const pattern of this.xssPatterns) {
      if (pattern.test(input)) {
        this.logger.warn(`XSS attempt detected: ${input.substring(0, 100)}...`);
        return {
          passed: false,
          reason: 'Potential XSS attack detected',
          severity: 'high'
        };
      }
    }

    return { passed: true, severity: 'low' };
  }

  /**
   * Sanitize input string
   */
  sanitizeInput(input: string): string {
    if (!input || typeof input !== 'string') {
      return input;
    }

    // Remove potentially dangerous characters
    return input
      .replace(/<script[^>]*>.*?<\/script>/gi, '')
      .replace(/javascript:/gi, '')
      .replace(/vbscript:/gi, '')
      .replace(/onload=/gi, '')
      .replace(/onerror=/gi, '')
      .replace(/<iframe[^>]*>/gi, '')
      .trim();
  }

  /**
   * Validate input data
   */
  validateInput(input: any, rules: {
    maxLength?: number;
    minLength?: number;
    pattern?: RegExp;
    allowedValues?: any[];
    required?: boolean;
  } = {}): SecurityCheckResult {
    // Check required
    if (rules.required && (input === null || input === undefined || input === '')) {
      return {
        passed: false,
        reason: 'Required field is missing',
        severity: 'medium'
      };
    }

    // Skip further validation if not required and empty
    if (!rules.required && (input === null || input === undefined || input === '')) {
      return { passed: true, severity: 'low' };
    }

    const str = String(input);

    // Check length
    if (rules.maxLength && str.length > rules.maxLength) {
      return {
        passed: false,
        reason: `Input exceeds maximum length of ${rules.maxLength}`,
        severity: 'medium'
      };
    }

    if (rules.minLength && str.length < rules.minLength) {
      return {
        passed: false,
        reason: `Input is below minimum length of ${rules.minLength}`,
        severity: 'medium'
      };
    }

    // Check pattern
    if (rules.pattern && !rules.pattern.test(str)) {
      return {
        passed: false,
        reason: 'Input does not match required pattern',
        severity: 'medium'
      };
    }

    // Check allowed values
    if (rules.allowedValues && !rules.allowedValues.includes(input)) {
      return {
        passed: false,
        reason: 'Input value not in allowed list',
        severity: 'medium'
      };
    }

    // Security checks
    const sqlCheck = this.checkSqlInjection(str);
    if (!sqlCheck.passed) {
      return sqlCheck;
    }

    const xssCheck = this.checkXss(str);
    if (!xssCheck.passed) {
      return xssCheck;
    }

    return { passed: true, severity: 'low' };
  }

  /**
   * Generate secure random token
   */
  generateSecureToken(length = 32): string {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let result = '';
    for (let i = 0; i < length; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
  }

  /**
   * Hash sensitive data (placeholder - should use proper crypto)
   */
  hashSensitiveData(data: string): string {
    // This is a placeholder - in production, use proper crypto library
    // For example: crypto.createHash('sha256').update(data).digest('hex')
    return `hashed_${data.length}_${Date.now()}`;
  }

  /**
   * Validate API key format
   */
  validateApiKey(apiKey: string): boolean {
    // Basic validation - should be enhanced based on your API key format
    return /^[A-Za-z0-9_-]{20,100}$/.test(apiKey);
  }

  /**
   * Check IP reputation (placeholder)
   */
  async checkIpReputation(ip: string): Promise<{ score: number; blocked: boolean }> {
    // This would integrate with IP reputation services
    // For now, return safe defaults
    return {
      score: 0.1, // Low risk
      blocked: false
    };
  }

  /**
   * Comprehensive security check
   */
  async comprehensiveSecurityCheck(
    request: {
      ip?: string;
      userAgent?: string;
      userId?: string;
      endpoint: string;
      method: string;
      body?: any;
      headers?: Record<string, string>;
    }
  ): Promise<SecurityCheckResult> {
    // Rate limiting
    const rateLimitKey = `api:${request.ip || 'unknown'}:${request.endpoint}`;
    const rateLimitResult = this.checkRateLimit(rateLimitKey, {
      maxRequests: 100,
      windowMs: 60000, // 1 minute
    });

    if (!rateLimitResult.allowed) {
      return {
        passed: false,
        reason: 'Rate limit exceeded',
        severity: 'medium'
      };
    }

    // IP reputation check
    if (request.ip) {
      const ipCheck = await this.checkIpReputation(request.ip);
      if (ipCheck.blocked) {
        return {
          passed: false,
          reason: 'IP address blocked',
          severity: 'high'
        };
      }
    }

    // Input validation for body
    if (request.body) {
      for (const [key, value] of Object.entries(request.body)) {
        if (typeof value === 'string') {
          const validation = this.validateInput(value, {
            maxLength: 10000, // Reasonable limit
          });
          if (!validation.passed) {
            return validation;
          }
        }
      }
    }

    // API key validation if present
    if (request.headers?.['x-api-key']) {
      if (!this.validateApiKey(request.headers['x-api-key'])) {
        return {
          passed: false,
          reason: 'Invalid API key format',
          severity: 'high'
        };
      }
    }

    return { passed: true, severity: 'low' };
  }

  /**
   * Clean up expired rate limits
   */
  private cleanupExpiredLimits(): void {
    const now = Date.now();
    const toDelete: string[] = [];

    for (const [key, limit] of this.rateLimits.entries()) {
      if (now > limit.resetTime && (!limit.blockedUntil || now > limit.blockedUntil)) {
        toDelete.push(key);
      }
    }

    toDelete.forEach(key => this.rateLimits.delete(key));

    if (toDelete.length > 0) {
      this.logger.debug(`Cleaned up ${toDelete.length} expired rate limits`);
    }
  }

  /**
   * Get rate limit statistics
   */
  getRateLimitStats() {
    return {
      totalKeys: this.rateLimits.size,
      blockedKeys: Array.from(this.rateLimits.values()).filter(l => l.blockedUntil).length,
    };
  }
}
