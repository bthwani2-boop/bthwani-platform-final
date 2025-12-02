import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn, Index, Check } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';

export enum AchievementType {
  PERFECT_DELIVERY = 'perfect_delivery',
  HIGH_RATING_STREAK = 'high_rating_streak',
  FAST_DELIVERY = 'fast_delivery',
  CUSTOMER_SATISFACTION = 'customer_satisfaction',
  LOYALTY_MILESTONE = 'loyalty_milestone',
  MONTHLY_CHAMPION = 'monthly_champion',
  WEEKLY_TOP_PERFORMER = 'weekly_top_performer',
  NO_VIOLATIONS_STREAK = 'no_violations_streak',
}

export enum BadgeType {
  BRONZE = 'bronze',
  SILVER = 'silver',
  GOLD = 'gold',
  PLATINUM = 'platinum',
  DIAMOND = 'diamond',
}

@Entity('captain_gamification')
export class CaptainGamification {
  @PrimaryGeneratedColumn('uuid')
  @ApiProperty()
  id: string;

  @Column('uuid', { name: 'captain_id' })
  @Index()
  @ApiProperty()
  captainId: string;

  @Column('integer', { name: 'total_points', default: 0 })
  @ApiProperty({ default: 0 })
  totalPoints: number = 0;

  @Column('integer', { name: 'current_streak', default: 0 })
  @ApiProperty({ default: 0 })
  currentStreak: number = 0;

  @Column('integer', { name: 'longest_streak', default: 0 })
  @ApiProperty({ default: 0 })
  longestStreak: number = 0;

  @Column('integer', { name: 'completed_orders_count', default: 0 })
  @ApiProperty({ default: 0 })
  completedOrdersCount: number = 0;

  @Column('integer', { name: 'perfect_deliveries_count', default: 0 })
  @ApiProperty({ default: 0 })
  perfectDeliveriesCount: number = 0;

  @Column('integer', { name: 'high_ratings_count', default: 0 }) // 4-5 stars
  @ApiProperty({ default: 0 })
  highRatingsCount: number = 0;

  @Column('integer', { name: 'fast_deliveries_count', default: 0 }) // under 30 min
  @ApiProperty({ default: 0 })
  fastDeliveriesCount: number = 0;

  @Column('jsonb', { name: 'achievements', default: () => "'[]'" })
  @ApiProperty({ default: [] })
  achievements: {
    type: AchievementType;
    badge: BadgeType;
    earnedAt: Date;
    description: string;
    points: number;
  }[] = [];

  @Column('jsonb', { name: 'badges', default: () => "'[]'" })
  @ApiProperty({ default: [] })
  badges: {
    type: string;
    level: BadgeType;
    earnedAt: Date;
    description: string;
  }[] = [];

  @Column('jsonb', { name: 'milestones', default: () => "'{}'" })
  @ApiProperty({ default: {} })
  milestones: {
    [key: string]: {
      current: number;
      target: number;
      completed: boolean;
      completedAt?: Date;
    };
  } = {};

  @Column('timestamp', { name: 'last_activity_at' })
  @ApiProperty()
  lastActivityAt: Date;

  @Column('timestamp', { name: 'streak_reset_at', nullable: true })
  @ApiProperty({ nullable: true })
  streakResetAt?: Date;

  @CreateDateColumn({ name: 'created_at' })
  @ApiProperty()
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  @ApiProperty()
  updatedAt: Date;

  // Virtual properties
  get level(): number {
    // حساب المستوى بناءً على النقاط
    if (this.totalPoints >= 10000) return 10;
    if (this.totalPoints >= 5000) return 9;
    if (this.totalPoints >= 2500) return 8;
    if (this.totalPoints >= 1000) return 7;
    if (this.totalPoints >= 500) return 6;
    if (this.totalPoints >= 250) return 5;
    if (this.totalPoints >= 100) return 4;
    if (this.totalPoints >= 50) return 3;
    if (this.totalPoints >= 25) return 2;
    return 1;
  }

  get levelName(): string {
    switch (this.level) {
      case 1: return 'مبتدئ';
      case 2: return 'متعلم';
      case 3: return 'نشط';
      case 4: return 'ماهر';
      case 5: return 'محترف';
      case 6: return 'خبير';
      case 7: return 'متميز';
      case 8: return 'أسطوري';
      case 9: return 'عظيم';
      case 10: return 'أسطورة';
      default: return 'غير مصنف';
    }
  }

  get nextLevelPoints(): number {
    const levels = [0, 25, 50, 100, 250, 500, 1000, 2500, 5000, 10000];
    return levels[this.level] || 10000;
  }

  get pointsToNextLevel(): number {
    return Math.max(0, this.nextLevelPoints - this.totalPoints);
  }

  get progressToNextLevel(): number {
    const currentLevelPoints = this.level > 1 ? [0, 25, 50, 100, 250, 500, 1000, 2500, 5000, 10000][this.level - 1] : 0;
    const nextLevelPoints = this.nextLevelPoints;
    const currentInLevel = this.totalPoints - currentLevelPoints;
    const levelRange = nextLevelPoints - currentLevelPoints;
    return levelRange > 0 ? (currentInLevel / levelRange) * 100 : 100;
  }

  get hasActiveStreak(): boolean {
    if (!this.streakResetAt) return true;
    const daysSinceReset = Math.floor((new Date().getTime() - this.streakResetAt.getTime()) / (1000 * 60 * 60 * 24));
    return daysSinceReset <= 7; // أسبوع واحد لإعادة بناء الـ streak
  }

  get streakDays(): number {
    if (!this.hasActiveStreak) return 0;
    return this.currentStreak;
  }

  get totalAchievements(): number {
    return this.achievements.length;
  }

  get totalBadges(): number {
    return this.badges.length;
  }

  get recentAchievements(): any[] {
    return this.achievements
      .sort((a, b) => new Date(b.earnedAt).getTime() - new Date(a.earnedAt).getTime())
      .slice(0, 5);
  }

  get completedMilestones(): any[] {
    return Object.entries(this.milestones)
      .filter(([_, milestone]) => milestone.completed)
      .map(([key, milestone]) => ({ key, ...milestone }));
  }

  get pendingMilestones(): any[] {
    return Object.entries(this.milestones)
      .filter(([_, milestone]) => !milestone.completed)
      .map(([key, milestone]) => ({ key, ...milestone }));
  }

  // Methods
  addPoints(points: number, reason: string): void {
    this.totalPoints += points;
    this.lastActivityAt = new Date();

    // إضافة إلى metadata للتتبع
    if (!this.metadata) this.metadata = {};
    if (!this.metadata.pointHistory) this.metadata.pointHistory = [];
    this.metadata.pointHistory.push({
      points,
      reason,
      timestamp: new Date(),
    });
  }

  incrementStreak(): void {
    this.currentStreak += 1;
    if (this.currentStreak > this.longestStreak) {
      this.longestStreak = this.currentStreak;
    }
  }

  resetStreak(): void {
    this.currentStreak = 0;
    this.streakResetAt = new Date();
  }

  addAchievement(type: AchievementType, badge: BadgeType, description: string, points: number): void {
    this.achievements.push({
      type,
      badge,
      earnedAt: new Date(),
      description,
      points,
    });
    this.addPoints(points, `إنجاز: ${description}`);
  }

  addBadge(type: string, level: BadgeType, description: string): void {
    this.badges.push({
      type,
      level,
      earnedAt: new Date(),
      description,
    });
  }

  updateMilestone(key: string, current: number, target: number): void {
    if (!this.milestones[key]) {
      this.milestones[key] = {
        current: 0,
        target,
        completed: false,
      };
    }

    this.milestones[key].current = current;
    this.milestones[key].completed = current >= target;

    if (this.milestones[key].completed && !this.milestones[key].completedAt) {
      this.milestones[key].completedAt = new Date();
    }
  }
}
