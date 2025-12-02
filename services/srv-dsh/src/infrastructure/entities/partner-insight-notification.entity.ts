import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn, Index, Check } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';

export enum InsightNotificationType {
  OLD_DEBTS = 'old_debts',              // ديون قديمة
  LOW_STOCK = 'low_stock',              // صنف قريب من النفاد
  UNUSUAL_EXPENSE = 'unusual_expense',  // مصروف غير اعتيادي
  SALES_DROP = 'sales_drop',            // انخفاض في مبيعات صنف كان يمشي
  EXPIRY_WARNING = 'expiry_warning',    // صنف قريب من انتهاء الصلاحية
  OVERDUE_RECEIVABLE = 'overdue_receivable', // ديون مستحقة متأخرة
}

export enum InsightNotificationPriority {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
  URGENT = 'urgent',
}

export enum InsightNotificationStatus {
  ACTIVE = 'active',
  DISMISSED = 'dismissed',
  RESOLVED = 'resolved',
  EXPIRED = 'expired',
}

@Entity('partner_insight_notifications')
@Check(`"notification_type" IN ('old_debts', 'low_stock', 'unusual_expense', 'sales_drop', 'expiry_warning', 'overdue_receivable')`)
@Check(`"priority" IN ('low', 'medium', 'high', 'urgent')`)
@Check(`"status" IN ('active', 'dismissed', 'resolved', 'expired')`)
export class PartnerInsightNotification {
  @PrimaryGeneratedColumn('uuid')
  @ApiProperty()
  id: string;

  @Column('uuid', { name: 'partner_id' })
  @Index()
  @ApiProperty()
  partnerId: string;

  @Column('uuid', { name: 'store_id', nullable: true })
  @Index()
  @ApiProperty({ nullable: true })
  storeId?: string;

  @Column({
    type: 'enum',
    enum: InsightNotificationType
  })
  @ApiProperty({ enum: InsightNotificationType })
  notificationType: InsightNotificationType;

  @Column({
    type: 'enum',
    enum: InsightNotificationPriority,
    default: InsightNotificationPriority.MEDIUM
  })
  @ApiProperty({ enum: InsightNotificationPriority, default: InsightNotificationPriority.MEDIUM })
  priority: InsightNotificationPriority = InsightNotificationPriority.MEDIUM;

  @Column({
    type: 'enum',
    enum: InsightNotificationStatus,
    default: InsightNotificationStatus.ACTIVE
  })
  @ApiProperty({ enum: InsightNotificationStatus, default: InsightNotificationStatus.ACTIVE })
  status: InsightNotificationStatus = InsightNotificationStatus.ACTIVE;

  @Column('varchar', { length: 255 })
  @ApiProperty()
  title: string;

  @Column('text')
  @ApiProperty()
  message: string;

  @Column('jsonb', { nullable: true })
  @ApiProperty({ nullable: true })
  data?: Record<string, any>; // بيانات إضافية للتنبيه

  @Column('uuid', { name: 'related_entity_id', nullable: true })
  @Index()
  @ApiProperty({ nullable: true })
  relatedEntityId?: string; // ID الصنف أو القيد المالي المرتبط

  @Column('varchar', { length: 100, nullable: true })
  @ApiProperty({ nullable: true })
  relatedEntityType?: string; // نوع الكيان المرتبط (product, entry, etc)

  @Column('timestamp', { name: 'action_required_by', nullable: true })
  @ApiProperty({ nullable: true })
  actionRequiredBy?: Date;

  @Column('uuid', { name: 'dismissed_by_user_id', nullable: true })
  @ApiProperty({ nullable: true })
  dismissedByUserId?: string;

  @Column('timestamp', { name: 'dismissed_at', nullable: true })
  @ApiProperty({ nullable: true })
  dismissedAt?: Date;

  @Column('varchar', { length: 500, nullable: true })
  @ApiProperty({ nullable: true })
  dismissalReason?: string;

  @Column('timestamp', { name: 'expires_at', nullable: true })
  @ApiProperty({ nullable: true })
  expiresAt?: Date;

  @Column('jsonb', { name: 'metadata', nullable: true })
  @ApiProperty({ nullable: true })
  metadata?: Record<string, any>;

  @CreateDateColumn({ name: 'created_at' })
  @ApiProperty()
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  @ApiProperty()
  updatedAt: Date;

  // Virtual properties
  get isActive(): boolean {
    return this.status === InsightNotificationStatus.ACTIVE;
  }

  get isDismissed(): boolean {
    return this.status === InsightNotificationStatus.DISMISSED;
  }

  get isResolved(): boolean {
    return this.status === InsightNotificationStatus.RESOLVED;
  }

  get isExpired(): boolean {
    return this.status === InsightNotificationStatus.EXPIRED ||
           (this.expiresAt && new Date() > this.expiresAt);
  }

  get isUrgent(): boolean {
    return this.priority === InsightNotificationPriority.URGENT;
  }

  get isHighPriority(): boolean {
    return this.priority === InsightNotificationPriority.HIGH ||
           this.priority === InsightNotificationPriority.URGENT;
  }

  get daysUntilActionRequired(): number {
    if (!this.actionRequiredBy) return Infinity;
    const diffTime = this.actionRequiredBy.getTime() - new Date().getTime();
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  }

  get displayTitle(): string {
    switch (this.notificationType) {
      case InsightNotificationType.OLD_DEBTS:
        return 'ديون قديمة تحتاج متابعة';
      case InsightNotificationType.LOW_STOCK:
        return 'صنف قريب من النفاد';
      case InsightNotificationType.UNUSUAL_EXPENSE:
        return 'مصروف غير اعتيادي';
      case InsightNotificationType.SALES_DROP:
        return 'انخفاض في مبيعات صنف';
      case InsightNotificationType.EXPIRY_WARNING:
        return 'صنف قريب من انتهاء الصلاحية';
      case InsightNotificationType.OVERDUE_RECEIVABLE:
        return 'دين مستحق متأخر';
      default:
        return this.title;
    }
  }

  get priorityColor(): string {
    switch (this.priority) {
      case InsightNotificationPriority.LOW: return 'green';
      case InsightNotificationPriority.MEDIUM: return 'yellow';
      case InsightNotificationPriority.HIGH: return 'orange';
      case InsightNotificationPriority.URGENT: return 'red';
      default: return 'gray';
    }
  }
}
