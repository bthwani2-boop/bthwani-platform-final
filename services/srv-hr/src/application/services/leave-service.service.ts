import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { InjectRepository, InjectEntityManager } from '@mikro-orm/nestjs';
import { EntityRepository, EntityManager } from '@mikro-orm/core';
import { LeaveRequestEntity } from '../../infrastructure/entities/leave-request.entity';
import { EmployeeEntity } from '../../infrastructure/entities/employee.entity';
import { LeaveType, LeaveRequestStatus } from '../../domain';
import { HR_CONFIG } from '../../config';

export interface CreateLeaveRequestInput {
  employeeId: string;
  type: LeaveType;
  startDate: Date;
  endDate: Date;
  notes?: string;
}

@Injectable()
export class LeaveService {
  constructor(
    @InjectRepository(LeaveRequestEntity)
    private readonly leaveRepo: EntityRepository<LeaveRequestEntity>,
    @InjectRepository(EmployeeEntity)
    private readonly employeeRepo: EntityRepository<EmployeeEntity>,
    @InjectEntityManager('default')
    private readonly em: EntityManager,
  ) {}

  /**
   * Create leave request
   */
  async createLeaveRequest(input: CreateLeaveRequestInput): Promise<LeaveRequestEntity> {
    const employee = await this.employeeRepo.findOne({ id: input.employeeId });
    if (!employee) {
      throw new NotFoundException(`Employee not found: ${input.employeeId}`);
    }

    // Validate dates
    if (input.endDate < input.startDate) {
      throw new BadRequestException('End date must be after start date');
    }

    // Calculate leave days
    const leaveDays =
      Math.ceil((input.endDate.getTime() - input.startDate.getTime()) / (1000 * 60 * 60 * 24)) + 1;

    // Check leave balance (if annual leave)
    if (input.type === LeaveType.ANNUAL) {
      const usedAnnualLeave = await this.getUsedAnnualLeave(input.employeeId);
      const availableAnnualLeave = HR_CONFIG.ANNUAL_LEAVE_DAYS;
      if (usedAnnualLeave + leaveDays > availableAnnualLeave) {
        throw new BadRequestException(
          `Insufficient annual leave balance. Available: ${availableAnnualLeave - usedAnnualLeave}, Requested: ${leaveDays}`,
        );
      }
    }

    // Check for overlapping leave requests
    const overlapping = await this.leaveRepo.find({
      employee_id: input.employeeId,
      status: { $in: [LeaveRequestStatus.PENDING, LeaveRequestStatus.APPROVED] },
      $or: [
        {
          start_date: { $lte: input.endDate },
          end_date: { $gte: input.startDate },
        },
      ],
    });

    if (overlapping.length > 0) {
      throw new BadRequestException('Overlapping leave request already exists');
    }

    const leaveRequest = new LeaveRequestEntity();
    leaveRequest.employee_id = input.employeeId;
    leaveRequest.type = input.type;
    leaveRequest.start_date = input.startDate;
    leaveRequest.end_date = input.endDate;
    leaveRequest.notes = input.notes;
    leaveRequest.status = LeaveRequestStatus.PENDING;

    this.em.persist(leaveRequest);
    await this.em.flush();

    return leaveRequest;
  }

  /**
   * Approve leave request
   */
  async approveLeaveRequest(
    leaveRequestId: string,
    approvedBy: string,
  ): Promise<LeaveRequestEntity> {
    const leaveRequest = await this.leaveRepo.findOne({ id: leaveRequestId });
    if (!leaveRequest) {
      throw new NotFoundException(`Leave request not found: ${leaveRequestId}`);
    }

    if (leaveRequest.status !== LeaveRequestStatus.PENDING) {
      throw new BadRequestException(`Leave request is not pending: ${leaveRequest.status}`);
    }

    leaveRequest.status = LeaveRequestStatus.APPROVED;
    leaveRequest.approved_by = approvedBy;
    leaveRequest.approved_at = new Date();

    await this.em.flush();

    return leaveRequest;
  }

  /**
   * List leave requests
   */
  async listLeaves(
    where: Record<string, unknown>,
    limit: number,
  ): Promise<{
    items: LeaveRequestEntity[];
    nextCursor?: string;
  }> {
    const leaves = await this.leaveRepo.find(where, {
      limit: limit + 1,
      orderBy: { id: 'ASC' },
    });

    const hasMore = leaves.length > limit;
    const items = hasMore ? leaves.slice(0, limit) : leaves;
    const nextCursor = hasMore ? items[items.length - 1].id : undefined;

    return {
      items,
      nextCursor,
    };
  }

  /**
   * Reject leave request
   */
  async rejectLeaveRequest(
    leaveRequestId: string,
    rejectedBy: string,
    notes?: string,
  ): Promise<LeaveRequestEntity> {
    const leaveRequest = await this.leaveRepo.findOne({ id: leaveRequestId });
    if (!leaveRequest) {
      throw new NotFoundException(`Leave request not found: ${leaveRequestId}`);
    }

    if (leaveRequest.status !== LeaveRequestStatus.PENDING) {
      throw new BadRequestException(`Leave request is not pending: ${leaveRequest.status}`);
    }

    leaveRequest.status = LeaveRequestStatus.REJECTED;
    leaveRequest.approved_by = rejectedBy;
    leaveRequest.approved_at = new Date();
    if (notes) {
      leaveRequest.notes = notes;
    }

    await this.em.flush();

    return leaveRequest;
  }

  /**
   * Get used annual leave for an employee
   */
  private async getUsedAnnualLeave(employeeId: string): Promise<number> {
    const approvedLeaves = await this.leaveRepo.find({
      employee_id: employeeId,
      type: LeaveType.ANNUAL,
      status: LeaveRequestStatus.APPROVED,
    });

    return approvedLeaves.reduce((total, leave) => {
      const days =
        Math.ceil((leave.end_date.getTime() - leave.start_date.getTime()) / (1000 * 60 * 60 * 24)) +
        1;
      return total + days;
    }, 0);
  }
}
