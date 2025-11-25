import { Injectable, NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { safeLogger } from '../../../shared/src/logging/safeLogger';
import { randomUUID } from 'crypto';

@Injectable()
export class SecurityMiddleware implements NestMiddleware {
  use(req: Request, res: Response, next: NextFunction) {
    // Security Headers
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('X-XSS-Protection', '1; mode=block');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');

    // Content Security Policy
    res.setHeader('Content-Security-Policy',
      "default-src 'self'; " +
      "script-src 'self' 'unsafe-inline' 'unsafe-eval'; " +
      "style-src 'self' 'unsafe-inline'; " +
      "img-src 'self' data: https:; " +
      "font-src 'self' data:; " +
      "connect-src 'self' https:; " +
      "media-src 'self'; " +
      "object-src 'none'; " +
      "frame-ancestors 'none';"
    );

    // CORS headers (basic - should be configured properly in production)
    res.setHeader('Access-Control-Allow-Origin', process.env.ALLOWED_ORIGINS || 'http://localhost:3000');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-API-Key, Idempotency-Key');
    res.setHeader('Access-Control-Max-Age', '86400');

    // Handle preflight requests
    if (req.method === 'OPTIONS') {
      res.status(200).end();
      return;
    }

    // Request logging (basic)
    const startTime = Date.now();
    const originalSend = res.send;

    res.send = function(body) {
      const duration = Date.now() - startTime;
      const correlationId = req.headers['x-correlation-id'] as string || randomUUID();

      safeLogger.logOperation('HTTP Request completed', {
        correlation_id: correlationId,
        service: 'API',
        method: req.method,
        route: req.url,
        status_code: res.statusCode,
        duration_ms: duration
      });

      return originalSend.call(this, body);
    };

    next();
  }
}
