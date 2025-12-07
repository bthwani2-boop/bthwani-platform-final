import { IsString, IsInt, Min, Max, IsOptional, IsEnum, IsDateString } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';
import { OrderStatus } from '../../infrastructure/entities/order.entity';

export class ListOrdersDto {
  @ApiProperty({ required: false, description: 'Cursor for pagination' })
  @IsString()
  @IsOptional()
  cursor?: string;

  @ApiProperty({ required: false, minimum: 1, maximum: 200, default: 20 })
  @IsInt()
  @Min(1)
  @Max(200)
  @Type(() => Number)
  @IsOptional()
  limit?: number;

  @ApiProperty({
    required: false,
    enum: OrderStatus,
    description: 'Filter by order status',
  })
  @IsEnum(OrderStatus)
  @IsOptional()
  status?: OrderStatus;

  @ApiProperty({ required: false, description: 'Filter by vendor/partner ID' })
  @IsString()
  @IsOptional()
  vendor_id?: string;

  @ApiProperty({
    required: false,
    description: 'Filter orders from this date (ISO 8601)',
  })
  @IsDateString()
  @IsOptional()
  date_from?: string;

  @ApiProperty({
    required: false,
    description: 'Filter orders until this date (ISO 8601)',
  })
  @IsDateString()
  @IsOptional()
  date_to?: string;

  @ApiProperty({
    required: false,
    description: 'Filter by order type (e.g., delivery, shopping)',
  })
  @IsString()
  @IsOptional()
  type?: string;

  @ApiProperty({
    required: false,
    description: 'Sort field (created_at, status, etc.)',
    default: 'created_at',
  })
  @IsString()
  @IsOptional()
  sort_by?: string;

  @ApiProperty({
    required: false,
    enum: ['ASC', 'DESC'],
    description: 'Sort order',
    default: 'DESC',
  })
  @IsString()
  @IsOptional()
  sort_order?: 'ASC' | 'DESC';
}
