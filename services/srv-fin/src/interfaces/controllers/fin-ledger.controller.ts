import { Controller, Post, Get, Body, Param, HttpCode, HttpStatus, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiResponse, ApiParam, ApiQuery } from '@nestjs/swagger';
import { LedgerAccountService } from '../../application/services/ledger-account.service';
import { CreateLedgerAccountDto } from '../dto/create-ledger-account.dto';
import { LedgerAccountResponse, LedgerAccountTreeResponse } from '../dto/ledger-account-response.dto';
import { LedgerAccountType } from '../../domain';

@ApiTags('DASH-FIN')
@Controller('fin/ledger')
@ApiBearerAuth()
export class FinLedgerController {
  constructor(private readonly ledgerAccountService: LedgerAccountService) {}

  private toLedgerAccountResponse(entity: any): LedgerAccountResponse {
    return {
      id: entity.id,
      account_code: entity.code,
      name: entity.name_ar || entity.name_en || '',
      account_type: entity.type,
      parent_id: entity.parent_id,
      balance: 0, // TODO: Calculate balance from journal entries
      created_at: entity.created_at.toISOString(),
      updated_at: entity.updated_at.toISOString(),
    };
  }


  @Post('accounts')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({
    summary: 'Create ledger account',
    operationId: 'fin_create_ledger_account',
  })
  @ApiResponse({ status: 201, description: 'Ledger account created successfully', type: LedgerAccountResponse })
  @ApiResponse({ status: 400, description: 'Error response', schema: { $ref: '#/components/schemas/Problem' } })
  async createLedgerAccount(@Body() dto: CreateLedgerAccountDto): Promise<LedgerAccountResponse> {
    const entity = await this.ledgerAccountService.create({
      code: dto.account_code,
      name_ar: dto.name,
      name_en: dto.name,
      type: dto.account_type as LedgerAccountType,
      parent_id: dto.parent_id,
    });
    return this.toLedgerAccountResponse(entity);
  }

  @Get('accounts')
  @ApiOperation({
    summary: 'List all ledger accounts',
    operationId: 'fin_list_ledger_accounts',
  })
  @ApiQuery({ name: 'cursor', required: false, type: String })
  @ApiQuery({ name: 'limit', required: false, type: Number, default: 20 })
  @ApiResponse({ status: 200, description: 'Ledger accounts list', type: [LedgerAccountResponse] })
  @ApiResponse({ status: 400, description: 'Error response', schema: { $ref: '#/components/schemas/Problem' } })
  async listLedgerAccounts(
    @Query('cursor') cursor?: string,
    @Query('limit') limit?: number,
  ): Promise<LedgerAccountResponse[]> {
    // TODO: Implement cursor-based pagination
    const entities = await this.ledgerAccountService.findAll();
    return entities.map((entity) => this.toLedgerAccountResponse(entity));
  }

  private async buildTree(account: any, allAccounts: any[]): Promise<LedgerAccountTreeResponse> {
    const children = allAccounts.filter((a) => a.parent_id === account.id);
    return {
      id: account.id,
      account_code: account.code,
      name: account.name_ar || account.name_en || '',
      children: children.length > 0 ? await Promise.all(children.map((child) => this.buildTree(child, allAccounts))) : undefined,
    };
  }

  @Get('accounts/tree')
  @ApiOperation({
    summary: 'Get chart of accounts tree',
    operationId: 'fin_get_chart_of_accounts_tree',
  })
  @ApiResponse({ status: 200, description: 'Chart of accounts tree', type: LedgerAccountTreeResponse })
  @ApiResponse({ status: 400, description: 'Error response', schema: { $ref: '#/components/schemas/Problem' } })
  async getChartOfAccountsTree(): Promise<LedgerAccountTreeResponse> {
    const rootAccounts = await this.ledgerAccountService.findTree();
    const allAccounts = await this.ledgerAccountService.findAll();
    
    if (rootAccounts.length === 0) {
      return { id: '', account_code: '', name: '', children: [] };
    }
    
    // Build tree from first root (or combine all roots if needed)
    // For now, return first root with its children
    return this.buildTree(rootAccounts[0], allAccounts);
  }

  @Get('accounts/:id')
  @ApiOperation({
    summary: 'Get ledger account by ID',
    operationId: 'fin_get_ledger_account',
  })
  @ApiParam({ name: 'id', type: 'string' })
  @ApiResponse({ status: 200, description: 'Ledger account found', type: LedgerAccountResponse })
  @ApiResponse({ status: 404, description: 'Ledger account not found', schema: { $ref: '#/components/schemas/Problem' } })
  @ApiResponse({ status: 400, description: 'Error response', schema: { $ref: '#/components/schemas/Problem' } })
  async getLedgerAccount(@Param('id') id: string): Promise<LedgerAccountResponse> {
    const entity = await this.ledgerAccountService.findOne(id);
    return this.toLedgerAccountResponse(entity);
  }
}
