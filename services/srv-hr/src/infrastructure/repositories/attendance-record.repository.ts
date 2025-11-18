import { EntityRepository, EntityManager } from '@mikro-orm/core';
import { AttendanceRecordEntity } from '../entities/attendance-record.entity';

export class AttendanceRecordRepository extends EntityRepository<AttendanceRecordEntity> {
  constructor(em: EntityManager) {
    super(em, AttendanceRecordEntity);
  }

  async findByEmployeeAndDate(
    employeeId: string,
    date: Date,
  ): Promise<AttendanceRecordEntity | null> {
    return this.findOne({ employee_id: employeeId, date });
  }

  async findByEmployeeAndDateRange(
    employeeId: string,
    startDate: Date,
    endDate: Date,
  ): Promise<AttendanceRecordEntity[]> {
    return this.find({
      employee_id: employeeId,
      date: { $gte: startDate, $lte: endDate },
    });
  }

  async findByDateRange(
    startDate: Date,
    endDate: Date,
  ): Promise<AttendanceRecordEntity[]> {
    return this.find({
      date: { $gte: startDate, $lte: endDate },
    });
  }
}

