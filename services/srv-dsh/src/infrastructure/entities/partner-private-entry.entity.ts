import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn, Index, Check } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';

export enum PartnerEntryType {
  RECEIVABLE = 'receivable',  // دين لي على زبون/جهة
  PAYABLE = 'payable',        // دين عليّ لمورد/جهة
  EXPENSE = 'expense',        // مصروف
  INCOME = 'income',          // دخل (خارج بثواني)
  NOTE = 'note',              // ملاحظة بدون مبلغ
}

export enum PartnerEntryStatus {
  OPEN = 'open',              // مفتوح
  PARTIALLY_PAID = 'partially_paid',  // مدفوع جزء
  CLOSED = 'closed',          // مقفول/مسدد
  CANCELLED = 'cancelled',    // ملغي
}

export enum PartnerEntryTag {
  SUPPLIER = 'supplier',      // مورد
  CUSTOMER = 'customer',      // زبون
  EMPLOYEE = 'employee',      // موظف
  RENT = 'rent',              // إيجار
  UTILITIES = 'utilities',    // فواتير (كهرباء/ماء/نت)
  SALARY = 'salary',          // رواتب
  MAINTENANCE = 'maintenance', // صيانة
  OTHER = 'other',            // أخرى
}

@Entity('partner_private_entries')
@Check(`"type" IN ('receivable', 'payable', 'expense', 'income', 'note')`)
@Check(`"status" IN ('open', 'partially_paid', 'closed', 'cancelled')`)
export class PartnerPrivateEntry {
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
    enum: PartnerEntryType
  })
  @ApiProperty({ enum: PartnerEntryType })
  type: PartnerEntryType;

  @Column({
    type: 'enum',
    enum: PartnerEntryStatus,
    default: PartnerEntryStatus.OPEN
  })
  @ApiProperty({ enum: PartnerEntryStatus })
  status: PartnerEntryStatus;

  @Column('varchar', { length: 255 })
  @ApiProperty()
  counterpartyName: string; // اسم الجهة (زبون، مورد، إلخ)

  @Column('decimal', { precision: 12, scale: 2, nullable: true })
  @ApiProperty({ nullable: true })
  amount?: number;

  @Column('decimal', { precision: 12, scale: 2, default: 0 })
  @ApiProperty({ default: 0 })
  paidAmount: number = 0;

  @Column('text')
  @ApiProperty()
  description: string;

  @Column('date', { name: 'due_date', nullable: true })
  @ApiProperty({ nullable: true })
  dueDate?: Date;

  @Column({
    type: 'simple-array',
    nullable: true
  })
  @ApiProperty({ type: [String], nullable: true })
  tags?: PartnerEntryTag[];

  @Column('varchar', { length: 500, nullable: true })
  @ApiProperty({ nullable: true })
  attachmentUrl?: string;

  @Column('uuid', { name: 'created_by_user_id', nullable: true })
  @ApiProperty({ nullable: true })
  createdByUserId?: string;

  @Column('uuid', { name: 'last_modified_by_user_id', nullable: true })
  @ApiProperty({ nullable: true })
  lastModifiedByUserId?: string;

  @Column('jsonb', { name: 'metadata', nullable: true })
  @ApiProperty({ nullable: true })
  metadata?: Record<string, any>;

  @CreateDateColumn({ name: 'created_at' })
  @ApiProperty()
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  @ApiProperty()
  updatedAt: Date;

  // Virtual properties for easier access
  get remainingAmount(): number {
    return (this.amount || 0) - this.paidAmount;
  }

  get isOverdue(): boolean {
    if (!this.dueDate || this.status === PartnerEntryStatus.CLOSED) return false;
    return new Date() > this.dueDate;
  }

  get daysOverdue(): number {
    if (!this.isOverdue) return 0;
    const diffTime = new Date().getTime() - this.dueDate!.getTime();
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  }

  get isFullyPaid(): boolean {
    return this.status === PartnerEntryStatus.CLOSED ||
           (this.amount !== undefined && this.paidAmount >= this.amount);
  }

  get paymentStatusText(): string {
    if (this.status === PartnerEntryStatus.CLOSED) return 'مقفول/مسدد';
    if (this.status === PartnerEntryStatus.PARTIALLY_PAID) return 'مدفوع جزء';
    return 'مفتوح';
  }

  get typeText(): string {
    switch (this.type) {
      case PartnerEntryType.RECEIVABLE: return 'دين لي على زبون/جهة';
      case PartnerEntryType.PAYABLE: return 'دين عليّ لمورد/جهة';
      case PartnerEntryType.EXPENSE: return 'مصروف';
      case PartnerEntryType.INCOME: return 'دخل خارج بثواني';
      case PartnerEntryType.NOTE: return 'ملاحظة';
      default: return this.type;
    }
  }
}
