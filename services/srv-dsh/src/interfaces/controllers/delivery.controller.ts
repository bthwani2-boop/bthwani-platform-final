import {
  Controller,
  Get,
  Post,
  Put,
  Param,
  Body,
  Query,
  UseGuards,
  Request,
  HttpCode,
  HttpStatus
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { DshDeliveryService } from '../../application/services/dsh-delivery.service';
import { CreateDeliveryDto } from '../dto/create-delivery.dto';
import { UpdateDeliveryLocationDto } from '../dto/update-delivery-location.dto';
import { DeliveryStatus } from '../../infrastructure/entities/delivery.entity';

/**
 * Delivery Controller
 *
 * Handles delivery-related HTTP endpoints for the DSH service.
 */
@ApiTags('DSH - Delivery')
@ApiBearerAuth()
@Controller('dsh/delivery')
export class DeliveryController {
  constructor(
    private readonly deliveryService: DshDeliveryService,
  ) {}

  @Post('orders/:orderId')
  @ApiOperation({ summary: 'Create delivery for order' })
  @ApiResponse({ status: 201, description: 'Delivery created successfully' })
  @ApiResponse({ status: 400, description: 'Bad request - delivery already exists' })
  async createDelivery(
    @Param('orderId') orderId: string,
    @Body() createDeliveryDto: CreateDeliveryDto,
  ) {
    const delivery = await this.deliveryService.createDelivery(orderId, createDeliveryDto);
    return {
      success: true,
      data: delivery,
      message: 'Delivery created successfully'
    };
  }

  @Put(':deliveryId/assign/:captainId')
  @ApiOperation({ summary: 'Assign delivery to captain' })
  @ApiResponse({ status: 200, description: 'Delivery assigned successfully' })
  async assignToCaptain(
    @Param('deliveryId') deliveryId: string,
    @Param('captainId') captainId: string,
  ) {
    const delivery = await this.deliveryService.assignToCaptain(deliveryId, captainId);
    return {
      success: true,
      data: delivery,
      message: 'Delivery assigned to captain successfully'
    };
  }

  @Put(':deliveryId/status')
  @ApiOperation({ summary: 'Update delivery status' })
  @ApiResponse({ status: 200, description: 'Delivery status updated successfully' })
  async updateDeliveryStatus(
    @Param('deliveryId') deliveryId: string,
    @Body() body: { status: DeliveryStatus; notes?: string },
    @Request() req: any,
  ) {
    const captainId = req.user?.id; // Assuming user ID from auth
    const delivery = await this.deliveryService.updateDeliveryStatus(
      deliveryId,
      body.status,
      captainId,
      body.notes
    );
    return {
      success: true,
      data: delivery,
      message: 'Delivery status updated successfully'
    };
  }

  @Put(':deliveryId/location')
  @ApiOperation({ summary: 'Update delivery location (GPS)' })
  @ApiResponse({ status: 200, description: 'Location updated successfully' })
  async updateLocation(
    @Param('deliveryId') deliveryId: string,
    @Body() updateLocationDto: UpdateDeliveryLocationDto,
    @Request() req: any,
  ) {
    const captainId = req.user?.id; // Assuming user ID from auth
    const delivery = await this.deliveryService.updateLocation(
      deliveryId,
      captainId,
      updateLocationDto
    );
    return {
      success: true,
      data: delivery,
      message: 'Location updated successfully'
    };
  }

  @Get(':deliveryId')
  @ApiOperation({ summary: 'Get delivery details with events' })
  @ApiResponse({ status: 200, description: 'Delivery details retrieved successfully' })
  async getDeliveryDetails(@Param('deliveryId') deliveryId: string) {
    const result = await this.deliveryService.getDeliveryDetails(deliveryId);
    return {
      success: true,
      data: result,
      message: 'Delivery details retrieved successfully'
    };
  }

  @Get('captain/:captainId')
  @ApiOperation({ summary: 'Get captain deliveries' })
  @ApiResponse({ status: 200, description: 'Captain deliveries retrieved successfully' })
  async getCaptainDeliveries(@Param('captainId') captainId: string) {
    const deliveries = await this.deliveryService.getCaptainDeliveries(captainId);
    return {
      success: true,
      data: deliveries,
      message: 'Captain deliveries retrieved successfully'
    };
  }

  @Get('captain/:captainId/performance')
  @ApiOperation({ summary: 'Get captain performance statistics' })
  @ApiResponse({ status: 200, description: 'Performance statistics retrieved successfully' })
  async getCaptainPerformance(
    @Param('captainId') captainId: string,
    @Query('dateFrom') dateFrom?: string,
    @Query('dateTo') dateTo?: string,
  ) {
    const dateFromParsed = dateFrom ? new Date(dateFrom) : undefined;
    const dateToParsed = dateTo ? new Date(dateTo) : undefined;

    const performance = await this.deliveryService.getCaptainPerformance(
      captainId,
      dateFromParsed,
      dateToParsed
    );
    return {
      success: true,
      data: performance,
      message: 'Captain performance retrieved successfully'
    };
  }

  @Post('calculate-fee')
  @ApiOperation({ summary: 'Calculate delivery fee' })
  @ApiResponse({ status: 200, description: 'Delivery fee calculated successfully' })
  async calculateDeliveryFee(
    @Body() body: {
      pickupLat: number;
      pickupLon: number;
      deliveryLat: number;
      deliveryLon: number;
      distanceKm: number;
    },
  ) {
    const fee = await this.deliveryService.calculateDeliveryFee(
      body.pickupLat,
      body.pickupLon,
      body.deliveryLat,
      body.deliveryLon,
      body.distanceKm
    );
    return {
      success: true,
      data: { fee },
      message: 'Delivery fee calculated successfully'
    };
  }
}
