import { Injectable, NotFoundException } from '@nestjs/common';
import { LoggerService } from '@core/services/logger.service';
import { TripRepository } from '../../infrastructure/repositories/trip.repository';
import { SosEventRepository } from '../../infrastructure/repositories/sos-event.repository';
import { SosEventEntity, SosStatus } from '../../infrastructure/entities/sos-event.entity';
import { TripEntity, TripStatus } from '../../infrastructure/entities/trip.entity';
import { SosDto } from '../../interfaces/dto/passenger/sos.dto';
import { AmnNotificationAdapter } from '@modules/amn/adapters/notifications.adapter';

@Injectable()
export class SosHandlerService {
  constructor(
    private readonly tripRepository: TripRepository,
    private readonly sosEventRepository: SosEventRepository,
    private readonly notificationAdapter: AmnNotificationAdapter,
    private readonly logger: LoggerService,
  ) {}

  async triggerSOS(
    tripId: string,
    userId: string,
    sosDto: SosDto,
  ): Promise<SosEventEntity> {
    // Check idempotency
    const existing = await this.sosEventRepository.findOne(sosDto.idempotency_key);
    if (existing) {
      return existing;
    }

    // Get trip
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

    // Verify user is part of the trip
    if (trip.passenger_id !== userId && trip.captain_id !== userId) {
      throw new NotFoundException({
        type: 'https://errors.bthwani.com/amn/trip_not_found',
        title: 'Trip Not Found',
        status: 404,
        code: 'AMN-404-TRIP-NOT-FOUND',
      });
    }

    // Create SOS event
    const sosEvent = new SosEventEntity();
    sosEvent.trip_id = tripId;
    sosEvent.triggered_by = userId;
    sosEvent.status = SosStatus.ACTIVE;
    if (sosDto.location) {
      sosEvent.location = sosDto.location;
    }
    sosEvent.idempotency_key = sosDto.idempotency_key;

    const savedSosEvent = await this.sosEventRepository.create(sosEvent);

    // Update trip status to SOS
    trip.status = TripStatus.SOS;
    await this.tripRepository.update(trip);

    // Send SOS alerts (non-blocking)
    // Determine city code from trip location (if available in metadata or pickup location)
    const cityCode = (trip.metadata as { city_code?: string })?.city_code || 
                     (sosDto.location as { city?: string })?.city || 
                     undefined;

    if (sosDto.location) {
      await this.notificationAdapter.sendSOSAlert(
        tripId,
        sosDto.location,
        userId,
        cityCode,
      );
    }

    // Notify the other party (passenger if captain triggered, captain if passenger triggered)
    const otherPartyId = trip.passenger_id === userId ? trip.captain_id : trip.passenger_id;
    if (otherPartyId) {
      await this.notificationAdapter.sendTripUpdate(
        otherPartyId,
        tripId,
        'sos',
        'SOS alert triggered in your trip',
      );
    }

    this.logger.log('SOS triggered', {
      sosId: savedSosEvent.id,
      tripId,
      userId,
      cityCode,
    });

    return savedSosEvent;
  }

  async getSOSEvent(sosId: string): Promise<SosEventEntity> {
    const sosEvent = await this.sosEventRepository.findOne(sosId);
    if (!sosEvent) {
      throw new NotFoundException({
        type: 'https://errors.bthwani.com/amn/sos_not_found',
        title: 'SOS Event Not Found',
        status: 404,
        code: 'AMN-404-SOS-NOT-FOUND',
        detail: `SOS event ${sosId} not found`,
      });
    }
    return sosEvent;
  }

  async resolveSOS(sosId: string): Promise<SosEventEntity> {
    const sosEvent = await this.getSOSEvent(sosId);
    sosEvent.status = SosStatus.RESOLVED;
    await this.sosEventRepository.create(sosEvent);

    this.logger.log('SOS resolved', {
      sosId,
    });

    return sosEvent;
  }
}

