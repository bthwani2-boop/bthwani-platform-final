import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsNumber,
  IsArray,
  IsEnum,
  Min,
  Max,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { ListingStatus, ListingPriority } from '../../../infrastructure/entities/listing.entity';

export class CreateListingDto {
  @ApiProperty({ description: 'Listing title', example: 'iPhone 13 Pro Max' })
  @IsString()
  @IsNotEmpty()
  title!: string;

  @ApiProperty({ description: 'Listing description', required: false })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ description: 'Category ID', example: '123e4567-e89b-12d3-a456-426614174000' })
  @IsString()
  @IsNotEmpty()
  category_id!: string;

  @ApiProperty({ description: 'Price in YER minor units', example: '5000000' })
  @IsNumber()
  @Min(0)
  price_yer!: number;

  @ApiProperty({ description: 'Quantity available', example: 1, default: 1 })
  @IsOptional()
  @IsNumber()
  @Min(1)
  quantity?: number = 1;

  @ApiProperty({ description: 'Image URLs', required: false, type: [String] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  images?: string[];

  @ApiProperty({ description: 'Listing location', required: false })
  @IsOptional()
  @IsString()
  location?: string;

  @ApiProperty({ description: 'Contact phone', required: false })
  @IsOptional()
  @IsString()
  contact_phone?: string;

  @ApiProperty({ description: 'Idempotency key for request deduplication', required: true })
  @IsString()
  @IsNotEmpty()
  idempotency_key!: string;
}
