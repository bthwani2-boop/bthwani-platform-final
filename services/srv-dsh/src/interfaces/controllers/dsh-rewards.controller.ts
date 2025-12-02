import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Query,
  UseGuards,
  Request,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../../infrastructure/guards/jwt-auth.guard';
import { RewardsService } from '../../../application/services/rewards.service';
import {
  UserRewardsBalanceDto,
  UserRewardDto,
  RedeemPointsDto,
  RedeemFamilyPointsDto,
  EarnPointsDto,
  UserRewardsStatsDto,
  GlobalRewardsStatsDto,
} from '../dto/rewards.dto';

@ApiTags('Rewards')
@Controller('api/dls/rewards')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class DshRewardsController {
  constructor(private readonly rewardsService: RewardsService) {}

  @Get('balance')
  @ApiOperation({ summary: 'Get user rewards balance' })
  @ApiResponse({ status: 200, type: UserRewardsBalanceDto })
  async getUserBalance(@Request() req): Promise<UserRewardsBalanceDto> {
    return this.rewardsService.getUserRewardsBalance(req.user.id);
  }

  @Get('history')
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'offset', required: false, type: Number })
  @ApiOperation({ summary: 'Get user rewards history' })
  @ApiResponse({ status: 200, type: [UserRewardDto] })
  async getUserHistory(
    @Request() req,
    @Query('limit') limit?: number,
    @Query('offset') offset?: number,
  ): Promise<UserRewardDto[]> {
    return this.rewardsService.getUserRewardsHistory(
      req.user.id,
      limit || 20,
      offset || 0,
    );
  }

  @Post('redeem')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Redeem user points' })
  @ApiResponse({ status: 200, type: UserRewardDto })
  async redeemPoints(
    @Request() req,
    @Body() redeemDto: RedeemPointsDto,
  ): Promise<UserRewardDto> {
    return this.rewardsService.redeemPoints(
      req.user.id,
      redeemDto.pointsToRedeem,
      redeemDto.orderId,
    );
  }

  @Post('families/:familyId/redeem')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Redeem family points' })
  @ApiResponse({ status: 200, type: UserRewardDto })
  async redeemFamilyPoints(
    @Request() req,
    @Param('familyId') familyId: string,
    @Body() redeemDto: RedeemFamilyPointsDto,
  ): Promise<UserRewardDto> {
    return this.rewardsService.redeemFamilyPoints(
      req.user.id,
      familyId,
      redeemDto.pointsToRedeem,
      redeemDto.orderId,
    );
  }

  @Post('earn')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Manually earn points (Admin/Internal)' })
  @ApiResponse({ status: 200, type: [UserRewardDto] })
  async earnPoints(
    @Request() req,
    @Body() earnDto: EarnPointsDto,
  ): Promise<UserRewardDto[]> {
    return this.rewardsService.earnPoints(
      req.user.id,
      earnDto.orderId,
      earnDto.orderTotal,
      earnDto.source,
    );
  }

  @Get('expiring')
  @ApiQuery({ name: 'days', required: false, type: Number })
  @ApiOperation({ summary: 'Get expiring points' })
  @ApiResponse({ status: 200, type: [UserRewardDto] })
  async getExpiringPoints(
    @Request() req,
    @Query('days') days?: number,
  ): Promise<UserRewardDto[]> {
    return this.rewardsService.getExpiringPoints(req.user.id, days || 30);
  }

  @Get('stats')
  @ApiOperation({ summary: 'Get user rewards statistics' })
  @ApiResponse({ status: 200, type: UserRewardsStatsDto })
  async getUserStats(@Request() req): Promise<UserRewardsStatsDto> {
    return this.rewardsService.getRewardsStats(req.user.id);
  }

  // Admin endpoints
  @Post('admin/expire-points')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Expire old points (Admin)' })
  @ApiResponse({ status: 200, description: 'Number of expired point transactions' })
  async expireOldPoints(): Promise<{ expired: number }> {
    const expired = await this.rewardsService.expireOldPoints();
    return { expired };
  }

  @Get('admin/global-stats')
  @ApiOperation({ summary: 'Get global rewards statistics (Admin)' })
  @ApiResponse({ status: 200, type: GlobalRewardsStatsDto })
  async getGlobalStats(): Promise<GlobalRewardsStatsDto> {
    return this.rewardsService.getGlobalRewardsStats();
  }
}
