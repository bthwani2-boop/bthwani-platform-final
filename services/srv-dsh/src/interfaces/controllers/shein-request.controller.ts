import { Controller, Get, Post, Patch, Param, Body, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { CurrentUser } from '../../../core/decorators/current-user.decorator';
import { JwtPayload } from '../../../core/strategies/jwt.strategy';
import { JwtAuthGuard } from '../../../core/guards/jwt-auth.guard';
import { SheinRequestService } from '../../application/services/shein-request.service';

@ApiTags('APP-USER')
@Controller('api/dls/shein/requests')
@UseGuards(JwtAuthGuard)
export class SheinRequestController {
  constructor(private readonly sheinRequestService: SheinRequestService) {}

  @Post()
  @ApiOperation({
    summary: 'Create a new Shein product request',
    description:
      'Creates a request for purchasing a product from Shein. The request will be reviewed by operations team who will contact the customer to confirm details and pricing before purchase.',
  })
  async createRequest(
    @CurrentUser() user: JwtPayload,
    @Body()
    body: {
      sheinProductUrl: string;
      requestedQty: number;
      variantInfo?: { size?: string; color?: string; notes?: string };
      addressSnapshot?: {
        city?: string;
        district?: string;
        street?: string;
        building?: string;
        unit?: string;
        notes?: string;
        location?: { lat: number; lon: number };
      };
      region?: string;
      city?: string;
      idempotencyKey?: string;
    },
  ): Promise<unknown> {
    return this.sheinRequestService.createRequest(user.sub, body);
  }

  @Get()
  @ApiOperation({ summary: 'List user Shein requests' })
  async listRequests(
    @CurrentUser() user: JwtPayload,
    @Query('status') status?: string,
    @Query('cursor') cursor?: string,
    @Query('limit') limit?: number,
  ): Promise<unknown> {
    return this.sheinRequestService.listUserRequests(
      user.sub,
      status as any,
      cursor,
      limit || 20,
    );
  }

  @Get(':request_id')
  @ApiOperation({ summary: 'Get Shein request details' })
  async getRequest(
    @CurrentUser() user: JwtPayload,
    @Param('request_id') requestId: string,
  ): Promise<unknown> {
    return this.sheinRequestService.getUserRequest(user.sub, requestId);
  }

  @Patch(':request_id/confirm')
  @ApiOperation({
    summary: 'Confirm Shein request after operations team contact',
    description:
      'User confirms the request after operations team has contacted them with pricing and details.',
  })
  async confirmRequest(
    @CurrentUser() user: JwtPayload,
    @Param('request_id') requestId: string,
  ): Promise<unknown> {
    return this.sheinRequestService.confirmByUser(requestId, user.sub);
  }

  @Patch(':request_id/cancel')
  @ApiOperation({ summary: 'Cancel Shein request (before purchase)' })
  async cancelRequest(
    @CurrentUser() user: JwtPayload,
    @Param('request_id') requestId: string,
  ): Promise<unknown> {
    return this.sheinRequestService.cancelByUser(requestId, user.sub);
  }
}

