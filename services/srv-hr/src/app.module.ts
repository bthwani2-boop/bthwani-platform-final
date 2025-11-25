import { Module } from '@nestjs/common';
import { MikroOrmModule } from '@mikro-orm/nestjs';
import { ConfigModule } from '@nestjs/config';
import { ScheduleModule } from '@nestjs/schedule';
import { ThrottlerModule } from '@nestjs/throttler';

// Infrastructure entities
import { AttendanceRecordEntity, BenefitEntity, EmployeeEntity, EmploymentContractEntity, HolidayEntity, LeaveRequestEntity, PayrollItemEntity, PayrollRunEntity, PerformanceReviewEntity, ShiftAssignmentEntity, ShiftEntity, TimesheetEntity } from './infrastructure/entities';

// Infrastructure repositories
import { AttendanceRecordRepository, BenefitRepository, ContractRepository, EmployeeRepository, EmploymentContractRepository, HolidayRepository, PayrollItemRepository, PayrollRunRepository, ShiftAssignmentRepository, ShiftRepository, TimesheetRepository } from './infrastructure/repositories';

// Application services
import { AttendanceServiceService, LeaveServiceService, PayrollEngineService, PayrollFinIntegrationService } from './application/services';

// Controllers
import { HrAttendanceController, HrBenefitsController, HrContractsController, HrEmployeeController, HrHolidaysController, HrIncentivesController, HrLeaveController, HrMetricsController, HrPayrollController, HrShiftsController, HrTimesheetsController, HrWebhookController } from './interfaces/controllers';

// Config
import { hrConfig } from './config/hr.config';

@Module({
  imports: [
    // Configuration
    ConfigModule.forRoot({
      isGlobal: true,
      load: [hrConfig],
    }),

    // Rate limiting
    ThrottlerModule.forRoot([
      {
        name: 'short',
        ttl: 1000,
        limit: 3,
      },
      {
        name: 'medium',
        ttl: 10000,
        limit: 20,
      },
      {
        name: 'long',
        ttl: 60000,
        limit: 100,
      },
    ]),

    // Scheduling for payroll processing, attendance tracking
    ScheduleModule.forRoot(),

    // Database entities
    MikroOrmModule.forRoot({
      entities: [AttendanceRecordEntity, BenefitEntity, EmployeeEntity, EmploymentContractEntity, HolidayEntity, LeaveRequestEntity, PayrollItemEntity, PayrollRunEntity, PerformanceReviewEntity, ShiftAssignmentEntity, ShiftEntity, TimesheetEntity],
      dbName: process.env.DB_NAME || 'bthwani_hr',
      type: 'postgresql',
      host: process.env.DB_HOST || 'localhost',
      port: parseInt(process.env.DB_PORT || '5432'),
      user: process.env.DB_USER || 'postgres',
      password: process.env.DB_PASSWORD || 'password',
    }),
  ],

  controllers: [
    // Employee management
    HrEmployeeController,
    HrContractsController,
    HrBenefitsController,

    // Time tracking
    HrAttendanceController,
    HrTimesheetsController,
    HrShiftsController,

    // Leave management
    HrLeaveController,
    HrHolidaysController,

    // Payroll
    HrPayrollController,
    HrIncentivesController,

    // Metrics and webhooks
    HrMetricsController,
    HrWebhookController,
  ],

  providers: [
    // Application services
    AttendanceServiceService,
    LeaveServiceService,
    PayrollEngineService,
    PayrollFinIntegrationService,

    // Infrastructure repositories
    AttendanceRecordRepository,
    BenefitRepository,
    ContractRepository,
    EmployeeRepository,
    EmploymentContractRepository,
    HolidayRepository,
    PayrollItemRepository,
    PayrollRunRepository,
    ShiftAssignmentRepository,
    ShiftRepository,
    TimesheetRepository,
  ],

  exports: [
    // Export services for other modules
    AttendanceServiceService,
    LeaveServiceService,
    PayrollEngineService,
    PayrollFinIntegrationService,

    // Export repositories for other modules
    EmployeeRepository,
    AttendanceRecordRepository,
    TimesheetRepository,
    PayrollRunRepository,
    LeaveRequestRepository,
    EmploymentContractRepository,
    BenefitRepository,
    HolidayRepository,
    ShiftRepository,
    ShiftAssignmentRepository,
  ],
})
export class AppModule {}
