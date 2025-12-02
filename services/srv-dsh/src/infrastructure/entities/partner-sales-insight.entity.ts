import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn, Index, Check } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';

export enum SalesInsightType {
  TOP_PRODUCTS = 'top_products',
  PEAK_DAYS = 'peak_days',
  TODAY_VS_AVERAGE = 'today_vs_average',
  SALES_TREND = 'sales_trend',
  LOW_STOCK_ALERT = 'low_stock_alert',
  EXPIRY_ALERT = 'expiry_alert',
}

export enum SalesInsightPeriod {
  TODAY = 'today',
  THIS_WEEK = 'this_week',
  THIS_MONTH = 'this_month',
  LAST_30_DAYS = 'last_30_days',
}

@Entity('partner_sales_insights')
@Check(`"insight_type" IN ('top_products', 'peak_days', 'today_vs_average', 'sales_trend', 'low_stock_alert', 'expiry_alert')`)
@Check(`"period" IN ('today', 'this_week', 'this_month', 'last_30_days')`)
export class PartnerSalesInsight {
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
    enum: SalesInsightType
  })
  @ApiProperty({ enum: SalesInsightType })
  insightType: SalesInsightType;

  @Column({
    type: 'enum',
    enum: SalesInsightPeriod
  })
  @ApiProperty({ enum: SalesInsightPeriod })
  period: SalesInsightPeriod;

  @Column('varchar', { length: 255 })
  @ApiProperty()
  title: string;

  @Column('text', { nullable: true })
  @ApiProperty({ nullable: true })
  description?: string;

  @Column('jsonb')
  @ApiProperty()
  data: Record<string, any>; // يحتوي على البيانات الفعلية للتحليل

  @Column('integer', { name: 'priority', default: 1 })
  @ApiProperty({ default: 1 })
  priority: number = 1; // أولوية العرض (1 = عالية)

  @Column('boolean', { name: 'is_active', default: true })
  @ApiProperty({ default: true })
  isActive: boolean = true;

  @Column('date', { name: 'data_date' })
  @ApiProperty()
  dataDate: Date; // تاريخ البيانات المستخدمة في التحليل

  @Column('timestamp', { name: 'next_refresh_at', nullable: true })
  @ApiProperty({ nullable: true })
  nextRefreshAt?: Date;

  @CreateDateColumn({ name: 'created_at' })
  @ApiProperty()
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  @ApiProperty()
  updatedAt: Date;

  // Virtual properties
  get isExpired(): boolean {
    return this.nextRefreshAt ? new Date() > this.nextRefreshAt : false;
  }

  get needsRefresh(): boolean {
    return this.isExpired;
  }

  get displayTitle(): string {
    switch (this.insightType) {
      case SalesInsightType.TOP_PRODUCTS:
        return 'الأصناف الأكثر مبيعاً';
      case SalesInsightType.PEAK_DAYS:
        return 'أيام البيع الأقوى';
      case SalesInsightType.TODAY_VS_AVERAGE:
        return 'اليوم مقارنة بالمتوسط';
      case SalesInsightType.SALES_TREND:
        return 'اتجاه المبيعات';
      case SalesInsightType.LOW_STOCK_ALERT:
        return 'أصناف قريبة من النفاد';
      case SalesInsightType.EXPIRY_ALERT:
        return 'أصناف قريبة من انتهاء الصلاحية';
      default:
        return this.title;
    }
  }

  get displayDescription(): string {
    if (this.description) return this.description;

    switch (this.insightType) {
      case SalesInsightType.TOP_PRODUCTS:
        return 'الأصناف الأكثر طلباً من عملائك';
      case SalesInsightType.PEAK_DAYS:
        return 'أيام الأسبوع الأكثر نشاطاً';
      case SalesInsightType.TODAY_VS_AVERAGE:
        return 'أداء اليوم مقارنة بمتوسط الأسبوع';
      case SalesInsightType.SALES_TREND:
        return 'تطور المبيعات خلال الفترة المحددة';
      case SalesInsightType.LOW_STOCK_ALERT:
        return 'أصناف يجب إعادة طلبها قريباً';
      case SalesInsightType.EXPIRY_ALERT:
        return 'أصناف يجب بيعها قبل انتهاء صلاحيتها';
      default:
        return '';
    }
  }
}
