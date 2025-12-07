import { Injectable, NotFoundException } from '@nestjs/common';
import { LoggerService } from '@core/services/logger.service';

export interface SecurityHeader {
  domain: string;
  headerName: string;
  headerValue: string;
  enabled: boolean;
  environment: string;
}

@Injectable()
export class SecurityService {
  private securityHeaders: Map<string, SecurityHeader[]> = new Map();

  constructor(private readonly logger: LoggerService) {
    // Initialize with default security headers
    this.initializeDefaultHeaders();
  }

  /**
   * Initialize Default Security Headers
   */
  private initializeDefaultHeaders(): void {
    const defaultHeaders: SecurityHeader[] = [
      {
        domain: 'api.bthwani.com',
        headerName: 'Strict-Transport-Security',
        headerValue: 'max-age=63072000; includeSubDomains; preload',
        enabled: true,
        environment: 'production',
      },
      {
        domain: 'api.bthwani.com',
        headerName: 'X-Content-Type-Options',
        headerValue: 'nosniff',
        enabled: true,
        environment: 'production',
      },
      {
        domain: 'api.bthwani.com',
        headerName: 'X-Frame-Options',
        headerValue: 'DENY',
        enabled: true,
        environment: 'production',
      },
      {
        domain: 'api.bthwani.com',
        headerName: 'X-XSS-Protection',
        headerValue: '1; mode=block',
        enabled: true,
        environment: 'production',
      },
      {
        domain: 'api.bthwani.com',
        headerName: 'Referrer-Policy',
        headerValue: 'strict-origin-when-cross-origin',
        enabled: true,
        environment: 'production',
      },
    ];

    this.securityHeaders.set('api.bthwani.com', defaultHeaders);
  }

  /**
   * Get Security Headers
   */
  async getSecurityHeaders(domain: string, environment: string = 'production'): Promise<SecurityHeader[]> {
    const headers = this.securityHeaders.get(domain) || [];
    return headers.filter((h) => h.enabled && h.environment === environment);
  }

  /**
   * Update Security Headers
   */
  async updateSecurityHeaders(
    domain: string,
    headers: SecurityHeader[],
    userId: string,
  ): Promise<SecurityHeader[]> {
    // Validate headers
    for (const header of headers) {
      if (header.domain !== domain) {
        throw new Error(`Header domain ${header.domain} does not match requested domain ${domain}`);
      }
    }

    this.securityHeaders.set(domain, headers);

    this.logger.log('Security headers updated', {
      domain,
      headerCount: headers.length,
      userId,
    });

    return headers;
  }

  /**
   * Get CSP (Content Security Policy) Header
   */
  async getCSPHeader(domain: string): Promise<string | null> {
    const headers = await this.getSecurityHeaders(domain);
    const cspHeader = headers.find((h) => h.headerName === 'Content-Security-Policy');
    return cspHeader?.headerValue || null;
  }

  /**
   * Update CSP Header
   */
  async updateCSPHeader(
    domain: string,
    cspValue: string,
    environment: string,
    userId: string,
  ): Promise<void> {
    const headers = await this.getSecurityHeaders(domain, environment);
    const existingCspIndex = headers.findIndex((h) => h.headerName === 'Content-Security-Policy');

    const cspHeader: SecurityHeader = {
      domain,
      headerName: 'Content-Security-Policy',
      headerValue: cspValue,
      enabled: true,
      environment,
    };

    if (existingCspIndex >= 0) {
      headers[existingCspIndex] = cspHeader;
    } else {
      headers.push(cspHeader);
    }

    await this.updateSecurityHeaders(domain, headers, userId);
  }
}
