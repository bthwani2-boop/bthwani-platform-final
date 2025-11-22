import { Controller, Get, Post, Body, HttpCode, HttpStatus, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiResponse } from '@nestjs/swagger';
import { HolidayEntity } from '../../infrastructure/entities/holiday.entity';
import { InjectRepository, InjectEntityManager } from '@mikro-orm/nestjs';
import { EntityRepository, EntityManager } from '@mikro-orm/core';
import { CreateHolidayDto } from '../dto/create-holiday.dto';
import { JwtAuthGuard } from '@core/guards/jwt-auth.guard';
import { IdempotencyGuard } from '@core/guards/idempotency.guard';
import { RbacGuard, Roles } from '@core/guards/rbac.guard';

@ApiTags('DASH-HR')
@Controller('api/hr/holidays')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RbacGuard)
export class HrHolidaysController {
  constructor(
    @InjectRepository(HolidayEntity)
    private readonly holidayRepo: EntityRepository<HolidayEntity>,
    @InjectEntityManager('default')
    private readonly em: EntityManager,
  ) {}

  @Get()
  @Roles('admin')
  @ApiOperation({ summary: 'List holidays', operationId: 'hr_holidays_list' })
  @ApiResponse({ status: 200, description: 'Holidays list' })
  @ApiResponse({ status: 400, description: 'Error response' })
  async listHolidays(): Promise<{
    items: HolidayEntity[];
  }> {
    const holidays = await this.holidayRepo.find({}, {
      orderBy: { date: 'ASC' },
    });

    return {
      items: holidays,
    };
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @UseGuards(IdempotencyGuard)
  @Roles('admin')
  @ApiOperation({ summary: 'Create holiday', operationId: 'hr_holiday_create' })
  @ApiResponse({ status: 201, description: 'Holiday created successfully', type: HolidayEntity })
  @ApiResponse({ status: 400, description: 'Error response' })
  async createHoliday(@Body() dto: CreateHolidayDto): Promise<HolidayEntity> {
    const holiday = new HolidayEntity();
    holiday.name = dto.name;
    holiday.date = new Date(dto.date);
    holiday.is_recurring = dto.is_recurring || false;

    this.em.persist(holiday);
    await this.em.flush();

    return holiday;
  }
}

