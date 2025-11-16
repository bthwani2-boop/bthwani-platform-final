import { IsEnum, IsNotEmpty, IsString, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { ListingStatus } from '../../../infrastructure/entities/listing.entity';

export class UpdateListingStatusDto {
  @ApiProperty({ description: 'New listing status', enum: ListingStatus, example: 'approved' })
  @IsEnum(ListingStatus)
  @IsNotEmpty()
  status!: ListingStatus;

  @ApiProperty({ description: 'Admin notes or reason', required: false })
  @IsOptional()
  @IsString()
  admin_notes?: string;
}

