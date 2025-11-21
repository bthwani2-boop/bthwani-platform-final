import { IsOptional, IsString, IsUUID, IsEnum, IsInt, Min, Max } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';
import { CursorPaginationDto } from '../common/pagination.dto';
import { OfferStatus } from '../../infrastructure/entities/offer.entity';

export enum OfferSortOption {
  PRICE_ASC = 'price_asc',
  PRICE_DESC = 'price_desc',
  CREATED_DESC = 'created_desc',
}

export class SearchOffersDto extends CursorPaginationDto {
  @ApiProperty({ description: 'Search query', required: false })
  @IsOptional()
  @IsString()
  q?: string;

  @ApiProperty({ description: 'Category ID', required: false })
  @IsOptional()
  @IsUUID()
  category_id?: string;

  @ApiProperty({ description: 'Subcategory ID', required: false })
  @IsOptional()
  @IsUUID()
  subcategory_id?: string;

  @ApiProperty({ description: 'Region code', required: false })
  @IsOptional()
  @IsString()
  region_code?: string;

  @ApiProperty({ description: 'Minimum price (in minor units)', required: false })
  @IsOptional()
  @IsInt()
  @Min(0)
  @Type(() => Number)
  min_price?: number;

  @ApiProperty({ description: 'Maximum price (in minor units)', required: false })
  @IsOptional()
  @IsInt()
  @Min(0)
  @Type(() => Number)
  max_price?: number;

  @ApiProperty({
    description: 'Sort order',
    enum: OfferSortOption,
    required: false,
    default: OfferSortOption.CREATED_DESC,
  })
  @IsOptional()
  @IsEnum(OfferSortOption)
  sort?: OfferSortOption;

  @ApiProperty({ description: 'Offer status', enum: OfferStatus, required: false })
  @IsOptional()
  @IsEnum(OfferStatus)
  status?: OfferStatus;
}
