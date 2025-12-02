import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { FamilyMember, FamilyMemberRole, FamilyMemberStatus } from '../entities/family-member.entity';

@Injectable()
export class FamilyMemberRepository {
  constructor(
    @InjectRepository(FamilyMember)
    private readonly repository: Repository<FamilyMember>,
  ) {}

  async findById(id: string): Promise<FamilyMember | null> {
    return this.repository.findOne({ where: { id } });
  }

  async findByFamilyId(familyId: string): Promise<FamilyMember[]> {
    return this.repository.find({
      where: { familyId },
      order: { joinedAt: 'ASC', createdAt: 'ASC' },
    });
  }

  async findActiveByFamilyId(familyId: string): Promise<FamilyMember[]> {
    return this.repository.find({
      where: {
        familyId,
        status: FamilyMemberStatus.ACTIVE,
      },
      order: { joinedAt: 'ASC' },
    });
  }

  async findByUserId(userId: string): Promise<FamilyMember[]> {
    return this.repository.find({
      where: { userId },
      order: { createdAt: 'DESC' },
    });
  }

  async findActiveByUserId(userId: string): Promise<FamilyMember | null> {
    return this.repository.findOne({
      where: {
        userId,
        status: FamilyMemberStatus.ACTIVE,
      },
      order: { createdAt: 'DESC' },
    });
  }

  async findPendingInvitations(userId: string): Promise<FamilyMember[]> {
    return this.repository.find({
      where: {
        userId,
        status: FamilyMemberStatus.PENDING,
      },
      order: { invitedAt: 'DESC' },
    });
  }

  async create(member: Partial<FamilyMember>): Promise<FamilyMember> {
    const entity = this.repository.create(member);
    return this.repository.save(entity);
  }

  async update(id: string, updates: Partial<FamilyMember>): Promise<FamilyMember> {
    await this.repository.update(id, updates);
    const updated = await this.repository.findOne({ where: { id } });
    if (!updated) {
      throw new Error(`FamilyMember with id ${id} not found`);
    }
    return updated;
  }

  async acceptInvitation(id: string): Promise<FamilyMember> {
    return this.update(id, {
      status: FamilyMemberStatus.ACTIVE,
      joinedAt: new Date(),
    });
  }

  async rejectInvitation(id: string): Promise<FamilyMember> {
    return this.update(id, {
      status: FamilyMemberStatus.REMOVED,
    });
  }

  async removeMember(id: string): Promise<FamilyMember> {
    return this.update(id, {
      status: FamilyMemberStatus.REMOVED,
    });
  }

  async changeRole(id: string, newRole: FamilyMemberRole): Promise<FamilyMember> {
    return this.update(id, { role: newRole });
  }

  async countActiveMembers(familyId: string): Promise<number> {
    return this.repository.count({
      where: {
        familyId,
        status: FamilyMemberStatus.ACTIVE,
      },
    });
  }

  async isUserInFamily(userId: string, familyId: string): Promise<boolean> {
    const count = await this.repository.count({
      where: {
        userId,
        familyId,
        status: FamilyMemberStatus.ACTIVE,
      },
    });
    return count > 0;
  }

  async findFamilyOwners(familyId: string): Promise<FamilyMember[]> {
    return this.repository.find({
      where: {
        familyId,
        role: FamilyMemberRole.OWNER,
        status: FamilyMemberStatus.ACTIVE,
      },
    });
  }

  async findFamilyAdmins(familyId: string): Promise<FamilyMember[]> {
    return this.repository.find({
      where: {
        familyId,
        role: FamilyMemberRole.ADMIN,
        status: FamilyMemberStatus.ACTIVE,
      },
    });
  }

  async updateLastActivity(userId: string, familyId: string): Promise<void> {
    await this.repository
      .createQueryBuilder()
      .update(FamilyMember)
      .set({ lastActivityAt: new Date() })
      .where('user_id = :userId', { userId })
      .andWhere('family_id = :familyId', { familyId })
      .andWhere('status = :status', { status: FamilyMemberStatus.ACTIVE })
      .execute();
  }

  async getMemberStats(familyId: string): Promise<{
    total: number;
    active: number;
    pending: number;
    owners: number;
    admins: number;
    members: number;
  }> {
    const [total, active, pending, owners, admins, members] = await Promise.all([
      this.repository.count({ where: { familyId } }),
      this.repository.count({
        where: { familyId, status: FamilyMemberStatus.ACTIVE },
      }),
      this.repository.count({
        where: { familyId, status: FamilyMemberStatus.PENDING },
      }),
      this.repository.count({
        where: { familyId, role: FamilyMemberRole.OWNER, status: FamilyMemberStatus.ACTIVE },
      }),
      this.repository.count({
        where: { familyId, role: FamilyMemberRole.ADMIN, status: FamilyMemberStatus.ACTIVE },
      }),
      this.repository.count({
        where: { familyId, role: FamilyMemberRole.MEMBER, status: FamilyMemberStatus.ACTIVE },
      }),
    ]);

    return {
      total,
      active,
      pending,
      owners,
      admins,
      members,
    };
  }

  async findInactiveMembers(daysSinceLastActivity: number = 30): Promise<FamilyMember[]> {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - daysSinceLastActivity);

    return this.repository
      .createQueryBuilder('member')
      .where('member.status = :status', { status: FamilyMemberStatus.ACTIVE })
      .andWhere('member.last_activity_at IS NOT NULL')
      .andWhere('member.last_activity_at <= :cutoffDate', { cutoffDate })
      .getMany();
  }

  async bulkUpdateStatus(memberIds: string[], status: FamilyMemberStatus): Promise<number> {
    const result = await this.repository
      .createQueryBuilder()
      .update(FamilyMember)
      .set({ status })
      .where('id IN (:...memberIds)', { memberIds })
      .execute();

    return result.affected || 0;
  }
}
