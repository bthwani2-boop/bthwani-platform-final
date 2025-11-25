import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap, catchError } from 'rxjs/operators';
import { Request, Response } from 'express';
import { LoggerService } from '../core/services/logger.service';
import { MetricsService } from '../services/metrics.service';

@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  constructor(
    private readonly logger: LoggerService,
    private readonly metricsService: MetricsService,
  ) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const ctx = context.switchToHttp();
    const request = ctx.getRequest<Request>();
    const response = ctx.getResponse<Response>();

    const traceId = this.getTraceId(request);
    const startTime = Date.now();
    const method = request.method;
    const url = request.url;
    const userAgent = request.get('User-Agent') || 'Unknown';
    const ip = request.ip || request.connection.remoteAddress || 'Unknown';

    // Log incoming request
    this.logger.log('HTTP Request Started', {
      traceId,
      method,
      url,
      ip,
      userAgent,
      headers: this.sanitizeHeaders(request.headers),
      query: request.query,
      body: this.shouldLogBody(request) ? this.sanitizeBody(request.body) : '[BODY LOGGING DISABLED]',
    });

    return next.handle().pipe(
      tap((data) => {
        const duration = Date.now() - startTime;
        const statusCode = response.statusCode;

        // Record performance metrics
        this.metricsService.recordPerformanceMetric({
          operation: 'http_request',
          duration,
          success: statusCode < 400,
          metadata: {
            method,
            url,
            statusCode,
            ip,
            userAgent,
          },
        });

        // Log successful response
        this.logger.log('HTTP Request Completed', {
          traceId,
          method,
          url,
          statusCode,
          duration: `${duration}ms`,
          ip,
          responseSize: this.getResponseSize(data),
        });
      }),
      catchError((error) => {
        const duration = Date.now() - startTime;

        // Record error metrics
        this.metricsService.recordPerformanceMetric({
          operation: 'http_request',
          duration,
          success: false,
          errorType: error.constructor?.name || 'UnknownError',
          metadata: {
            method,
            url,
            ip,
            userAgent,
          },
        });

        // Log error (detailed logging will be handled by GlobalExceptionFilter)
        this.logger.error('HTTP Request Failed', {
          traceId,
          method,
          url,
          duration: `${duration}ms`,
          ip,
          error: error.message || 'Unknown error',
        });

        throw error;
      }),
    );
  }

  private getTraceId(request: Request): string {
    return (
      request.headers['x-request-id'] as string ||
      request.headers['x-trace-id'] as string ||
      Array.from({ length: 32 }, () => Math.floor(Math.random() * 16).toString(16)).join('')
    );
  }

  private sanitizeHeaders(headers: any): any {
    const sensitiveHeaders = ['authorization', 'cookie', 'x-api-key', 'x-auth-token'];
    const sanitized = { ...headers };

    sensitiveHeaders.forEach(header => {
      if (sanitized[header]) {
        sanitized[header] = '[REDACTED]';
      }
    });

    return sanitized;
  }

  private shouldLogBody(request: Request): boolean {
    // Don't log bodies for sensitive endpoints or large payloads
    const sensitivePaths = ['/auth', '/login', '/register', '/password'];
    const isSensitive = sensitivePaths.some(path => request.url.includes(path));

    // Don't log large bodies
    const contentLength = parseInt(request.headers['content-length'] || '0');
    const isLarge = contentLength > 1024 * 10; // 10KB

    return !isSensitive && !isLarge;
  }

  private sanitizeBody(body: any): any {
    if (!body || typeof body !== 'object') {
      return body;
    }

    const sensitiveFields = ['password', 'token', 'secret', 'key', 'cvv', 'pin'];
    const sanitized = { ...body };

    sensitiveFields.forEach(field => {
      if (sanitized[field]) {
        sanitized[field] = '[REDACTED]';
      }
    });

    return sanitized;
  }

  private getResponseSize(data: any): string {
    try {
      const size = Buffer.byteLength(JSON.stringify(data), 'utf8');
      if (size < 1024) {
        return `${size} bytes`;
      } else if (size < 1024 * 1024) {
        return `${(size / 1024).toFixed(1)} KB`;
      } else {
        return `${(size / (1024 * 1024)).toFixed(1)} MB`;
      }
    } catch {
      return 'Unknown';
    }
  }
}
