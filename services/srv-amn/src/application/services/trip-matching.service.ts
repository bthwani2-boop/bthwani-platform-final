import { Injectable, NotFoundException } from '@nestjs/common';
import { LoggerService } from '../../../core/services/logger.service';
import { TripRepository } from '../../infrastructure/repositories/trip.repository';
import { OfferRepository } from '../../infrastructure/repositories/offer.repository';
import { CaptainAvailabilityRepository } from '../../infrastructure/repositories/captain-availability.repository';
import { TripEntity } from '../../infrastructure/entities/trip.entity';
import { AmnOfferEntity, OfferStatus } from '../../infrastructure/entities/offer.entity';

@Injectable()
export class TripMatchingService {
  constructor(
    private readonly tripRepository: TripRepository,
    private readonly offerRepository: OfferRepository,
    private readonly captainAvailabilityRepository: CaptainAvailabilityRepository,
    private readonly logger: LoggerService,
  ) {}

  async findAvailableCaptains(tripId: string): Promise<string[]> {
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

    // Get available captains
    const availableCaptains = await this.captainAvailabilityRepository.findAvailableCaptains();

    // Filter out captains who already have pending offers for this trip
    const existingOffers = await this.offerRepository.findByTrip(tripId);
    const captainIdsWithOffers = new Set(
      existingOffers.filter((o) => o.status === OfferStatus.PENDING).map((o) => o.captain_id),
    );

    const availableCaptainIds = availableCaptains
      .map((c) => c.captain_id)
      .filter((id) => !captainIdsWithOffers.has(id));

    this.logger.log('Found available captains', {
      tripId,
      availableCount: availableCaptainIds.length,
    });

    return availableCaptainIds;
  }

  async createOfferForCaptains(
    tripId: string,
    captainIds: string[],
    idempotencyKey: string,
  ): Promise<AmnOfferEntity[]> {
    const offers: AmnOfferEntity[] = [];

    for (const captainId of captainIds) {
      const offer = new AmnOfferEntity();
      offer.trip_id = tripId;
      offer.captain_id = captainId;
      offer.status = OfferStatus.PENDING;
      offer.idempotency_key = `${idempotencyKey}-${captainId}`;

      const savedOffer = await this.offerRepository.create(offer);
      offers.push(savedOffer);
    }

    this.logger.log('Created offers for captains', {
      tripId,
      offerCount: offers.length,
    });

    return offers;
  }
}

