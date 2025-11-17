import { ApiProperty } from '@nestjs/swagger';

export class TileBoundsDto {
  @ApiProperty({ description: 'خط العرض الشمالي', example: 15.3523 })
  north: number;

  @ApiProperty({ description: 'خط العرض الجنوبي', example: 15.3473 })
  south: number;

  @ApiProperty({ description: 'خط الطول الشرقي', example: 44.2067 })
  east: number;

  @ApiProperty({ description: 'خط الطول الغربي', example: 44.2017 })
  west: number;
}

export class DemandDataDto {
  @ApiProperty({ description: 'إجمالي الطلبات', example: 25 })
  total_orders: number;

  @ApiProperty({ description: 'الطلبات المعلقة', example: 5 })
  pending_orders: number;

  @ApiProperty({ description: 'الطلبات قيد التنفيذ', example: 15 })
  in_progress_orders: number;

  @ApiProperty({ description: 'الطلبات المكتملة', example: 5 })
  completed_orders: number;

  @ApiProperty({ description: 'طلبات DSH', example: 20 })
  dsh_orders?: number;

  @ApiProperty({ description: 'طلبات AMN', example: 5 })
  amn_orders?: number;
}

export class SupplyDataDto {
  @ApiProperty({ description: 'إجمالي الكباتن', example: 8 })
  total_captains: number;

  @ApiProperty({ description: 'الكباتن المتاحين', example: 3 })
  available_captains: number;

  @ApiProperty({ description: 'الكباتن المشغولين', example: 5 })
  busy_captains: number;

  @ApiProperty({ description: 'كباتن DSH', example: 6 })
  dsh_captains?: number;

  @ApiProperty({ description: 'كباتن AMN', example: 2 })
  amn_captains?: number;
}

export class BalanceDataDto {
  @ApiProperty({ description: 'نسبة الطلب/العرض', example: 3.125 })
  ratio: number;

  @ApiProperty({
    description: 'حالة التوازن',
    enum: ['hot', 'cold', 'balanced'],
    example: 'hot',
  })
  status: 'hot' | 'cold' | 'balanced';
}

export class HeatmapTileDto {
  @ApiProperty({ description: 'معرف المربع', example: 'tile_12345' })
  tile_id: string;

  @ApiProperty({ description: 'حدود المربع', type: TileBoundsDto })
  bounds: TileBoundsDto;

  @ApiProperty({ description: 'بيانات الطلب', type: DemandDataDto, required: false })
  demand?: DemandDataDto;

  @ApiProperty({ description: 'بيانات العرض', type: SupplyDataDto, required: false })
  supply?: SupplyDataDto;

  @ApiProperty({ description: 'بيانات الموازنة', type: BalanceDataDto, required: false })
  balance?: BalanceDataDto;

  @ApiProperty({ description: 'وقت التوليد', example: '2025-01-15T10:30:00Z' })
  timestamp: string;
}

export class HeatmapMetadataDto {
  @ApiProperty({ description: 'إجمالي المربعات', example: 150 })
  total_tiles: number;

  @ApiProperty({ description: 'الفترة الزمنية', example: 'now' })
  time_bucket: string;

  @ApiProperty({ description: 'الخدمة', example: 'all' })
  service: string;

  @ApiProperty({ description: 'وقت التوليد', example: '2025-01-15T10:30:05Z' })
  generated_at: string;
}

export class HeatmapResponseDto {
  @ApiProperty({ description: 'قائمة المربعات', type: [HeatmapTileDto] })
  tiles: HeatmapTileDto[];

  @ApiProperty({ description: 'البيانات الوصفية', type: HeatmapMetadataDto })
  metadata: HeatmapMetadataDto;
}

export class HotZoneDto {
  @ApiProperty({ description: 'معرف المربع', example: 'tile_12345' })
  tile_id: string;

  @ApiProperty({ description: 'حدود المربع', type: TileBoundsDto })
  bounds: TileBoundsDto;

  @ApiProperty({
    description: 'مستوى الحرارة',
    enum: ['low', 'medium', 'high'],
    example: 'high',
  })
  heat_level: 'low' | 'medium' | 'high';

  @ApiProperty({
    description: 'نقاط الفرصة (0-1)',
    example: 0.85,
    minimum: 0,
    maximum: 1,
  })
  opportunity_score: number;

  @ApiProperty({
    description: 'رسالة التوجيه',
    example: 'هذه المنطقة فيها فرص أعلى',
  })
  message: string;
}

export class CaptainHeatmapResponseDto {
  @ApiProperty({ description: 'المناطق الحارة', type: [HotZoneDto] })
  hot_zones: HotZoneDto[];

  @ApiProperty({ description: 'وقت التوليد', example: '2025-01-15T10:30:05Z' })
  generated_at: string;

  @ApiProperty({ description: 'فترة التحديث بالثواني', example: 60 })
  refresh_in_sec: number;
}

export class CustomerOriginDto {
  @ApiProperty({ description: 'معرف المربع', example: 'tile_12345' })
  tile_id: string;

  @ApiProperty({ description: 'حدود المربع', type: TileBoundsDto })
  bounds: TileBoundsDto;

  @ApiProperty({ description: 'عدد الطلبات', example: 45 })
  order_count: number;

  @ApiProperty({
    description: 'ساعات الذروة',
    type: [String],
    example: ['18:00', '19:00', '20:00'],
  })
  peak_hours: string[];

  @ApiProperty({
    description: 'أيام الذروة',
    type: [String],
    example: ['thursday', 'friday'],
  })
  peak_days: string[];

  @ApiProperty({ description: 'متوسط قيمة الطلب (YER)', example: 12500 })
  average_order_value: number;
}

export class PartnerHeatmapResponseDto {
  @ApiProperty({ description: 'مناطق منشأ الزبائن', type: [CustomerOriginDto] })
  customer_origins: CustomerOriginDto[];

  @ApiProperty({ description: 'معرف الشريك', example: 'partner_123' })
  partner_id: string;

  @ApiProperty({ description: 'الفترة الزمنية', example: 'week' })
  time_bucket: string;

  @ApiProperty({ description: 'وقت التوليد', example: '2025-01-15T10:30:05Z' })
  generated_at: string;
}

