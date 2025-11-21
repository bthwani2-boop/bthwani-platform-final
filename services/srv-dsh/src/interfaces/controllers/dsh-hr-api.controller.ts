import {
  Controller,
  Get,
  Post,
  Patch,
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

@ApiTags('DASH-ADMIN')
@Controller('api/dsh/hr/employees')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
@Roles('admin')
export class DshHrApiController {
  constructor(private readonly partnersService: DshPartnersService) {}

  @Get()
  @ApiOperation({ summary: 'List employees with pagination' })
  async listEmployees(
    @Query('cursor') cursor?: string,
    @Query('limit') limit?: number,
  ): Promise<unknown> {
    return this.partnersService.listEmployees({ cursor, limit });
  }

  @Post()
  @UseGuards(IdempotencyGuard)
  @ApiHeader({ name: 'Idempotency-Key', required: true })
  @ApiOperation({ summary: 'Create new employee' })
  @HttpCode(HttpStatus.CREATED)
  async createEmployee(
    @Headers('idempotency-key') idempotencyKey: string,
    @Body() body: unknown,
  ): Promise<unknown> {
    return this.partnersService.createEmployee(body, idempotencyKey);
  }

  @Get(':employee_id')
  @ApiOperation({ summary: 'Get employee details' })
  async getEmployee(@Param('employee_id') employeeId: string): Promise<unknown> {
    return this.partnersService.getEmployee(employeeId);
  }

  @Patch(':employee_id')
  @UseGuards(IdempotencyGuard)
  @ApiHeader({ name: 'Idempotency-Key', required: true })
  @ApiOperation({ summary: 'Update employee profile' })
  @HttpCode(HttpStatus.OK)
  async updateEmployee(
    @Param('employee_id') employeeId: string,
    @Headers('idempotency-key') idempotencyKey: string,
    @Body() body: unknown,
  ): Promise<unknown> {
    return this.partnersService.updateEmployee(employeeId, body, idempotencyKey);
  }

  @Post(':employee_id/deactivate')
  @UseGuards(IdempotencyGuard)
  @ApiHeader({ name: 'Idempotency-Key', required: true })
  @ApiOperation({ summary: 'Deactivate employee' })
  @HttpCode(HttpStatus.OK)
  async deactivateEmployee(
    @Param('employee_id') employeeId: string,
    @Headers('idempotency-key') idempotencyKey: string,
    @Body() body?: { reason?: string },
  ): Promise<unknown> {
    return this.partnersService.deactivateEmployee(employeeId, body?.reason, idempotencyKey);
  }
}
