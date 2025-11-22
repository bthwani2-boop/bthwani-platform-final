import {
  Controller,
  Post,
  Get,
  Body,
  Param,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiResponse, ApiParam } from '@nestjs/swagger';
import { PostingEngine } from '../../application/services/posting-engine.service';
import { CreateJournalEntryDto } from '../dto/create-journal-entry.dto';
import { JournalEntryResponse, JournalLineResponse } from '../dto/journal-entry-response.dto';
import { JournalEntryRepository } from '../../infrastructure/repositories/journal-entry.repository';
import { NotFoundException } from '@nestjs/common';

@ApiTags('DASH-FIN')
@Controller('fin/journal')
@ApiBearerAuth()
export class FinJournalController {
  constructor(
    private readonly postingEngine: PostingEngine,
    private readonly journalEntryRepo: JournalEntryRepository,
  ) {}

  private toJournalLineResponse(entity: any): JournalLineResponse {
    return {
      id: entity.id,
      account_id: entity.ledger_account_id,
      debit: Number(entity.debit),
      credit: Number(entity.credit),
      description: entity.description,
    };
  }

  private toJournalEntryResponse(entity: any): JournalEntryResponse {
    return {
      id: entity.id,
      entry_date: entity.date.toISOString().split('T')[0],
      description: entity.description,
      source: entity.source,
      status: entity.status,
      lines: entity.lines?.map((line: any) => this.toJournalLineResponse(line)) || [],
      created_at: entity.created_at.toISOString(),
      updated_at: entity.updated_at.toISOString(),
    };
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({
    summary: 'Create journal entry',
    operationId: 'fin_create_journal_entry',
  })
  @ApiResponse({ status: 201, description: 'Journal entry created successfully', type: JournalEntryResponse })
  @ApiResponse({ status: 400, description: 'Error response', schema: { $ref: '#/components/schemas/Problem' } })
  async createJournalEntry(
    @Body() dto: CreateJournalEntryDto,
  ): Promise<JournalEntryResponse> {
    const userId = 'system'; // TODO: Get from JWT

    const entry = await this.postingEngine.createJournalEntry({
      date: new Date(dto.entry_date),
      source: dto.source as any,
      source_ref: undefined,
      description: dto.description,
      lines: dto.lines.map((line) => ({
        ledger_account_id: line.account_id,
        debit: line.debit,
        credit: line.credit,
        description: line.description,
        dimension_tags: undefined,
      })),
      created_by: userId,
    });

    // Reload with lines populated
    const populated = await this.journalEntryRepo.findOne({ id: entry.id }, { populate: ['lines'] });
    return this.toJournalEntryResponse(populated || entry);
  }

  @Get(':id')
  @ApiOperation({
    summary: 'Get journal entry by ID',
    operationId: 'fin_get_journal_entry',
  })
  @ApiParam({ name: 'id', type: 'string' })
  @ApiResponse({ status: 200, description: 'Journal entry found', type: JournalEntryResponse })
  @ApiResponse({ status: 404, description: 'Journal entry not found', schema: { $ref: '#/components/schemas/Problem' } })
  @ApiResponse({ status: 400, description: 'Error response', schema: { $ref: '#/components/schemas/Problem' } })
  async getJournalEntry(@Param('id') id: string): Promise<JournalEntryResponse> {
    const entry = await this.journalEntryRepo.findOne({ id }, { populate: ['lines'] });

    if (!entry) {
      throw new NotFoundException('Journal entry not found');
    }

    return this.toJournalEntryResponse(entry);
  }

  @Post(':id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Post journal entry',
    operationId: 'fin_post_journal_entry',
  })
  @ApiParam({ name: 'id', type: 'string' })
  @ApiResponse({ status: 200, description: 'Journal entry posted successfully', type: JournalEntryResponse })
  @ApiResponse({ status: 400, description: 'Error response', schema: { $ref: '#/components/schemas/Problem' } })
  async postJournalEntry(
    @Param('id') id: string,
  ): Promise<JournalEntryResponse> {
    const userId = 'system'; // TODO: Get from JWT

    const entry = await this.postingEngine.postJournalEntry(id, userId);
    const populated = await this.journalEntryRepo.findOne({ id: entry.id }, { populate: ['lines'] });
    return this.toJournalEntryResponse(populated || entry);
  }

  @Post(':id/reverse')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Reverse journal entry',
    operationId: 'fin_reverse_journal_entry',
  })
  @ApiParam({ name: 'id', type: 'string' })
  @ApiResponse({ status: 200, description: 'Journal entry reversed successfully', type: JournalEntryResponse })
  @ApiResponse({ status: 400, description: 'Error response', schema: { $ref: '#/components/schemas/Problem' } })
  async reverseJournalEntry(
    @Param('id') id: string,
  ): Promise<JournalEntryResponse> {
    const userId = 'system'; // TODO: Get from JWT

    const entry = await this.postingEngine.reverseJournalEntry(id, userId);
    const populated = await this.journalEntryRepo.findOne({ id: entry.id }, { populate: ['lines'] });
    return this.toJournalEntryResponse(populated || entry);
  }
}
