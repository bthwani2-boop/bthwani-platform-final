import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn, Index, Check } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';

export enum InventoryTransactionType {
  MANUAL_ADJUSTMENT = 'manual_adjustment',
  PURCHASE = 'purchase',           // شراء من مورد
  SALE = 'sale',                   // بيع عبر بثواني
  RETURN = 'return',               // إرجاع
  DAMAGE = 'damage',               // تلف
  EXPIRY = 'expiry',               // انتهاء صلاحية
  TRANSFER = 'transfer',           // نقل بين فروع
}

@Entity('partner_inventory')
@Check(`"transaction_type" IN ('manual_adjustment', 'purchase', 'sale', 'return', 'damage', 'expiry', 'transfer')`)
export class PartnerInventory {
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

  @Column('varchar', { length: 255 })
  @ApiProperty()
  productName: string;

  @Column('varchar', { length: 100, nullable: true })
  @ApiProperty({ nullable: true })
  productSku?: string;

  @Column('varchar', { length: 50, nullable: true })
  @ApiProperty({ nullable: true })
  unit: string = 'قطعة'; // قطعة، كيلو، لتر، إلخ

  @Column('integer', { name: 'current_stock', default: 0 })
  @ApiProperty({ default: 0 })
  currentStock: number = 0;

  @Column('integer', { name: 'reorder_level', default: 10 })
  @ApiProperty({ default: 10 })
  reorderLevel: number = 10;

  @Column('decimal', { precision: 10, scale: 2, nullable: true })
  @ApiProperty({ nullable: true })
  unitCost?: number;

  @Column('decimal', { precision: 10, scale: 2, nullable: true })
  @ApiProperty({ nullable: true })
  sellingPrice?: number;

  @Column('date', { name: 'expiry_date', nullable: true })
  @ApiProperty({ nullable: true })
  expiryDate?: Date;

  @Column('varchar', { length: 500, nullable: true })
  @ApiProperty({ nullable: true })
  notes?: string;

  @Column('boolean', { name: 'is_active', default: true })
  @ApiProperty({ default: true })
  isActive: boolean = true;

  @Column('uuid', { name: 'created_by_user_id', nullable: true })
  @ApiProperty({ nullable: true })
  createdByUserId?: string;

  @CreateDateColumn({ name: 'created_at' })
  @ApiProperty()
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  @ApiProperty()
  updatedAt: Date;

  // Virtual properties
  get isLowStock(): boolean {
    return this.currentStock <= this.reorderLevel;
  }

  get isOutOfStock(): boolean {
    return this.currentStock <= 0;
  }

  get isExpiringSoon(): boolean {
    if (!this.expiryDate) return false;
    const daysUntilExpiry = Math.ceil((this.expiryDate.getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));
    return daysUntilExpiry <= 30 && daysUntilExpiry > 0;
  }

  get isExpired(): boolean {
    return this.expiryDate ? new Date() > this.expiryDate : false;
  }

  get estimatedValue(): number {
    return this.currentStock * (this.unitCost || 0);
  }

  get grossMargin(): number {
    if (!this.unitCost || !this.sellingPrice) return 0;
    return ((this.sellingPrice - this.unitCost) / this.sellingPrice) * 100;
  }
}
