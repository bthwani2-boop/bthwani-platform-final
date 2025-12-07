import { Injectable } from '@nestjs/common';
import { InjectRepository, InjectEntityManager } from '@mikro-orm/nestjs';
import { EntityRepository, EntityManager } from '@mikro-orm/core';
import { AssetAssignmentEntity } from '../entities/asset-assignment.entity';
import { AssignmentStatus } from '../../domain';

@Injectable()
export class AssetAssignmentRepository {
  constructor(
    @InjectRepository(AssetAssignmentEntity)
    private readonly repository: EntityRepository<AssetAssignmentEntity>,
    @InjectEntityManager('default')
    private readonly em: EntityManager,
  ) {}

  async create(assignment: AssetAssignmentEntity): Promise<AssetAssignmentEntity> {
    this.em.persist(assignment);
    await this.em.flush();
    return assignment;
  }

  async findOne(id: string): Promise<AssetAssignmentEntity | null> {
    return this.repository.findOne({ id });
  }

  async findByAssetId(assetId: string): Promise<AssetAssignmentEntity[]> {
    return this.repository.find({ asset_id: assetId }, { orderBy: { assigned_from: 'DESC' } });
  }

  async findByEmployeeId(employeeId: string): Promise<AssetAssignmentEntity[]> {
    return this.repository.find({ employee_id: employeeId }, { orderBy: { assigned_from: 'DESC' } });
  }

  async findActiveAssignments(assetId?: string): Promise<AssetAssignmentEntity[]> {
    const where: Record<string, unknown> = { status: AssignmentStatus.ACTIVE };
    if (assetId) {
      where.asset_id = assetId;
    }
    return this.repository.find(where);
  }

  async update(assignment: AssetAssignmentEntity): Promise<AssetAssignmentEntity> {
    this.em.persist(assignment);
    await this.em.flush();
    return assignment;
  }

  async delete(id: string): Promise<void> {
    const assignment = await this.findOne(id);
    if (assignment) {
      this.em.remove(assignment);
      await this.em.flush();
    }
  }
}
