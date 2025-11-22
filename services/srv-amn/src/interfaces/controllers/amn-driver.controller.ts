import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Headers,
  HttpCode,
  HttpStatus,
  UseGuards,
} from '@nestjs/common';
import { CaptainCommandService } from '../../application/services/captain-command.service';
import { TripLifecycleManagerService } from '../../application/services/trip-lifecycle-manager.service';
import { SosHandlerService } from '../../application/services/sos-handler.service';
import { NegotiationService } from '../../application/services/negotiation.service';
import { OfferRepository } from '../../infrastructure/repositories/offer.repository';
import { TripRepository } from '../../infrastructure/repositories/trip.repository';
import { UpdateTripStatusDto } from '../dto/captain/update-trip-status.dto';
import { ConfirmPaymentDto } from '../dto/captain/confirm-payment.dto';
import { CaptainRespondOfferDto } from '../dto/captain/respond-offer.dto';
import { SosDto } from '../dto/passenger/sos.dto';
import { AcceptTripDto } from '../dto/captain/accept-trip.dto';
import { IdParamDto } from '../dto/common/id-param.dto';
import { CurrentUser } from '@core/decorators/current-user.decorator';
import { JwtPayload } from '@core/strategies/jwt.strategy';
import { JwtAuthGuard } from '@core/guards/jwt-auth.guard';
import { IdempotencyGuard } from '@core/guards/idempotency.guard';
import { FemaleCaptainGuard } from '../../core/guards/female-captain.guard';
import { NotFoundException, BadRequestException } from '@nestjs/common';
import { TripEntity, TripStatus } from '../../infrastructure/entities/trip.entity';
import { AmnOfferEntity, OfferStatus } from '../../infrastructure/entities/offer.entity';

@Controller('api/amn/driver')
@UseGuards(JwtAuthGuard, FemaleCaptainGuard)
export class AmnDriverController {
  constructor(
    private readonly captainCommandService: CaptainCommandService,
    private readonly tripLifecycleManager: TripLifecycleManagerService,
    private readonly sosHandler: SosHandlerService,
    private readonly negotiationService: NegotiationService,
    private readonly offerRepository: OfferRepository,
    private readonly tripRepository: TripRepository,
  ) {}

  @Get('trips/:id')
  async getAssignedTrip(
    @Param() params: IdParamDto,
    @CurrentUser() user: JwtPayload,
  ): Promise<unknown> {
    const trip = await this.tripRepository.findOne(params.id);
    if (!trip || trip.captain_id !== user.sub) {
      throw new NotFoundException({
        type: 'https://errors.bthwani.com/amn/trip_not_found',
        title: 'Trip Not Found',
        status: 404,
        code: 'AMN-404-TRIP-NOT-FOUND',
        detail: `Trip ${params.id} not found`,
      });
    }
    return trip;
  }

  @Post('trips/:id/accept')
  @UseGuards(IdempotencyGuard)
  @HttpCode(HttpStatus.OK)
  async acceptAssignedTrip(
    @Param() params: IdParamDto,
    @Body() acceptDto: AcceptTripDto,
    @Headers('idempotency-key') idempotencyKey: string,
    @CurrentUser() user: JwtPayload,
  ): Promise<unknown> {
    const trip = await this.tripRepository.findOne(params.id);
    if (!trip) {
      throw new NotFoundException({
        type: 'https://errors.bthwani.com/amn/trip_not_found',
        title: 'Trip Not Found',
        status: 404,
        code: 'AMN-404-TRIP-NOT-FOUND',
      });
    }

    if (trip.status !== TripStatus.PENDING && trip.status !== TripStatus.SEARCHING) {
      throw new BadRequestException({
        type: 'https://errors.bthwani.com/amn/trip_not_available',
        title: 'Trip Not Available',
        status: 400,
        code: 'AMN-400-TRIP-NOT-AVAILABLE',
        detail: 'Trip is no longer available for assignment',
      });
    }

    trip.captain_id = user.sub;
    trip.status = TripStatus.ACCEPTED;
    trip.idempotency_key = idempotencyKey;
    await this.tripRepository.update(trip);

    return trip;
  }

  @Post('trips/:id/status')
  @UseGuards(IdempotencyGuard)
  @HttpCode(HttpStatus.OK)
  async updateTripStatus(
    @Param() params: IdParamDto,
    @Body() updateDto: UpdateTripStatusDto,
    @CurrentUser() user: JwtPayload,
  ): Promise<unknown> {
    return this.captainCommandService.updateTripStatus(user.sub, params.id, updateDto);
  }

  @Post('trips/:id/payment-confirm')
  @UseGuards(IdempotencyGuard)
  @HttpCode(HttpStatus.OK)
  async confirmPayment(
    @Param() params: IdParamDto,
    @Body() confirmDto: ConfirmPaymentDto,
    @Headers('idempotency-key') idempotencyKey: string,
    @CurrentUser() user: JwtPayload,
  ): Promise<unknown> {
    const trip = await this.tripRepository.findOne(params.id);
    if (!trip || trip.captain_id !== user.sub) {
      throw new NotFoundException({
        type: 'https://errors.bthwani.com/amn/trip_not_found',
        title: 'Trip Not Found',
        status: 404,
        code: 'AMN-404-TRIP-NOT-FOUND',
      });
    }

    if (trip.status !== TripStatus.COMPLETED) {
      throw new BadRequestException({
        type: 'https://errors.bthwani.com/amn/trip_not_completed',
        title: 'Trip Not Completed',
        status: 400,
        code: 'AMN-400-TRIP-NOT-COMPLETED',
        detail: 'Trip must be completed before confirming payment',
      });
    }

    // Update payment status
    trip.metadata = {
      ...trip.metadata,
      payment_confirmed: true,
      payment_method: confirmDto.payment_method,
      payment_confirmed_at: new Date().toISOString(),
      amount_received: confirmDto.amount_received,
      payment_notes: confirmDto.notes,
    };
    trip.idempotency_key = idempotencyKey;
    await this.tripRepository.update(trip);

    return trip;
  }

  @Post('trips/:id/sos')
  @UseGuards(IdempotencyGuard)
  @HttpCode(HttpStatus.CREATED)
  async triggerSOS(
    @Param() params: IdParamDto,
    @Body() sosDto: SosDto,
    @CurrentUser() user: JwtPayload,
  ): Promise<unknown> {
    return this.sosHandler.triggerSOS(params.id, user.sub, sosDto);
  }

  @Post('trips/:id/offers/:offer_id/respond')
  @UseGuards(IdempotencyGuard)
  @HttpCode(HttpStatus.OK)
  async respondToOffer(
    @Param('id') tripId: string,
    @Param('offer_id') offerId: string,
    @Body() respondDto: CaptainRespondOfferDto,
    @Headers('idempotency-key') idempotencyKey: string,
    @CurrentUser() user: JwtPayload,
  ): Promise<unknown> {
    const trip = await this.tripRepository.findOne(tripId);
    if (!trip) {
      throw new NotFoundException({
        type: 'https://errors.bthwani.com/amn/trip_not_found',
        title: 'Trip Not Found',
        status: 404,
        code: 'AMN-404-TRIP-NOT-FOUND',
      });
    }

    const offer = await this.offerRepository.findOne(offerId);
    if (!offer || offer.trip_id !== tripId) {
      throw new NotFoundException({
        type: 'https://errors.bthwani.com/amn/offer_not_found',
        title: 'Offer Not Found',
        status: 404,
        code: 'AMN-404-OFFER-NOT-FOUND',
      });
    }

    return this.captainCommandService.acceptOffer(user.sub, offerId, {
      ...respondDto,
      idempotency_key: idempotencyKey,
    });
  }
}

