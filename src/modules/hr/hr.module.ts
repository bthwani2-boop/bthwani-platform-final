import { Module, forwardRef } from '@nestjs/common';
import { MikroOrmModule } from '@mikro-orm/nestjs';
import { FinModule } from '../fin/fin.module';
import {
  EmployeeEntity,
  EmploymentContractEntity,
  AttendanceRecordEntity,
  LeaveRequestEntity,
  PerformanceReviewEntity,
  PayrollRunEntity,
  PayrollItemEntity,
} from '../../../services/srv-hr/src/infrastructure/entities';
import {
  EmployeeRepository,
  EmploymentContractRepository,
  AttendanceRecordRepository,
  PayrollRunRepository,
  PayrollItemRepository,
} from '../../../services/srv-hr/src/infrastructure/repositories';
import {
  PayrollEngine,
  AttendanceService,
  LeaveService,
  PayrollFinIntegrationService,
} from '../../../services/srv-hr/src/application/services';
import {
  HrEmployeeController,
  HrPayrollController,
  HrAttendanceController,
  HrLeaveController,
} from '../../../services/srv-hr/src/interfaces/controllers';

@Module({
  imports: [
    forwardRef(() => FinModule),
    MikroOrmModule.forFeature([
      EmployeeEntity,
      EmploymentContractEntity,
      AttendanceRecordEntity,
      LeaveRequestEntity,
      PerformanceReviewEntity,
      PayrollRunEntity,
      PayrollItemEntity,
    ]),
  ],
  controllers: [
    HrEmployeeController,
    HrPayrollController,
    HrAttendanceController,
    HrLeaveController,
  ],
  providers: [
    EmployeeRepository,
    EmploymentContractRepository,
    AttendanceRecordRepository,
    PayrollRunRepository,
    PayrollItemRepository,
    PayrollEngine,
    AttendanceService,
    LeaveService,
    PayrollFinIntegrationService,
  ],
  exports: [
    PayrollEngine,
    AttendanceService,
    LeaveService,
  ],
})
export class HrModule {}

