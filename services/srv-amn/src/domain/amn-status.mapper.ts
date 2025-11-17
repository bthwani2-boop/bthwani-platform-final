/**
 * AMN Status Mapper
 * Maps between Entity (UPPERCASE) and OpenAPI (lowercase) status values
 * Resolves GAP-AMN-001: Trip Status Enum parity
 */

import { TripStatus } from '../infrastructure/entities/trip.entity';

/**
 * OpenAPI status values (lowercase, snake_case)
 */
export type OpenApiTripStatus =
  | 'pending'
  | 'searching'
  | 'accepted'
  | 'arrived'
  | 'onboard'
  | 'in_trip'
  | 'completed'
  | 'cancelled'
  | 'disputed'
  | 'sos';

/**
 * Maps Entity TripStatus (UPPERCASE) to OpenAPI format (lowercase)
 */
export function entityStatusToOpenApi(status: TripStatus): OpenApiTripStatus {
  const mapping: Record<TripStatus, OpenApiTripStatus> = {
    [TripStatus.PENDING]: 'pending',
    [TripStatus.SEARCHING]: 'searching',
    [TripStatus.ACCEPTED]: 'accepted',
    [TripStatus.ARRIVED]: 'arrived',
    [TripStatus.ONBOARD]: 'onboard',
    [TripStatus.IN_TRIP]: 'in_trip',
    [TripStatus.COMPLETED]: 'completed',
    [TripStatus.CANCELLED]: 'cancelled',
    [TripStatus.DISPUTED]: 'disputed',
    [TripStatus.SOS]: 'sos',
  };

  return mapping[status];
}

/**
 * Maps OpenAPI status (lowercase) to Entity TripStatus (UPPERCASE)
 */
export function openApiStatusToEntity(status: OpenApiTripStatus): TripStatus {
  const mapping: Record<OpenApiTripStatus, TripStatus> = {
    pending: TripStatus.PENDING,
    searching: TripStatus.SEARCHING,
    accepted: TripStatus.ACCEPTED,
    arrived: TripStatus.ARRIVED,
    onboard: TripStatus.ONBOARD,
    in_trip: TripStatus.IN_TRIP,
    completed: TripStatus.COMPLETED,
    cancelled: TripStatus.CANCELLED,
    disputed: TripStatus.DISPUTED,
    sos: TripStatus.SOS,
  };

  return mapping[status];
}

/**
 * Validates if a string is a valid OpenAPI trip status
 */
export function isValidOpenApiStatus(status: string): status is OpenApiTripStatus {
  const validStatuses: OpenApiTripStatus[] = [
    'pending',
    'searching',
    'accepted',
    'arrived',
    'onboard',
    'in_trip',
    'completed',
    'cancelled',
    'disputed',
    'sos',
  ];
  return validStatuses.includes(status as OpenApiTripStatus);
}

