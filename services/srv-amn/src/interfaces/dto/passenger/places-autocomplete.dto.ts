import { IsString, IsNotEmpty, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class PlacesAutocompleteDto {
  @ApiProperty({ description: 'Search query', example: 'Sanaa' })
  @IsString()
  @IsNotEmpty()
  query!: string;

  @ApiProperty({ description: 'City code for filtering', required: false, example: 'SANA' })
  @IsOptional()
  @IsString()
  city_code?: string;
}
