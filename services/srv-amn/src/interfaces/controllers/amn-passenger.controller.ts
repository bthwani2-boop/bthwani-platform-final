import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Query,
  Headers,
  HttpCode,
  HttpStatus,
  UseGuards,
} from '@nestjs/common';
import { PassengerCommandService } from '../../application/services/passenger-command.service';
import { TripLifecycleManagerService } from '../../application/services/trip-lifecycle-manager.service';
import { SosHandlerService } from '../../application/services/sos-handler.service';
import { CreateQuoteDto } from '../dto/passenger/create-quote.dto';
import { CreateTripDto } from '../dto/passenger/create-trip.dto';
import { ListTripsDto } from '../dto/passenger/list-trips.dto';
import { SosDto } from '../dto/passenger/sos.dto';
import { IdParamDto } from '../dto/common/id-param.dto';
import { CurrentUser } from '../../../core/decorators/current-user.decorator';
import { JwtPayload } from '../../../core/strategies/jwt.strategy';
import { JwtAuthGuard } from '../../../core/guards/jwt-auth.guard';
import { IdempotencyGuard } from '../../../core/guards/idempotency.guard';

@Controller('api/amn')
export class AmnPassengerController {
  constructor(
    private readonly passengerCommandService: PassengerCommandService,
    private readonly tripLifecycleManager: TripLifecycleManagerService,
    private readonly sosHandler: SosHandlerService,
  ) {}

  @Post('quotes')
  @UseGuards(JwtAuthGuard, IdempotencyGuard)
  @HttpCode(HttpStatus.CREATED)
  async createQuote(
    @Body() createDto: CreateQuoteDto,
    @CurrentUser() user: JwtPayload,
  ): Promise<unknown> {
    return this.passengerCommandService.createQuote(user.sub, createDto);
  }

  @Get('quotes/:id')
  @UseGuards(JwtAuthGuard)
  async getQuote(
    @Param() params: IdParamDto,
    @CurrentUser() user: JwtPayload,
  ): Promise<unknown> {
    // TODO: Implement quote query service
    return { id: params.id, message: 'Quote query not implemented yet' };
  }

  @Post('trips')
  @UseGuards(JwtAuthGuard, IdempotencyGuard)
  @HttpCode(HttpStatus.CREATED)
  async createTrip(
    @Body() createDto: CreateTripDto,
    @CurrentUser() user: JwtPayload,
  ): Promise<unknown> {
    return this.passengerCommandService.createTrip(user.sub, createDto);
  }

  @Get('trips/:id')
  @UseGuards(JwtAuthGuard)
  async getTrip(
    @Param() params: IdParamDto,
    @CurrentUser() user: JwtPayload,
  ): Promise<unknown> {
    return this.tripLifecycleManager.getTrip(params.id);
  }

  @Get('trips')
  @UseGuards(JwtAuthGuard)
  async listTrips(
    @Query() query: ListTripsDto,
    @CurrentUser() user: JwtPayload,
  ): Promise<unknown> {
    return this.tripLifecycleManager.listTrips(user.sub, {
      status: query.status,
      cursor: query.cursor,
      limit: query.limit,
      role: 'passenger',
    });
  }

  @Post('trips/:id/sos')
  @UseGuards(JwtAuthGuard, IdempotencyGuard)
  @HttpCode(HttpStatus.CREATED)
  async triggerSOS(
    @Param() params: IdParamDto,
    @Body() sosDto: SosDto,
    @CurrentUser() user: JwtPayload,
  ): Promise<unknown> {
    return this.sosHandler.triggerSOS(params.id, user.sub, sosDto);
  }
}

