import { Injectable, NotFoundException } from '@nestjs/common';
import { LoggerService } from '@core/services/logger.service';
import { TripRepository } from '../../infrastructure/repositories/trip.repository';
import { TripEntity, TripStatus } from '../../infrastructure/entities/trip.entity';

@Injectable()
export class TripLifecycleManagerService {
  constructor(
    private readonly tripRepository: TripRepository,
    private readonly logger: LoggerService,
  ) {}

  async getTrip(tripId: string): Promise<TripEntity> {
    const trip = await this.tripRepository.findOne(tripId);
    if (!trip) {
      throw new NotFoundException({
        type: 'https://errors.bthwani.com/amn/trip_not_found',
        title: 'Trip Not Found',
        status: 404,
        code: 'AMN-404-TRIP-NOT-FOUND',
        detail: `Trip ${tripId} not found`,
      });
    }
    return trip;
  }

  async listTrips(
    userId: string,
    options?: {
      status?: string;
      cursor?: string;
      limit?: number;
      role?: 'passenger' | 'captain';
    },
  ): Promise<TripEntity[]> {
    const queryOptions: { status?: string; cursor?: string; limit?: number } = {};
    if (options?.status) {
      queryOptions.status = options.status;
    }
    if (options?.cursor) {
      queryOptions.cursor = options.cursor;
    }
    if (options?.limit) {
      queryOptions.limit = options.limit;
    }

    if (options?.role === 'captain') {
      return this.tripRepository.findByCaptain(userId, queryOptions);
    } else {
      return this.tripRepository.findByPassenger(userId, queryOptions);
    }
  }

  async cancelTrip(tripId: string, userId: string, idempotencyKey: string): Promise<TripEntity> {
    const trip = await this.getTrip(tripId);

    // Verify user owns the trip
    if (trip.passenger_id !== userId && trip.captain_id !== userId) {
      throw new NotFoundException({
        type: 'https://errors.bthwani.com/amn/trip_not_found',
        title: 'Trip Not Found',
        status: 404,
        code: 'AMN-404-TRIP-NOT-FOUND',
      });
    }

    // Only allow cancellation if trip hasn't started
    if (trip.status === TripStatus.IN_TRIP || trip.status === TripStatus.COMPLETED) {
      throw new NotFoundException({
        type: 'https://errors.bthwani.com/amn/trip_cannot_be_cancelled',
        title: 'Trip Cannot Be Cancelled',
        status: 400,
        code: 'AMN-400-TRIP-CANNOT-BE-CANCELLED',
        detail: 'Trip cannot be cancelled in current status',
      });
    }

    trip.status = TripStatus.CANCELLED;
    trip.idempotency_key = idempotencyKey;
    await this.tripRepository.update(trip);

    this.logger.log('Trip cancelled', {
      tripId,
      userId,
    });

    return trip;
  }
}

