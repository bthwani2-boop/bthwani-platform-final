import { Controller, Get, Patch, Body, Param, Query, HttpCode, HttpStatus, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiResponse } from '@nestjs/swagger';
import { BenefitEntity } from '../../infrastructure/entities/benefit.entity';
import { InjectRepository, InjectEntityManager } from '@mikro-orm/nestjs';
import { EntityRepository, EntityManager } from '@mikro-orm/core';
import { UpdateBenefitDto } from '../dto/update-benefit.dto';
import { CursorPaginationDto } from '../dto/common/pagination.dto';
import { JwtAuthGuard } from '@core/guards/jwt-auth.guard';
import { IdempotencyGuard } from '@core/guards/idempotency.guard';
import { RbacGuard, Roles } from '@core/guards/rbac.guard';
import { NotFoundException } from '@nestjs/common';

@ApiTags('DASH-HR')
@Controller('api/hr/benefits')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RbacGuard)
export class HrBenefitsController {
  constructor(
    @InjectRepository(BenefitEntity)
    private readonly benefitRepo: EntityRepository<BenefitEntity>,
    @InjectEntityManager('default')
    private readonly em: EntityManager,
  ) {}

  @Get()
  @Roles('admin')
  @ApiOperation({ summary: 'List benefits', operationId: 'hr_benefits_list' })
  @ApiResponse({ status: 200, description: 'Benefits list' })
  @ApiResponse({ status: 400, description: 'Error response' })
  async listBenefits(@Query() query: CursorPaginationDto): Promise<{
    items: BenefitEntity[];
    nextCursor?: string;
  }> {
    const limit = query.limit || 20;
    const cursor = query.cursor;

    const where: Record<string, unknown> = {};
    if (cursor) {
      where.id = { $gt: cursor };
    }

    const benefits = await this.benefitRepo.find(where, {
      limit: limit + 1,
      orderBy: { id: 'ASC' },
    });

    const hasMore = benefits.length > limit;
    const items = hasMore ? benefits.slice(0, limit) : benefits;
    const nextCursor = hasMore ? items[items.length - 1].id : undefined;

    return {
      items,
      nextCursor,
    };
  }

  @Patch(':benefit_id')
  @HttpCode(HttpStatus.OK)
  @UseGuards(IdempotencyGuard)
  @Roles('admin')
  @ApiOperation({ summary: 'Update benefit', operationId: 'hr_benefit_update' })
  @ApiResponse({ status: 200, description: 'Benefit updated successfully', type: BenefitEntity })
  @ApiResponse({ status: 404, description: 'Benefit not found' })
  @ApiResponse({ status: 400, description: 'Error response' })
  async updateBenefit(
    @Param('benefit_id') benefitId: string,
    @Body() dto: UpdateBenefitDto,
  ): Promise<BenefitEntity> {
    const benefit = await this.benefitRepo.findOne({ id: benefitId });
    if (!benefit) {
      throw new NotFoundException('Benefit not found');
    }

    if (dto.name !== undefined) {
      benefit.name = dto.name;
    }
    if (dto.amount !== undefined) {
      benefit.amount = dto.amount;
    }
    if (dto.is_active !== undefined) {
      benefit.is_active = dto.is_active;
    }

    await this.em.flush();

    return benefit;
  }
}

