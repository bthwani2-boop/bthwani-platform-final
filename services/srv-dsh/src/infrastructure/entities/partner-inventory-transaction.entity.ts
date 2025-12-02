import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, Index, Check } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { InventoryTransactionType } from './partner-inventory.entity';

@Entity('partner_inventory_transactions')
@Check(`"transaction_type" IN ('manual_adjustment', 'purchase', 'sale', 'return', 'damage', 'expiry', 'transfer')`)
export class PartnerInventoryTransaction {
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

  @Column('uuid', { name: 'inventory_item_id' })
  @Index()
  @ApiProperty()
  inventoryItemId: string;

  @Column({
    type: 'enum',
    enum: InventoryTransactionType
  })
  @ApiProperty({ enum: InventoryTransactionType })
  transactionType: InventoryTransactionType;

  @Column('integer')
  @ApiProperty()
  quantityChange: number; // + للزيادة، - للنقصان

  @Column('integer', { name: 'stock_before' })
  @ApiProperty()
  stockBefore: number;

  @Column('integer', { name: 'stock_after' })
  @ApiProperty()
  stockAfter: number;

  @Column('varchar', { length: 500, nullable: true })
  @ApiProperty({ nullable: true })
  notes?: string;

  @Column('uuid', { name: 'related_order_id', nullable: true })
  @Index()
  @ApiProperty({ nullable: true })
  relatedOrderId?: string;

  @Column('uuid', { name: 'performed_by_user_id', nullable: true })
  @ApiProperty({ nullable: true })
  performedByUserId?: string;

  @Column('varchar', { length: 255, nullable: true })
  @ApiProperty({ nullable: true })
  counterpartyName?: string; // اسم المورد أو الزبون

  @Column('decimal', { precision: 10, scale: 2, nullable: true })
  @ApiProperty({ nullable: true })
  unitCost?: number;

  @Column('decimal', { precision: 10, scale: 2, nullable: true })
  @ApiProperty({ nullable: true })
  totalCost?: number;

  @Column('jsonb', { name: 'metadata', nullable: true })
  @ApiProperty({ nullable: true })
  metadata?: Record<string, any>;

  @CreateDateColumn({ name: 'created_at' })
  @ApiProperty()
  createdAt: Date;

  // Virtual properties
  get isIncrease(): boolean {
    return this.quantityChange > 0;
  }

  get isDecrease(): boolean {
    return this.quantityChange < 0;
  }

  get transactionTypeText(): string {
    switch (this.transactionType) {
      case InventoryTransactionType.MANUAL_ADJUSTMENT: return 'تعديل يدوي';
      case InventoryTransactionType.PURCHASE: return 'شراء';
      case InventoryTransactionType.SALE: return 'بيع';
      case InventoryTransactionType.RETURN: return 'إرجاع';
      case InventoryTransactionType.DAMAGE: return 'تلف';
      case InventoryTransactionType.EXPIRY: return 'انتهاء صلاحية';
      case InventoryTransactionType.TRANSFER: return 'نقل';
      default: return this.transactionType;
    }
  }
}
