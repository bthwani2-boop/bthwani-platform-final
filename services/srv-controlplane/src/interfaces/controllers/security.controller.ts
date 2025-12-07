import {
  Controller,
  Get,
  Put,
  Body,
  Param,
  Query,
  UseGuards,
  Request,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiResponse } from '@nestjs/swagger';
import { SecurityService } from '../../application/services/security.service';
import { JwtAuthGuard } from '@core/guards/jwt-auth.guard';
import { IdempotencyGuard } from '@core/guards/idempotency.guard';
import { RbacGuard, Roles } from '@core/guards/rbac.guard';

@ApiTags('DASH-SSOT', 'DASH-ADMIN')
@Controller('api/control-plane/security')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RbacGuard)
export class SecurityController {
  constructor(private readonly securityService: SecurityService) {}

  @Get('headers')
  @Roles('admin', 'ops', 'security')
  @ApiOperation({ summary: 'Get security headers', operationId: 'controlplane_get_security_headers' })
  @ApiResponse({ status: 200, description: 'Security headers' })
  async getSecurityHeaders(
    @Query('domain') domain: string = 'api.bthwani.com',
    @Query('environment') environment: string = 'production',
  ) {
    return this.securityService.getSecurityHeaders(domain, environment);
  }

  @Put('headers')
  @UseGuards(IdempotencyGuard)
  @Roles('admin', 'security')
  @ApiOperation({ summary: 'Update security headers', operationId: 'controlplane_update_security_headers' })
  @ApiResponse({ status: 200, description: 'Security headers updated' })
  async updateSecurityHeaders(
    @Query('domain') domain: string = 'api.bthwani.com',
    @Body()
    body: {
      headers: Array<{
        domain: string;
        headerName: string;
        headerValue: string;
        enabled: boolean;
        environment: string;
      }>;
    },
    @Request() req: any,
  ) {
    const userId = req.user?.id || req.user?.sub || 'system';
    return this.securityService.updateSecurityHeaders(domain, body.headers, userId);
  }

  @Get('csp')
  @Roles('admin', 'ops', 'security')
  @ApiOperation({ summary: 'Get CSP header', operationId: 'controlplane_get_csp_header' })
  @ApiResponse({ status: 200, description: 'CSP header value' })
  async getCSPHeader(@Query('domain') domain: string = 'api.bthwani.com') {
    const csp = await this.securityService.getCSPHeader(domain);
    return { csp };
  }

  @Put('csp')
  @UseGuards(IdempotencyGuard)
  @Roles('admin', 'security')
  @ApiOperation({ summary: 'Update CSP header', operationId: 'controlplane_update_csp_header' })
  @ApiResponse({ status: 200, description: 'CSP header updated' })
  async updateCSPHeader(
    @Query('domain') domain: string = 'api.bthwani.com',
    @Query('environment') environment: string = 'production',
    @Body() body: { csp: string },
    @Request() req: any,
  ) {
    const userId = req.user?.id || req.user?.sub || 'system';
    await this.securityService.updateCSPHeader(domain, body.csp, environment, userId);
    return { success: true };
  }
}
