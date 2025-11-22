import {
  Controller,
  Get,
  Post,
  Patch,
  Put,
  Delete,
  Param,
  Query,
  Body,
  Headers,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiHeader, ApiBearerAuth } from '@nestjs/swagger';
import { CurrentUser } from '@core/decorators/current-user.decorator';
import { JwtPayload } from '@core/strategies/jwt.strategy';
import { Roles } from '@core/guards/rbac.guard';
import { JwtAuthGuard } from '@core/guards/jwt-auth.guard';
import { IdempotencyGuard } from '@core/guards/idempotency.guard';
import { DshPartnersService } from '../../application/services/dsh-partners.service';
import { DshStoreService } from '../../application/services/dsh-store.service';

@ApiTags('APP-PARTNER')
@Controller('api/dls/partners')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class DshPartnersApiController {
  constructor(
    private readonly partnersService: DshPartnersService,
    private readonly storeService: DshStoreService,
  ) {}

  @Post('intake')
  @UseGuards(IdempotencyGuard)
  @ApiHeader({ name: 'Idempotency-Key', required: true })
  @ApiOperation({ summary: 'Start partner intake case and create a provisional partner record' })
  @HttpCode(HttpStatus.CREATED)
  async startIntake(
    @CurrentUser() user: JwtPayload,
    @Headers('idempotency-key') idempotencyKey: string,
    @Body() body: unknown,
  ): Promise<unknown> {
    return this.partnersService.startIntake(user.sub, body, idempotencyKey);
  }

  @Post('me/inventory/adjust')
  @UseGuards(IdempotencyGuard)
  @ApiHeader({ name: 'Idempotency-Key', required: true })
  @ApiOperation({ summary: 'Adjust stock/count for specific SKUs (optional profile)' })
  @HttpCode(HttpStatus.OK)
  @Roles('partner')
  async adjustInventory(
    @CurrentUser() user: JwtPayload,
    @Headers('idempotency-key') idempotencyKey: string,
    @Body() body: unknown,
  ): Promise<unknown> {
    return this.partnersService.adjustInventory(user.sub, body, idempotencyKey);
  }

  @Get('me/policies')
  @ApiOperation({ summary: 'Get active delivery modes/platform-partner-pickup policy toggles' })
  @Roles('partner')
  async getMyPolicies(@CurrentUser() user: JwtPayload): Promise<unknown> {
    return this.partnersService.getMyPolicies(user.sub);
  }

  @Patch('me/policies')
  @UseGuards(IdempotencyGuard)
  @ApiHeader({ name: 'Idempotency-Key', required: true })
  @ApiOperation({ summary: 'Update partner policy toggles subject to admin approval gates' })
  @HttpCode(HttpStatus.OK)
  @Roles('partner')
  async updateMyPolicies(
    @CurrentUser() user: JwtPayload,
    @Headers('idempotency-key') idempotencyKey: string,
    @Body() body: unknown,
  ): Promise<unknown> {
    return this.partnersService.updateMyPolicies(user.sub, body, idempotencyKey);
  }

  @Get('me/slots')
  @ApiOperation({ summary: 'List partner-defined pickup/delivery time slots for dark-store mode' })
  @Roles('partner')
  async listMySlots(@CurrentUser() user: JwtPayload): Promise<unknown> {
    return this.partnersService.listMySlots(user.sub);
  }

  @Post('me/slots')
  @UseGuards(IdempotencyGuard)
  @ApiHeader({ name: 'Idempotency-Key', required: true })
  @ApiOperation({ summary: 'Create or update a time slot definition' })
  @HttpCode(HttpStatus.OK)
  @Roles('partner')
  async upsertSlot(
    @CurrentUser() user: JwtPayload,
    @Headers('idempotency-key') idempotencyKey: string,
    @Body() body: unknown,
  ): Promise<unknown> {
    return this.partnersService.upsertSlot(user.sub, body, idempotencyKey);
  }

  @Delete('me/slots/:slot_id')
  @UseGuards(IdempotencyGuard)
  @ApiHeader({ name: 'Idempotency-Key', required: true })
  @ApiOperation({ summary: 'Delete an existing time slot definition' })
  @HttpCode(HttpStatus.OK)
  @Roles('partner')
  async deleteSlot(
    @CurrentUser() user: JwtPayload,
    @Param('slot_id') slotId: string,
    @Headers('idempotency-key') idempotencyKey: string,
  ): Promise<unknown> {
    return this.partnersService.deleteSlot(user.sub, slotId, idempotencyKey);
  }

  @Get('me/zones')
  @ApiOperation({ summary: 'Get coverage zones of the store' })
  @Roles('partner')
  async getMyZones(@CurrentUser() user: JwtPayload): Promise<unknown> {
    return this.partnersService.getMyZones(user.sub);
  }

  @Patch('me/zones')
  @UseGuards(IdempotencyGuard)
  @ApiHeader({ name: 'Idempotency-Key', required: true })
  @ApiOperation({ summary: 'Update coverage zones subject to review/approval if flagged' })
  @HttpCode(HttpStatus.OK)
  @Roles('partner')
  async updateMyZones(
    @CurrentUser() user: JwtPayload,
    @Headers('idempotency-key') idempotencyKey: string,
    @Body() body: unknown,
  ): Promise<unknown> {
    return this.partnersService.updateMyZones(user.sub, body, idempotencyKey);
  }

  @Get('pending')
  @ApiOperation({ summary: 'List pending partner intakes with pagination' })
  @Roles('admin')
  async listPending(
    @Query('cursor') cursor?: string,
    @Query('limit') limit?: number,
  ): Promise<unknown> {
    return this.partnersService.listPending({ cursor, limit });
  }

  @Get(':partner_id')
  @ApiOperation({ summary: 'Get partner details' })
  @Roles('admin')
  async getPartner(@Param('partner_id') partnerId: string): Promise<unknown> {
    return this.partnersService.getPartner(partnerId);
  }

  @Post(':partner_id/approve')
  @UseGuards(IdempotencyGuard)
  @ApiHeader({ name: 'Idempotency-Key', required: true })
  @ApiOperation({ summary: 'Approve partner; requires step-up; writes immutable audit' })
  @HttpCode(HttpStatus.OK)
  @Roles('admin')
  async approvePartner(
    @Param('partner_id') partnerId: string,
    @Headers('idempotency-key') idempotencyKey: string,
    @Body() body?: unknown,
  ): Promise<unknown> {
    return this.partnersService.approvePartner(partnerId, idempotencyKey, body);
  }

  @Put(':partner_id/bank')
  @UseGuards(IdempotencyGuard)
  @ApiHeader({ name: 'Idempotency-Key', required: true })
  @ApiOperation({ summary: 'Set payout bank details with step-up verification' })
  @HttpCode(HttpStatus.OK)
  @Roles('partner', 'admin')
  async setBank(
    @CurrentUser() user: JwtPayload,
    @Param('partner_id') partnerId: string,
    @Headers('idempotency-key') idempotencyKey: string,
    @Body() body: unknown,
  ): Promise<unknown> {
    return this.partnersService.setBank(partnerId, body, idempotencyKey);
  }

  @Post(':partner_id/documents')
  @UseGuards(IdempotencyGuard)
  @ApiHeader({ name: 'Idempotency-Key', required: true })
  @ApiOperation({ summary: 'Upload KYC/permit documents with AV scan and immutable audit trail' })
  @HttpCode(HttpStatus.OK)
  @Roles('partner', 'admin')
  async uploadDocument(
    @Param('partner_id') partnerId: string,
    @Headers('idempotency-key') idempotencyKey: string,
    @Body() body: unknown,
  ): Promise<unknown> {
    return this.partnersService.uploadDocument(partnerId, body, idempotencyKey);
  }

  @Post(':partner_id/identity')
  @UseGuards(IdempotencyGuard)
  @ApiHeader({ name: 'Idempotency-Key', required: true })
  @ApiOperation({
    summary: 'Submit legal name, CRN, tax id, owner info. Sensitive fields masked on export',
  })
  @HttpCode(HttpStatus.OK)
  @Roles('partner', 'admin')
  async submitIdentity(
    @Param('partner_id') partnerId: string,
    @Headers('idempotency-key') idempotencyKey: string,
    @Body() body: unknown,
  ): Promise<unknown> {
    return this.partnersService.submitIdentity(partnerId, body, idempotencyKey);
  }

  @Post(':partner_id/notifications')
  @UseGuards(IdempotencyGuard)
  @ApiHeader({ name: 'Idempotency-Key', required: true })
  @ApiOperation({ summary: 'Dispatch SMS/WhatsApp notification to partner' })
  @HttpCode(HttpStatus.OK)
  @Roles('admin')
  async dispatchNotification(
    @Param('partner_id') partnerId: string,
    @Headers('idempotency-key') idempotencyKey: string,
    @Body() body: unknown,
  ): Promise<unknown> {
    return this.partnersService.dispatchNotification(partnerId, body, idempotencyKey);
  }

  @Get(':partner_id/policies')
  @ApiOperation({ summary: 'Get partner policies for platform/partner/pickup modes' })
  @Roles('admin', 'partner')
  async getPolicies(@Param('partner_id') partnerId: string): Promise<unknown> {
    return this.partnersService.getPolicies(partnerId);
  }

  @Post(':partner_id/reject')
  @UseGuards(IdempotencyGuard)
  @ApiHeader({ name: 'Idempotency-Key', required: true })
  @ApiOperation({ summary: 'Reject with reason; ticket remains for follow up' })
  @HttpCode(HttpStatus.OK)
  @Roles('admin')
  async rejectPartner(
    @Param('partner_id') partnerId: string,
    @Headers('idempotency-key') idempotencyKey: string,
    @Body() body: { reason: string },
  ): Promise<unknown> {
    return this.partnersService.rejectPartner(partnerId, body.reason, idempotencyKey);
  }

  @Post(':partner_id/stores')
  @UseGuards(IdempotencyGuard)
  @ApiHeader({ name: 'Idempotency-Key', required: true })
  @ApiOperation({ summary: 'Create a store under the partner' })
  @HttpCode(HttpStatus.CREATED)
  @Roles('admin', 'partner')
  async createStore(
    @Param('partner_id') partnerId: string,
    @Headers('idempotency-key') idempotencyKey: string,
    @Body() body: unknown,
  ): Promise<unknown> {
    return this.storeService.createStore(partnerId, body, idempotencyKey);
  }

  @Post(':partner_id/submit-review')
  @UseGuards(IdempotencyGuard)
  @ApiHeader({ name: 'Idempotency-Key', required: true })
  @ApiOperation({ summary: 'Submit partner onboarding package for Ops review' })
  @HttpCode(HttpStatus.OK)
  @Roles('partner')
  async submitForReview(
    @CurrentUser() user: JwtPayload,
    @Param('partner_id') partnerId: string,
    @Headers('idempotency-key') idempotencyKey: string,
    @Body() body?: unknown,
  ): Promise<unknown> {
    return this.partnersService.submitForReview(partnerId, body, idempotencyKey);
  }

  @Post(':partner_id/users/invite')
  @UseGuards(IdempotencyGuard)
  @ApiHeader({ name: 'Idempotency-Key', required: true })
  @ApiOperation({ summary: 'Invite partner manager to Partner App' })
  @HttpCode(HttpStatus.OK)
  @Roles('admin', 'partner')
  async inviteManager(
    @Param('partner_id') partnerId: string,
    @Headers('idempotency-key') idempotencyKey: string,
    @Body() body: unknown,
  ): Promise<unknown> {
    return this.partnersService.inviteManager(partnerId, body, idempotencyKey);
  }

  @Get(':partner_id/zones')
  @ApiOperation({ summary: 'Get partner coverage zones' })
  @Roles('admin', 'partner')
  async getZones(@Param('partner_id') partnerId: string): Promise<unknown> {
    return this.partnersService.getZones(partnerId);
  }
}
