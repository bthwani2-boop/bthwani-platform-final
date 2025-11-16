import { Entity, PrimaryKey, Property, Enum, Index } from '@mikro-orm/core';
import { randomUUID } from 'crypto';

export enum SheinRequestStatus {
  PENDING_OPS_REVIEW = 'pending_ops_review',
  AWAITING_CUSTOMER_CONFIRMATION = 'awaiting_customer_confirmation',
  REJECTED_BY_OPS = 'rejected_by_ops',
  CANCELED_BY_USER_BEFORE_PURCHASE = 'canceled_by_user_before_purchase',
  CONFIRMED_WAITING_PURCHASE = 'confirmed_waiting_purchase',
  PURCHASED_FROM_SHEIN = 'purchased_from_shein',
  IN_INTERNATIONAL_TRANSIT = 'in_international_transit',
  ARRIVED_LOCAL_HUB = 'arrived_local_hub',
  CONVERTED_TO_DSH_ORDER = 'converted_to_dsh_order',
  DELIVERED = 'delivered',
  CANCELED_SUPPLIER_ISSUE = 'canceled_supplier_issue',
}

@Entity({ tableName: 'shein_requests' })
@Index({ properties: ['user_id', 'status'] })
@Index({ properties: ['status'] })
export class SheinRequestEntity {
  @PrimaryKey({ type: 'uuid' })
  id: string = randomUUID();

  @Property({ type: 'uuid' })
  user_id!: string;

  @Property({ type: 'varchar', length: 100, nullable: true })
  region?: string;

  @Property({ type: 'varchar', length: 100, nullable: true })
  city?: string;

  @Property({ type: 'jsonb', nullable: true })
  address_snapshot?: {
    city?: string;
    district?: string;
    street?: string;
    building?: string;
    unit?: string;
    notes?: string;
    location?: { lat: number; lon: number };
  };

  @Property({ type: 'varchar', length: 500 })
  shein_product_url!: string;

  @Property({ type: 'integer', default: 1 })
  requested_qty: number = 1;

  @Property({ type: 'jsonb', nullable: true })
  variant_info?: {
    size?: string;
    color?: string;
    notes?: string;
  };

  @Property({ type: 'integer', nullable: true })
  ops_estimated_price_yer?: number;

  @Property({ type: 'integer', nullable: true })
  ops_estimated_shipping_yer?: number;

  @Property({ type: 'integer', nullable: true })
  ops_service_fee_yer?: number;

  @Property({ type: 'integer', nullable: true })
  ops_total_estimated_yer?: number;

  @Property({ type: 'boolean', default: false })
  confirmed_by_user: boolean = false;

  @Property({ type: 'timestamp', nullable: true })
  confirmed_at?: Date;

  @Property({ type: 'varchar', length: 255, nullable: true })
  purchase_reference?: string;

  @Property({ type: 'varchar', length: 255, nullable: true })
  intl_tracking_number?: string;

  @Property({ type: 'varchar', length: 255, nullable: true })
  dsh_order_id?: string;

  @Enum(() => SheinRequestStatus)
  status: SheinRequestStatus = SheinRequestStatus.PENDING_OPS_REVIEW;

  @Property({ type: 'varchar', length: 255, nullable: true })
  idempotency_key?: string;

  @Property({ type: 'timestamp', default: 'now()' })
  created_at: Date = new Date();

  @Property({ type: 'timestamp', onUpdate: () => new Date() })
  updated_at: Date = new Date();

  @Property({ type: 'varchar', length: 500, nullable: true })
  ops_notes?: string;
}

