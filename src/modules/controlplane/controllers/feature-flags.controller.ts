import {
  Controller,
  Get,
  Post,
  Put,
  Patch,
  Body,
  Param,
  Query,
  Request,
  BadRequestException,
  UseGuards
} from '@nestjs/common';
import { FeatureFlagsService } from '../../../services/srv-controlplane/src/application/services/feature-flags.service';
import { CreateFeatureFlagDto } from '../dto/feature-flag/create-feature-flag.dto';
import { UpdateFeatureFlagDto } from '../dto/feature-flag/update-feature-flag.dto';
import { ChangeType } from '../../../services/srv-controlplane/src/domain';
import {
  RbacGuard,
  StepupAuthGuard,
  DualApprovalGuard,
  RequirePermissions,
  RequireStepup,
  RequireApproval,
  Permission,
  SensitivityLevel
} from '../guards';

@Controller('api/control-plane/feature-flags')
@UseGuards(RbacGuard, StepupAuthGuard, DualApprovalGuard)
export class FeatureFlagsController {
  constructor(private readonly featureFlagsService: FeatureFlagsService) {}

  @Post()
  @RequirePermissions(Permission.FEATURE_FLAG_CREATE)
  @RequireStepup(SensitivityLevel.MEDIUM)
  @RequireApproval(ChangeType.CREATE)
  async create(
    @Body() createDto: CreateFeatureFlagDto,
    @Request() req: any
  ) {
    const userId = req.user?.id || 'system';
    return this.featureFlagsService.create(createDto, userId);
  }

  @Get()
  async findAll(
    @Query('serviceRef') serviceRef?: string,
    @Query('enabled') enabled?: boolean
  ) {
    const enabledFilter = enabled !== undefined ? enabled : undefined;
    return this.featureFlagsService.findAll({ serviceRef, enabled: enabledFilter });
  }

  @Get(':id')
  async findById(@Param('id') id: string) {
    return this.featureFlagsService.findById(id);
  }

  @Get('key/:key')
  async findByKey(@Param('key') key: string) {
    const result = await this.featureFlagsService.findByKey(key);
    if (!result) {
      throw new BadRequestException(`Feature flag ${key} not found`);
    }
    return result;
  }

  @Put(':id')
  async update(
    @Param('id') id: string,
    @Body() updateDto: UpdateFeatureFlagDto,
    @Request() req: any
  ) {
    const userId = req.user?.id || 'system';
    return this.featureFlagsService.update(id, updateDto, userId);
  }

  @Patch(':id/toggle')
  async toggle(
    @Param('id') id: string,
    @Body('enabled') enabled: boolean,
    @Body('reason') reason: string,
    @Request() req: any
  ) {
    if (reason === undefined) {
      throw new BadRequestException('Toggle reason is required');
    }
    const userId = req.user?.id || 'system';
    return this.featureFlagsService.toggle(id, enabled, reason, userId);
  }

  @Patch(':id/rollout')
  async rollout(
    @Param('id') id: string,
    @Body('percentage') percentage: number,
    @Body('reason') reason: string,
    @Request() req: any
  ) {
    if (percentage === undefined || reason === undefined) {
      throw new BadRequestException('Rollout percentage and reason are required');
    }
    const userId = req.user?.id || 'system';
    return this.featureFlagsService.rollout(id, percentage, reason, userId);
  }

  @Get('key/:key/check')
  async isEnabled(
    @Param('key') key: string,
    @Query('userId') userId?: string,
    @Query('environment') environment: string = 'production',
    @Query('serviceRef') serviceRef: string = 'global'
  ) {
    const context = {
      userId,
      environment,
      serviceRef,
      attributes: {}
    };
    const enabled = await this.featureFlagsService.isEnabled(key, context);
    return { enabled };
  }

  @Get(':key/history')
  async getHistory(@Param('key') key: string) {
    return this.featureFlagsService.getFlagHistory(key);
  }
}
