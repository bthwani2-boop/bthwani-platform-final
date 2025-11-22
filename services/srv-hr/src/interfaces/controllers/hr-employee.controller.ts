import { Controller, Post, Get, Body, Param, Query, HttpCode, HttpStatus, NotFoundException, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiResponse } from '@nestjs/swagger';
import { CreateEmployeeDto } from '../dto/create-employee.dto';
import { EmployeeEntity } from '../../infrastructure/entities/employee.entity';
import { InjectRepository, InjectEntityManager } from '@mikro-orm/nestjs';
import { EntityRepository, EntityManager } from '@mikro-orm/core';
import { CursorPaginationDto } from '../dto/common/pagination.dto';
import { JwtAuthGuard } from '@core/guards/jwt-auth.guard';
import { IdempotencyGuard } from '@core/guards/idempotency.guard';
import { RbacGuard, Roles } from '@core/guards/rbac.guard';

@ApiTags('DASH-HR')
@Controller('api/hr/employees')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RbacGuard)
export class HrEmployeeController {
  constructor(
    @InjectRepository(EmployeeEntity)
    private readonly employeeRepo: EntityRepository<EmployeeEntity>,
    @InjectEntityManager('default')
    private readonly em: EntityManager,
  ) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @UseGuards(IdempotencyGuard)
  @Roles('admin')
  @ApiOperation({ summary: 'Create employee', operationId: 'hr_create_employee' })
  @ApiResponse({ status: 201, description: 'Employee created successfully', type: EmployeeEntity })
  @ApiResponse({ status: 400, description: 'Error response' })
  async createEmployee(@Body() dto: CreateEmployeeDto): Promise<EmployeeEntity> {
    const employee = new EmployeeEntity();
    employee.emp_code = dto.emp_code;
    employee.full_name = dto.full_name;
    employee.full_name_ar = dto.full_name_ar;
    employee.role = dto.role;
    employee.department = dto.department;
    employee.status = dto.status || 'active';
    employee.party_id = dto.party_id;
    employee.contact_info = dto.contact_info;

    this.em.persist(employee);
    await this.em.flush();

    return employee;
  }

  @Get()
  @Roles('admin')
  @ApiOperation({ summary: 'List employees', operationId: 'hr_list_employees' })
  @ApiResponse({ status: 200, description: 'Employees list', type: [EmployeeEntity] })
  @ApiResponse({ status: 400, description: 'Error response' })
  async listEmployees(@Query() query: CursorPaginationDto): Promise<EmployeeEntity[]> {
    const limit = query.limit || 20;
    const cursor = query.cursor;

    const where: Record<string, unknown> = {};
    if (cursor) {
      where.id = { $gt: cursor };
    }

    const employees = await this.employeeRepo.find(where, {
      limit,
      orderBy: { id: 'ASC' },
    });

    return employees;
  }

  @Get(':id')
  @Roles('admin')
  @ApiOperation({ summary: 'Get employee by ID', operationId: 'hr_get_employee' })
  @ApiResponse({ status: 200, description: 'Employee found', type: EmployeeEntity })
  @ApiResponse({ status: 404, description: 'Employee not found' })
  @ApiResponse({ status: 400, description: 'Error response' })
  async getEmployee(@Param('id') id: string): Promise<EmployeeEntity> {
    const employee = await this.employeeRepo.findOne({ id });
    if (!employee) {
      throw new NotFoundException('Employee not found');
    }
    return employee;
  }
}
