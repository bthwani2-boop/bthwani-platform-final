import { IsNotEmpty, IsObject, IsOptional, IsNumber, Min } from 'class-validator';

/**
 * Create Delivery DTO
 *
 * Used when creating a new delivery for an order.
 */
export class CreateDeliveryDto {
  @IsNotEmpty()
  @IsObject()
  pickupAddress: {
    city?: string;
    district?: string;
    street?: string;
    building?: string;
    unit?: string;
    notes?: string;
    location?: { lat: number; lon: number };
  };

  @IsNotEmpty()
  @IsObject()
  deliveryAddress: {
    city?: string;
    district?: string;
    street?: string;
    building?: string;
    unit?: string;
    notes?: string;
    location?: { lat: number; lon: number };
  };

  @IsOptional()
  @IsNumber()
  @Min(0)
  estimatedDistanceKm?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  estimatedDurationMinutes?: number;
}
