import {
  Controller,
  Get,
  Post,
  Delete,
  Body,
  Param,
  UseGuards,
  Request,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../../infrastructure/guards/jwt-auth.guard';
import { SubscriptionService } from '../../../application/services/subscription.service';
import {
  SubscriptionDto,
  SubscriptionPlanDto,
  UpgradeSubscriptionDto,
  SubscriptionUpgradePreviewDto,
} from '../dto/subscription.dto';

@ApiTags('Subscriptions')
@Controller('api/dls/subscriptions')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class DshSubscriptionController {
  constructor(private readonly subscriptionService: SubscriptionService) {}

  @Get('me')
  @ApiOperation({ summary: 'Get current user subscription' })
  @ApiResponse({ status: 200, type: SubscriptionDto })
  async getMySubscription(@Request() req): Promise<SubscriptionDto | null> {
    return this.subscriptionService.getUserSubscription(req.user.id);
  }

  @Get('plans')
  @ApiOperation({ summary: 'Get available subscription plans' })
  @ApiResponse({ status: 200, type: [SubscriptionPlanDto] })
  async getSubscriptionPlans(): Promise<SubscriptionPlanDto[]> {
    return this.subscriptionService.getSubscriptionPlans();
  }

  @Post('upgrade')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Upgrade user subscription' })
  @ApiResponse({ status: 200, type: SubscriptionDto })
  async upgradeSubscription(
    @Request() req,
    @Body() upgradeDto: UpgradeSubscriptionDto,
  ): Promise<SubscriptionDto> {
    return this.subscriptionService.upgradeSubscription(
      req.user.id,
      upgradeDto.newTier,
      upgradeDto.paymentMethod,
    );
  }

  @Post('downgrade')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Downgrade user subscription to basic' })
  @ApiResponse({ status: 200, type: SubscriptionDto })
  async downgradeSubscription(@Request() req): Promise<SubscriptionDto> {
    return this.subscriptionService.downgradeSubscription(req.user.id);
  }

  @Post('cancel')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Cancel user subscription' })
  @ApiResponse({ status: 200 })
  async cancelSubscription(@Request() req): Promise<void> {
    return this.subscriptionService.cancelSubscription(req.user.id);
  }

  @Post('preview')
  @ApiOperation({ summary: 'Preview subscription upgrade' })
  @ApiResponse({ status: 200, type: SubscriptionUpgradePreviewDto })
  async previewUpgrade(
    @Request() req,
    @Body() upgradeDto: UpgradeSubscriptionDto,
  ): Promise<SubscriptionUpgradePreviewDto> {
    return this.subscriptionService.previewUpgrade(req.user.id, upgradeDto.newTier);
  }

  @Get('history')
  @ApiOperation({ summary: 'Get user subscription history' })
  @ApiResponse({ status: 200, type: [SubscriptionDto] })
  async getSubscriptionHistory(@Request() req): Promise<SubscriptionDto[]> {
    return this.subscriptionService.getSubscriptionHistory(req.user.id);
  }

  // Admin endpoints (would require additional admin guard)
  @Get('admin/stats')
  @ApiOperation({ summary: 'Get subscription statistics (Admin)' })
  @ApiResponse({ status: 200 })
  async getSubscriptionStats(): Promise<any> {
    return this.subscriptionService.getSubscriptionStats();
  }
}
