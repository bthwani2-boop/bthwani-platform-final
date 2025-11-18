import {
  Controller,
  Post,
  Get,
  Body,
  Param,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiResponse } from '@nestjs/swagger';
import { EmployeeRepository } from '../../infrastructure/repositories/employee.repository';
import { CreateEmployeeDto } from '../dto/create-employee.dto';
import { EmployeeEntity } from '../../infrastructure/entities/employee.entity';
import { InjectRepository, InjectEntityManager } from '@mikro-orm/nestjs';
import { EntityRepository, EntityManager } from '@mikro-orm/core';

@ApiTags('HR Employee')
@Controller('hr/employees')
@ApiBearerAuth()
export class HrEmployeeController {
  constructor(
    @InjectRepository(EmployeeEntity)
    private readonly employeeRepo: EntityRepository<EmployeeEntity>,
    @InjectEntityManager('default')
    private readonly em: EntityManager,
  ) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Create employee' })
  @ApiResponse({ status: 201, description: 'Employee created' })
  async createEmployee(@Body() dto: CreateEmployeeDto) {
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
  @ApiOperation({ summary: 'List employees' })
  @ApiResponse({ status: 200, description: 'Employees list' })
  async listEmployees() {
    return this.employeeRepo.find({});
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get employee by ID' })
  @ApiResponse({ status: 200, description: 'Employee found' })
  async getEmployee(@Param('id') id: string) {
    const employee = await this.employeeRepo.findOne({ id });
    if (!employee) {
      throw new Error('Employee not found');
    }
    return employee;
  }
}

