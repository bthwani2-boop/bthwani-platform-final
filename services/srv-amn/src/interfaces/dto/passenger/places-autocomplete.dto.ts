import { IsString, IsNotEmpty, IsOptional, IsNumber, Min, Max } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class PlacesAutocompleteDto {
  @ApiProperty({ description: 'Search query', example: 'Sanaa' })
  @IsString()
  @IsNotEmpty()
  query!: string;

  @ApiProperty({ description: 'Latitude for location bias', required: false, example: 15.3694 })
  @IsOptional()
  @IsNumber()
  @Min(-90)
  @Max(90)
  lat?: number;

  @ApiProperty({ description: 'Longitude for location bias', required: false, example: 44.191 })
  @IsOptional()
  @IsNumber()
  @Min(-180)
  @Max(180)
  lng?: number;
}

