import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  Request,
  BadRequestException
} from '@nestjs/common';
import { RuntimeVarsService } from '../../../services/srv-controlplane/src/application/services/runtime-vars.service';
import { CreateRuntimeVariableDto } from '../dto/runtime-variable/create-runtime-variable.dto';
import { UpdateRuntimeVariableDto } from '../dto/runtime-variable/update-runtime-variable.dto';
import { ScopeLevel, VariableStatus, ChangeType } from '../../../services/srv-controlplane/src/domain';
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

@Controller('api/control-plane/runtime-vars')
@UseGuards(RbacGuard, StepupAuthGuard, DualApprovalGuard)
export class RuntimeVariablesController {
  constructor(private readonly runtimeVarsService: RuntimeVarsService) {}

  @Post()
  @RequirePermissions(Permission.RUNTIME_VAR_CREATE)
  @RequireStepup(SensitivityLevel.MEDIUM)
  @RequireApproval(ChangeType.CREATE)
  async create(
    @Body() createDto: CreateRuntimeVariableDto,
    @Request() req: any
  ) {
    const userId = req.user?.id || 'system';
    return this.runtimeVarsService.create(createDto, userId);
  }

  @Get()
  async findAll(
    @Query('serviceRef') serviceRef?: string,
    @Query('scope') scope?: ScopeLevel,
    @Query('status') status?: VariableStatus,
    @Query('ownerRole') ownerRole?: string
  ) {
    return this.runtimeVarsService.findAll({ serviceRef, scope, status, ownerRole });
  }

  @Get(':id')
  async findById(@Param('id') id: string) {
    return this.runtimeVarsService.findById(id);
  }

  @Get('key/:key')
  async findByKey(@Param('key') key: string) {
    const result = await this.runtimeVarsService.findByKey(key);
    if (!result) {
      throw new BadRequestException(`Runtime variable ${key} not found`);
    }
    return result;
  }

  @Put(':id')
  @RequirePermissions(Permission.RUNTIME_VAR_UPDATE)
  @RequireStepup(SensitivityLevel.HIGH)
  @RequireApproval(ChangeType.UPDATE)
  async update(
    @Param('id') id: string,
    @Body() updateDto: UpdateRuntimeVariableDto,
    @Request() req: any
  ) {
    const userId = req.user?.id || 'system';
    return this.runtimeVarsService.update(id, updateDto, userId);
  }

  @Delete(':id/deprecate')
  @RequirePermissions(Permission.RUNTIME_VAR_DELETE)
  @RequireStepup(SensitivityLevel.CRITICAL)
  @RequireApproval(ChangeType.DELETE)
  async deprecate(
    @Param('id') id: string,
    @Body('reason') reason: string,
    @Request() req: any
  ) {
    if (!reason) {
      throw new BadRequestException('Deprecation reason is required');
    }
    const userId = req.user?.id || 'system';
    return this.runtimeVarsService.deprecate(id, reason, userId);
  }

  @Get(':key/resolve')
  async resolveVariable(
    @Param('key') key: string,
    @Query('zone') zone?: string,
    @Query('city') city?: string,
    @Query('region') region?: string
  ) {
    const context = { zone, city, region, global: true };
    return this.runtimeVarsService.resolveVariable(key, context);
  }

  @Get(':key/history')
  async getHistory(@Param('key') key: string) {
    return this.runtimeVarsService.getVariableHistory(key);
  }
}
