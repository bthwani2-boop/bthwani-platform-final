import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
  BadRequestException,
  UnauthorizedException,
  ForbiddenException,
  NotFoundException,
  ConflictException,
  InternalServerErrorException,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { LoggerService } from '../core/services/logger.service';
import { MetricsService } from '../services/metrics.service';

@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  constructor(
    private readonly logger: LoggerService,
    private readonly metricsService: MetricsService,
  ) {}

  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    const traceId = this.getTraceId(request);
    const timestamp = new Date().toISOString();

    let status: number;
    let errorCode: string;
    let title: string;
    let detail: string;
    let errors: any[] | undefined;

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const exceptionResponse = exception.getResponse();

      if (typeof exceptionResponse === 'string') {
        title = exceptionResponse;
        detail = exceptionResponse;
        errorCode = this.getErrorCodeFromStatus(status);
      } else if (typeof exceptionResponse === 'object' && exceptionResponse !== null) {
        const responseObj = exceptionResponse as any;
        title = responseObj.title || responseObj.error || 'HTTP Exception';
        detail = responseObj.detail || responseObj.message || responseObj.errorDescription || 'An error occurred';
        errorCode = responseObj.code || responseObj.errorCode || this.getErrorCodeFromStatus(status);
        errors = responseObj.errors;
      } else {
        title = 'HTTP Exception';
        detail = 'An HTTP error occurred';
        errorCode = this.getErrorCodeFromStatus(status);
      }
    } else if (exception instanceof Error) {
      // Handle non-HTTP exceptions
      status = HttpStatus.INTERNAL_SERVER_ERROR;
      errorCode = 'DSH-500-INTERNAL_ERROR';
      title = 'Internal Server Error';
      detail = 'An unexpected error occurred';

      // Log the actual error for debugging
      this.logger.error('Unhandled exception', {
        traceId,
        error: exception.message,
        stack: exception.stack,
        name: exception.name,
      });
    } else {
      // Handle unknown exceptions
      status = HttpStatus.INTERNAL_SERVER_ERROR;
      errorCode = 'DSH-500-UNKNOWN_ERROR';
      title = 'Unknown Error';
      detail = 'An unknown error occurred';

      this.logger.error('Unknown exception type', {
        traceId,
        exception: String(exception),
      });
    }

    // Record error metrics
    this.metricsService.recordPerformanceMetric({
      operation: 'http_request',
      duration: 0, // We don't have duration here
      success: false,
      errorType: errorCode,
      metadata: {
        status,
        method: request.method,
        url: request.url,
        userAgent: request.get('User-Agent'),
      },
    });

    // Log structured error
    this.logger.error('HTTP Error Response', {
      traceId,
      status,
      errorCode,
      title,
      detail,
      method: request.method,
      url: request.url,
      ip: request.ip,
      userAgent: request.get('User-Agent'),
      errors,
    });

    // Build error response
    const errorResponse = {
      type: this.getErrorType(status),
      title,
      status,
      detail,
      code: errorCode,
      traceId,
      timestamp,
      ...(errors && { errors }),
      ...(process.env.NODE_ENV === 'development' && {
        stack: exception instanceof Error ? exception.stack : undefined,
      }),
    };

    response.status(status).json(errorResponse);
  }

  private getTraceId(request: Request): string {
    return (
      request.headers['x-request-id'] as string ||
      request.headers['x-trace-id'] as string ||
      Array.from({ length: 32 }, () => Math.floor(Math.random() * 16).toString(16)).join('')
    );
  }

  private getErrorCodeFromStatus(status: number): string {
    const statusMap: Record<number, string> = {
      400: 'DSH-400-BAD_REQUEST',
      401: 'DSH-401-UNAUTHORIZED',
      403: 'DSH-403-FORBIDDEN',
      404: 'DSH-404-NOT_FOUND',
      409: 'DSH-409-CONFLICT',
      422: 'DSH-422-UNPROCESSABLE_ENTITY',
      429: 'DSH-429-TOO_MANY_REQUESTS',
      500: 'DSH-500-INTERNAL_ERROR',
      502: 'DSH-502-BAD_GATEWAY',
      503: 'DSH-503-SERVICE_UNAVAILABLE',
      504: 'DSH-504-GATEWAY_TIMEOUT',
    };

    return statusMap[status] || `DSH-${status}-UNKNOWN`;
  }

  private getErrorType(status: number): string {
    const baseUrl = 'https://errors.bthwani.com/dsh';

    if (status >= 400 && status < 500) {
      return `${baseUrl}/client-error`;
    } else if (status >= 500) {
      return `${baseUrl}/server-error`;
    }

    return `${baseUrl}/unknown-error`;
  }
}
