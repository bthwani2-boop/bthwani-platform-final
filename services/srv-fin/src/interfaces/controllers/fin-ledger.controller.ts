import {
  Controller,
  Post,
  Get,
  Body,
  Param,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiResponse } from '@nestjs/swagger';
import { LedgerAccountService } from '../../application/services/ledger-account.service';
import { CreateLedgerAccountDto } from '../dto/create-ledger-account.dto';

@ApiTags('FIN Ledger')
@Controller('fin/ledger')
@ApiBearerAuth()
export class FinLedgerController {
  constructor(private readonly ledgerAccountService: LedgerAccountService) {}

  @Post('accounts')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Create ledger account' })
  @ApiResponse({ status: 201, description: 'Ledger account created' })
  async createLedgerAccount(@Body() dto: CreateLedgerAccountDto) {
    return this.ledgerAccountService.create(dto);
  }

  @Get('accounts')
  @ApiOperation({ summary: 'List all ledger accounts' })
  @ApiResponse({ status: 200, description: 'Ledger accounts list' })
  async listLedgerAccounts() {
    return this.ledgerAccountService.findAll();
  }

  @Get('accounts/tree')
  @ApiOperation({ summary: 'Get chart of accounts tree' })
  @ApiResponse({ status: 200, description: 'Chart of accounts tree' })
  async getChartOfAccountsTree() {
    return this.ledgerAccountService.findTree();
  }

  @Get('accounts/:id')
  @ApiOperation({ summary: 'Get ledger account by ID' })
  @ApiResponse({ status: 200, description: 'Ledger account found' })
  async getLedgerAccount(@Param('id') id: string) {
    return this.ledgerAccountService.findOne(id);
  }
}

