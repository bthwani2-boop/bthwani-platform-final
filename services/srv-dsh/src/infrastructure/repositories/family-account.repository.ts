import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { FamilyAccount, FamilySubscriptionStatus, FamilyPointsMode } from '../entities/family-account.entity';

@Injectable()
export class FamilyAccountRepository {
  constructor(
    @InjectRepository(FamilyAccount)
    private readonly repository: Repository<FamilyAccount>,
  ) {}

  async findById(id: string): Promise<FamilyAccount | null> {
    return this.repository.findOne({ where: { id } });
  }

  async findByOwnerId(ownerUserId: string): Promise<FamilyAccount[]> {
    return this.repository.find({
      where: { ownerUserId },
      order: { createdAt: 'DESC' },
    });
  }

  async findActiveByOwnerId(ownerUserId: string): Promise<FamilyAccount | null> {
    return this.repository.findOne({
      where: {
        ownerUserId,
        subscriptionStatus: FamilySubscriptionStatus.ACTIVE,
      },
      order: { createdAt: 'DESC' },
    });
  }

  async create(familyAccount: Partial<FamilyAccount>): Promise<FamilyAccount> {
    const entity = this.repository.create(familyAccount);
    return this.repository.save(entity);
  }

  async update(id: string, updates: Partial<FamilyAccount>): Promise<FamilyAccount> {
    await this.repository.update(id, updates);
    const updated = await this.repository.findOne({ where: { id } });
    if (!updated) {
      throw new Error(`FamilyAccount with id ${id} not found`);
    }
    return updated;
  }

  async findExpiredFamilies(): Promise<FamilyAccount[]> {
    const now = new Date();
    return this.repository
      .createQueryBuilder('family')
      .where('family.subscription_status = :status', { status: FamilySubscriptionStatus.ACTIVE })
      .andWhere('family.subscription_expires_at IS NOT NULL')
      .andWhere('family.subscription_expires_at <= :now', { now })
      .getMany();
  }

  async findExpiringSoonFamilies(days: number = 7): Promise<FamilyAccount[]> {
    const now = new Date();
    const futureDate = new Date();
    futureDate.setDate(now.getDate() + days);

    return this.repository
      .createQueryBuilder('family')
      .where('family.subscription_status = :status', { status: FamilySubscriptionStatus.ACTIVE })
      .andWhere('family.subscription_expires_at IS NOT NULL')
      .andWhere('family.subscription_expires_at BETWEEN :now AND :futureDate', { now, futureDate })
      .getMany();
  }

  async incrementMembersCount(familyId: string): Promise<void> {
    await this.repository
      .createQueryBuilder()
      .update(FamilyAccount)
      .set({
        currentMembers: () => 'current_members + 1',
        updatedAt: new Date(),
      })
      .where('id = :familyId', { familyId })
      .execute();
  }

  async decrementMembersCount(familyId: string): Promise<void> {
    await this.repository
      .createQueryBuilder()
      .update(FamilyAccount)
      .set({
        currentMembers: () => 'GREATEST(current_members - 1, 1)',
        updatedAt: new Date(),
      })
      .where('id = :familyId', { familyId })
      .execute();
  }

  async addToMonthlyDiscountUsed(familyId: string, amount: number): Promise<void> {
    await this.repository
      .createQueryBuilder()
      .update(FamilyAccount)
      .set({
        monthlyDiscountUsed: () => `monthly_discount_used + ${amount}`,
        updatedAt: new Date(),
      })
      .where('id = :familyId', { familyId })
      .execute();
  }

  async resetMonthlyDiscountUsed(): Promise<void> {
    // Reset monthly discount used on the 1st of each month
    await this.repository
      .createQueryBuilder()
      .update(FamilyAccount)
      .set({
        monthlyDiscountUsed: 0,
        updatedAt: new Date(),
      })
      .execute();
  }

  async addPoints(familyId: string, points: number): Promise<void> {
    await this.repository
      .createQueryBuilder()
      .update(FamilyAccount)
      .set({
        pointsBalance: () => `points_balance + ${points}`,
        updatedAt: new Date(),
      })
      .where('id = :familyId', { familyId })
      .execute();
  }

  async deductPoints(familyId: string, points: number): Promise<void> {
    await this.repository
      .createQueryBuilder()
      .update(FamilyAccount)
      .set({
        pointsBalance: () => `GREATEST(points_balance - ${points}, 0)`,
        updatedAt: new Date(),
      })
      .where('id = :familyId', { familyId })
      .execute();
  }

  async countByPointsMode(mode: FamilyPointsMode): Promise<number> {
    return this.repository.count({
      where: { pointsMode: mode, subscriptionStatus: FamilySubscriptionStatus.ACTIVE },
    });
  }

  async getFamilyStats(): Promise<{
    total: number;
    active: number;
    byPointsMode: Record<FamilyPointsMode, number>;
    averageMembers: number;
    totalPointsBalance: number;
  }> {
    const families = await this.repository.find({
      where: { subscriptionStatus: FamilySubscriptionStatus.ACTIVE },
    });

    const total = families.length;
    const totalMembers = families.reduce((sum, family) => sum + family.currentMembers, 0);
    const totalPoints = families.reduce((sum, family) => sum + family.pointsBalance, 0);

    const byPointsMode = {
      [FamilyPointsMode.SHARED]: families.filter(f => f.pointsMode === FamilyPointsMode.SHARED).length,
      [FamilyPointsMode.INDIVIDUAL]: families.filter(f => f.pointsMode === FamilyPointsMode.INDIVIDUAL).length,
      [FamilyPointsMode.MIXED]: families.filter(f => f.pointsMode === FamilyPointsMode.MIXED).length,
    };

    return {
      total,
      active: total,
      byPointsMode,
      averageMembers: total > 0 ? totalMembers / total : 0,
      totalPointsBalance: totalPoints,
    };
  }

  async deactivateExpiredFamilies(): Promise<number> {
    const now = new Date();
    const result = await this.repository
      .createQueryBuilder()
      .update(FamilyAccount)
      .set({ subscriptionStatus: FamilySubscriptionStatus.EXPIRED })
      .where('subscription_status = :activeStatus', { activeStatus: FamilySubscriptionStatus.ACTIVE })
      .andWhere('subscription_expires_at IS NOT NULL')
      .andWhere('subscription_expires_at <= :now', { now })
      .execute();

    return result.affected || 0;
  }
}
