# SRV-HR - Human Resources Service

**Service Code:** `SRV-HR-01`  
**Version:** `1.0.0`  
**Status:** DRAFT

---

## Overview

**HR** is the Human Resources Management System (HRMS) providing:
- Employee management and directory
- Employment contracts
- Attendance tracking (biometric, manual, import)
- Leave management
- Performance reviews
- Payroll processing with integration to FIN
- Integration with Assets for asset assignments

## Architecture

### Directory Structure

```
services/srv-hr/src/
├── domain/              # Domain models and business rules
├── application/         # Application services (use cases)
│   └── services/
├── infrastructure/      # Data access and external integrations
│   ├── entities/        # MikroORM entities
│   └── repositories/    # Data repositories
├── interfaces/          # API layer
│   ├── controllers/    # HTTP controllers
│   └── dto/            # Data Transfer Objects
├── config/              # Service-specific configuration
└── tests/               # Service-specific tests
```

### Entities

- **EmployeeEntity**: Employee records
- **EmploymentContractEntity**: Employment contracts
- **AttendanceRecordEntity**: Daily attendance records
- **LeaveRequestEntity**: Leave requests
- **PerformanceReviewEntity**: Performance reviews
- **PayrollRunEntity**: Payroll run headers
- **PayrollItemEntity**: Payroll items per employee

### Services

- **EmployeeService**: Employee management
- **ContractService**: Contract management
- **AttendanceService**: Attendance tracking and calculation
- **LeaveService**: Leave management and policy enforcement
- **PerformanceService**: Performance review management
- **PayrollEngine**: Payroll calculation and processing
- **PayrollService**: Payroll run management

### Controllers

- **HrEmployeeController**: Employees API (`/api/hr/employees`)
- **HrAttendanceController**: Attendance API (`/api/hr/attendance`)
- **HrLeaveController**: Leaves API (`/api/hr/leaves`)
- **HrPayrollController**: Payroll API (`/api/hr/payroll`)
- **HrPerformanceController**: Performance API (`/api/hr/performance`)

## Features

- Employee directory with roles and departments
- Contract management with salary and allowances
- Attendance tracking with biometric integration
- Leave management with policy enforcement
- Performance reviews
- Payroll processing with FIN integration
- Privacy-preserving exports

## Bridge Module

The NestJS bridge module is located at `src/modules/hr/hr.module.ts` and imports all components from `services/srv-hr/src/**`.

## References

- **OpenAPI**: `oas/services/hr/openapi.yaml` (to be created)
- **Documentation**: `docs/explainar/services/srv-hr.md` (to be created)
- **Bridge Module**: `src/modules/hr/hr.module.ts` (to be created)

