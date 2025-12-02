import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  Request,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../../infrastructure/guards/jwt-auth.guard';
import { PartnerPrivateLedgerService } from '../../../application/services/partner-private-ledger.service';
import {
  CreateEntryDto,
  UpdateEntryDto,
  AddPaymentDto,
} from '../dto/partner-ledger.dto';

@ApiTags('Partner Private Ledger')
@Controller('api/dls/partner/ledger')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class DshPartnerLedgerController {
  constructor(private readonly ledgerService: PartnerPrivateLedgerService) {}

  @Get('stats')
  @ApiOperation({ summary: 'Get quick ledger statistics' })
  @ApiResponse({ status: 200, description: 'Quick stats for dashboard' })
  async getQuickStats(@Request() req): Promise<any> {
    return this.ledgerService.getQuickStats(req.user.partnerId);
  }

  @Get('balance')
  @ApiOperation({ summary: 'Get ledger balance summary' })
  @ApiResponse({ status: 200, description: 'Balance summary (receivables, payables, etc.)' })
  async getBalanceSummary(@Request() req): Promise<any> {
    return this.ledgerService.getBalanceSummary(req.user.partnerId);
  }

  @Get('entries')
  @ApiQuery({ name: 'storeId', required: false })
  @ApiQuery({ name: 'type', required: false })
  @ApiQuery({ name: 'status', required: false })
  @ApiQuery({ name: 'tags', required: false, type: [String] })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'offset', required: false, type: Number })
  @ApiOperation({ summary: 'Get ledger entries with filters' })
  @ApiResponse({ status: 200, description: 'List of ledger entries' })
  async getEntries(
    @Request() req,
    @Query() query: any,
  ): Promise<any[]> {
    const filters = {
      storeId: query.storeId,
      type: query.type,
      status: query.status,
      tags: query.tags ? query.tags.split(',') : undefined,
      limit: query.limit ? parseInt(query.limit) : 50,
      offset: query.offset ? parseInt(query.offset) : 0,
    };

    return this.ledgerService.getEntries(req.user.partnerId, filters);
  }

  @Post('entries')
  @ApiOperation({ summary: 'Create new ledger entry' })
  @ApiResponse({ status: 201, description: 'Created ledger entry' })
  async createEntry(
    @Request() req,
    @Body() createDto: CreateEntryDto,
  ): Promise<any> {
    return this.ledgerService.createEntry(req.user.partnerId, req.user.id, createDto);
  }

  @Put('entries/:entryId')
  @ApiOperation({ summary: 'Update ledger entry' })
  @ApiResponse({ status: 200, description: 'Updated ledger entry' })
  async updateEntry(
    @Request() req,
    @Param('entryId') entryId: string,
    @Body() updateDto: UpdateEntryDto,
  ): Promise<any> {
    return this.ledgerService.updateEntry(req.user.partnerId, entryId, req.user.id, updateDto);
  }

  @Delete('entries/:entryId')
  @ApiOperation({ summary: 'Delete ledger entry' })
  @ApiResponse({ status: 200 })
  async deleteEntry(
    @Request() req,
    @Param('entryId') entryId: string,
  ): Promise<void> {
    return this.ledgerService.deleteEntry(req.user.partnerId, entryId);
  }

  @Post('entries/:entryId/payments')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Add payment to ledger entry' })
  @ApiResponse({ status: 200, description: 'Updated entry with payment' })
  async addPayment(
    @Request() req,
    @Param('entryId') entryId: string,
    @Body() paymentDto: AddPaymentDto,
  ): Promise<any> {
    return this.ledgerService.addPayment(req.user.partnerId, entryId, req.user.id, paymentDto);
  }

  // Yemen-specific convenience endpoints
  @Get('customer-debts')
  @ApiOperation({ summary: 'Get customer debts (Yemen-specific)' })
  @ApiResponse({ status: 200, description: 'List of customer receivables' })
  async getCustomerDebts(@Request() req): Promise<any[]> {
    return this.ledgerService.getCustomerDebts(req.user.partnerId);
  }

  @Get('supplier-debts')
  @ApiOperation({ summary: 'Get supplier debts (Yemen-specific)' })
  @ApiResponse({ status: 200, description: 'List of supplier payables' })
  async getSupplierDebts(@Request() req): Promise<any[]> {
    return this.ledgerService.getSupplierDebts(req.user.partnerId);
  }

  @Get('rent-utilities')
  @ApiOperation({ summary: 'Get rent and utilities expenses (Yemen-specific)' })
  @ApiResponse({ status: 200, description: 'List of rent and utility entries' })
  async getRentAndUtilities(@Request() req): Promise<any[]> {
    return this.ledgerService.getRentAndUtilities(req.user.partnerId);
  }

  @Get('salaries')
  @ApiOperation({ summary: 'Get salary payments (Yemen-specific)' })
  @ApiResponse({ status: 200, description: 'List of salary entries' })
  async getSalaryPayments(@Request() req): Promise<any[]> {
    return this.ledgerService.getSalaryPayments(req.user.partnerId);
  }

  @Get('overdue')
  @ApiQuery({ name: 'days', required: false, type: Number })
  @ApiOperation({ summary: 'Get overdue entries' })
  @ApiResponse({ status: 200, description: 'List of overdue entries' })
  async getOverdueEntries(
    @Request() req,
    @Query('days') days?: number,
  ): Promise<any[]> {
    return this.ledgerService.getOverdueEntries(req.user.partnerId, days || 30);
  }

  @Get('monthly-summary/:year/:month')
  @ApiOperation({ summary: 'Get monthly summary' })
  @ApiResponse({ status: 200, description: 'Monthly expenses and income summary' })
  async getMonthlySummary(
    @Request() req,
    @Param('year') year: string,
    @Param('month') month: string,
  ): Promise<any> {
    return this.ledgerService.getMonthlySummary(
      req.user.partnerId,
      parseInt(year),
      parseInt(month),
    );
  }
}
