import { Controller, Get, Post, Patch, Body, Param, Query, HttpCode, HttpStatus, UseGuards, NotFoundException } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiResponse } from '@nestjs/swagger';
import { EmploymentContractEntity } from '../../infrastructure/entities/employment-contract.entity';
import { InjectRepository, InjectEntityManager } from '@mikro-orm/nestjs';
import { EntityRepository, EntityManager } from '@mikro-orm/core';
import { CreateContractDto } from '../dto/create-contract.dto';
import { UpdateContractDto } from '../dto/update-contract.dto';
import { CursorPaginationDto } from '../dto/common/pagination.dto';
import { JwtAuthGuard } from '@core/guards/jwt-auth.guard';
import { IdempotencyGuard } from '@core/guards/idempotency.guard';
import { RbacGuard, Roles } from '@core/guards/rbac.guard';
import { EmployeeEntity } from '../../infrastructure/entities/employee.entity';

@ApiTags('DASH-HR')
@Controller('api/hr/contracts')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RbacGuard)
export class HrContractsController {
  constructor(
    @InjectRepository(EmploymentContractEntity)
    private readonly contractRepo: EntityRepository<EmploymentContractEntity>,
    @InjectRepository(EmployeeEntity)
    private readonly employeeRepo: EntityRepository<EmployeeEntity>,
    @InjectEntityManager('default')
    private readonly em: EntityManager,
  ) {}

  @Get()
  @Roles('admin')
  @ApiOperation({ summary: 'List contracts', operationId: 'hr_contracts_list' })
  @ApiResponse({ status: 200, description: 'Contracts list' })
  @ApiResponse({ status: 400, description: 'Error response' })
  async listContracts(@Query() query: CursorPaginationDto): Promise<{
    items: EmploymentContractEntity[];
    nextCursor?: string;
  }> {
    const limit = query.limit || 20;
    const cursor = query.cursor;

    const where: Record<string, unknown> = {};
    if (cursor) {
      where.id = { $gt: cursor };
    }

    const contracts = await this.contractRepo.find(where, {
      limit: limit + 1,
      orderBy: { id: 'ASC' },
    });

    const hasMore = contracts.length > limit;
    const items = hasMore ? contracts.slice(0, limit) : contracts;
    const nextCursor = hasMore ? items[items.length - 1].id : undefined;

    return {
      items,
      nextCursor,
    };
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @UseGuards(IdempotencyGuard)
  @Roles('admin')
  @ApiOperation({ summary: 'Create contract', operationId: 'hr_contract_create' })
  @ApiResponse({ status: 201, description: 'Contract created successfully', type: EmploymentContractEntity })
  @ApiResponse({ status: 400, description: 'Error response' })
  async createContract(@Body() dto: CreateContractDto): Promise<EmploymentContractEntity> {
    const employee = await this.employeeRepo.findOne({ id: dto.employee_id });
    if (!employee) {
      throw new NotFoundException('Employee not found');
    }

    const contract = new EmploymentContractEntity();
    contract.employee_id = dto.employee_id;
    contract.start_date = new Date(dto.start_date);
    if (dto.end_date) {
      contract.end_date = new Date(dto.end_date);
    }
    contract.employment_type = dto.employment_type;
    contract.base_salary = dto.base_salary;
    contract.currency = dto.currency || 'YER';
    contract.payroll_cycle = dto.payroll_cycle || 'monthly';

    this.em.persist(contract);
    await this.em.flush();

    return contract;
  }

  @Patch(':contract_id')
  @HttpCode(HttpStatus.OK)
  @UseGuards(IdempotencyGuard)
  @Roles('admin')
  @ApiOperation({ summary: 'Update contract', operationId: 'hr_contract_update' })
  @ApiResponse({ status: 200, description: 'Contract updated successfully', type: EmploymentContractEntity })
  @ApiResponse({ status: 404, description: 'Contract not found' })
  @ApiResponse({ status: 400, description: 'Error response' })
  async updateContract(
    @Param('contract_id') contractId: string,
    @Body() dto: UpdateContractDto,
  ): Promise<EmploymentContractEntity> {
    const contract = await this.contractRepo.findOne({ id: contractId });
    if (!contract) {
      throw new NotFoundException('Contract not found');
    }

    if (dto.end_date !== undefined) {
      contract.end_date = new Date(dto.end_date);
    }
    if (dto.base_salary !== undefined) {
      contract.base_salary = dto.base_salary;
    }
    if (dto.is_active !== undefined) {
      contract.is_active = dto.is_active;
    }

    await this.em.flush();

    return contract;
  }
}

