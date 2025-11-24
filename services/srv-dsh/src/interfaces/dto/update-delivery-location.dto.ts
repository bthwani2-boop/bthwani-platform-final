import { IsNotEmpty, IsObject } from 'class-validator';

/**
 * Update Delivery Location DTO
 *
 * Used for GPS location updates during delivery.
 */
export class UpdateDeliveryLocationDto {
  @IsNotEmpty()
  @IsObject()
  location: {
    lat: number;
    lon: number;
  };
}
