import { Injectable, NotFoundException, BadRequestException, ConflictException } from '@nestjs/common';
import { AssetAssignmentRepository } from '../../infrastructure/repositories/asset-assignment.repository';
import { AssetRepository } from '../../infrastructure/repositories/asset.repository';
import { AssetAssignmentEntity } from '../../infrastructure/entities/asset-assignment.entity';
import { AssignmentStatus } from '../../domain';
import { LoggerService } from '@core/services/logger.service';

export interface CreateAssignmentInput {
  asset_id: string;
  employee_id?: string;
  department?: string;
  assigned_from: Date;
  assigned_to?: Date;
  notes?: string;
}

export interface UpdateAssignmentInput {
  assigned_to?: Date;
  status?: AssignmentStatus;
  notes?: string;
}

@Injectable()
export class AssignmentService {
  constructor(
    private readonly assignmentRepository: AssetAssignmentRepository,
    private readonly assetRepository: AssetRepository,
    private readonly logger: LoggerService,
  ) {}

  /**
   * Assign Asset
   */
  async assignAsset(input: CreateAssignmentInput): Promise<AssetAssignmentEntity> {
    // Validate asset exists
    const asset = await this.assetRepository.findOne(input.asset_id);
    if (!asset) {
      throw new NotFoundException({
        type: 'https://errors.bthwani.com/assets/asset_not_found',
        title: 'Asset Not Found',
        status: 404,
        code: 'ASSETS-404-ASSET-NOT-FOUND',
        detail: `Asset with id ${input.asset_id} not found`,
      });
    }

    // Check if asset is available (not disposed or retired)
    if (asset.status === 'disposed' || asset.status === 'retired') {
      throw new BadRequestException({
        type: 'https://errors.bthwani.com/assets/asset_not_available',
        title: 'Asset Not Available',
        status: 400,
        code: 'ASSETS-400-ASSET-NOT-AVAILABLE',
        detail: 'Asset cannot be assigned (disposed or retired)',
      });
    }

    // Check for active assignments
    const activeAssignments = await this.assignmentRepository.findActiveAssignments(input.asset_id);
    if (activeAssignments.length > 0) {
      throw new ConflictException({
        type: 'https://errors.bthwani.com/assets/asset_already_assigned',
        title: 'Asset Already Assigned',
        status: 409,
        code: 'ASSETS-409-ASSET-ALREADY-ASSIGNED',
        detail: 'Asset is already assigned to another employee/department',
      });
    }

    // Validate dates
    if (input.assigned_to && input.assigned_to < input.assigned_from) {
      throw new BadRequestException({
        type: 'https://errors.bthwani.com/assets/invalid_assignment_dates',
        title: 'Invalid Assignment Dates',
        status: 400,
        code: 'ASSETS-400-INVALID-ASSIGNMENT-DATES',
        detail: 'assigned_to cannot be before assigned_from',
      });
    }

    const assignment = new AssetAssignmentEntity();
    assignment.asset_id = input.asset_id;
    assignment.employee_id = input.employee_id;
    assignment.department = input.department;
    assignment.assigned_from = input.assigned_from;
    assignment.assigned_to = input.assigned_to;
    assignment.notes = input.notes;
    assignment.status = AssignmentStatus.ACTIVE;

    const saved = await this.assignmentRepository.create(assignment);

    this.logger.log('Asset assigned', {
      assignmentId: saved.id,
      assetId: input.asset_id,
      employeeId: input.employee_id,
      department: input.department,
    });

    return saved;
  }

  /**
   * Unassign Asset (Return Asset)
   */
  async unassignAsset(assignmentId: string, returnDate: Date, notes?: string): Promise<AssetAssignmentEntity> {
    const assignment = await this.assignmentRepository.findOne(assignmentId);
    if (!assignment) {
      throw new NotFoundException({
        type: 'https://errors.bthwani.com/assets/assignment_not_found',
        title: 'Assignment Not Found',
        status: 404,
        code: 'ASSETS-404-ASSIGNMENT-NOT-FOUND',
        detail: `Assignment with id ${assignmentId} not found`,
      });
    }

    if (assignment.status === AssignmentStatus.RETURNED) {
      throw new BadRequestException({
        type: 'https://errors.bthwani.com/assets/assignment_already_returned',
        title: 'Assignment Already Returned',
        status: 400,
        code: 'ASSETS-400-ASSIGNMENT-ALREADY-RETURNED',
        detail: 'Asset has already been returned',
      });
    }

    assignment.assigned_to = returnDate;
    assignment.status = AssignmentStatus.RETURNED;
    if (notes) {
      assignment.notes = assignment.notes ? `${assignment.notes}\n${notes}` : notes;
    }

    const updated = await this.assignmentRepository.update(assignment);

    this.logger.log('Asset unassigned', {
      assignmentId: updated.id,
      assetId: assignment.asset_id,
      returnDate,
    });

    return updated;
  }

  /**
   * Get Assignment
   */
  async getAssignment(assignmentId: string): Promise<AssetAssignmentEntity> {
    const assignment = await this.assignmentRepository.findOne(assignmentId);
    if (!assignment) {
      throw new NotFoundException({
        type: 'https://errors.bthwani.com/assets/assignment_not_found',
        title: 'Assignment Not Found',
        status: 404,
        code: 'ASSETS-404-ASSIGNMENT-NOT-FOUND',
        detail: `Assignment with id ${assignmentId} not found`,
      });
    }
    return assignment;
  }

  /**
   * List Assignments
   */
  async listAssignments(filters: {
    asset_id?: string;
    employee_id?: string;
    status?: AssignmentStatus;
    limit?: number;
    cursor?: string;
  }): Promise<AssetAssignmentEntity[]> {
    if (filters.asset_id) {
      return this.assignmentRepository.findByAssetId(filters.asset_id);
    }
    if (filters.employee_id) {
      return this.assignmentRepository.findByEmployeeId(filters.employee_id);
    }
    if (filters.status === AssignmentStatus.ACTIVE) {
      return this.assignmentRepository.findActiveAssignments();
    }
    // Default: return all (with limit)
    const limit = filters.limit || 20;
    // TODO: Implement cursor-based pagination
    return this.assignmentRepository.findActiveAssignments();
  }

  /**
   * Get Assignment History for Asset
   */
  async getAssignmentHistory(assetId: string): Promise<AssetAssignmentEntity[]> {
    return this.assignmentRepository.findByAssetId(assetId);
  }

  /**
   * Update Assignment
   */
  async updateAssignment(assignmentId: string, input: UpdateAssignmentInput): Promise<AssetAssignmentEntity> {
    const assignment = await this.getAssignment(assignmentId);

    if (input.assigned_to !== undefined) {
      if (input.assigned_to < assignment.assigned_from) {
        throw new BadRequestException({
          type: 'https://errors.bthwani.com/assets/invalid_assignment_dates',
          title: 'Invalid Assignment Dates',
          status: 400,
          code: 'ASSETS-400-INVALID-ASSIGNMENT-DATES',
          detail: 'assigned_to cannot be before assigned_from',
        });
      }
      assignment.assigned_to = input.assigned_to;
    }

    if (input.status !== undefined) {
      assignment.status = input.status;
    }

    if (input.notes !== undefined) {
      assignment.notes = input.notes;
    }

    const updated = await this.assignmentRepository.update(assignment);

    this.logger.log('Assignment updated', {
      assignmentId: updated.id,
      updatedFields: Object.keys(input),
    });

    return updated;
  }
}
