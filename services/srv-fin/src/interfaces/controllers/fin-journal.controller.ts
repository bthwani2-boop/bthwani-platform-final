import {
  Controller,
  Post,
  Get,
  Body,
  Param,
  HttpCode,
  HttpStatus,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiResponse } from '@nestjs/swagger';
import { PostingEngine } from '../../application/services/posting-engine.service';
import { CreateJournalEntryDto } from '../dto/create-journal-entry.dto';
import { JournalEntryRepository } from '../../infrastructure/repositories/journal-entry.repository';
import { JournalEntryStatus } from '../../domain';

@ApiTags('FIN Journal')
@Controller('fin/journal')
@ApiBearerAuth()
export class FinJournalController {
  constructor(
    private readonly postingEngine: PostingEngine,
    private readonly journalEntryRepo: JournalEntryRepository,
  ) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Create journal entry' })
  @ApiResponse({ status: 201, description: 'Journal entry created' })
  @ApiResponse({ status: 400, description: 'Bad request or unbalanced entry' })
  async createJournalEntry(
    @Body() dto: CreateJournalEntryDto,
    // @CurrentUser() user: JwtPayload, // TODO: Add when auth is ready
  ) {
    const userId = 'system'; // TODO: Get from JWT

    const entry = await this.postingEngine.createJournalEntry({
      date: new Date(dto.date),
      source: dto.source,
      source_ref: dto.source_ref,
      description: dto.description,
      lines: dto.lines.map((line) => ({
        ledger_account_id: line.ledger_account_id,
        debit: line.debit,
        credit: line.credit,
        description: line.description,
        dimension_tags: line.dimension_tags,
      })),
      created_by: userId,
    });

    return entry;
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get journal entry by ID' })
  @ApiResponse({ status: 200, description: 'Journal entry found' })
  @ApiResponse({ status: 404, description: 'Journal entry not found' })
  async getJournalEntry(@Param('id') id: string) {
    const entry = await this.journalEntryRepo.findOne(
      { id },
      { populate: ['lines'] },
    );

    if (!entry) {
      throw new Error('Journal entry not found');
    }

    return entry;
  }

  @Post(':id/post')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Post journal entry' })
  @ApiResponse({ status: 200, description: 'Journal entry posted' })
  async postJournalEntry(
    @Param('id') id: string,
    // @CurrentUser() user: JwtPayload,
  ) {
    const userId = 'system'; // TODO: Get from JWT

    return this.postingEngine.postJournalEntry(id, userId);
  }

  @Post(':id/reverse')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Reverse journal entry' })
  @ApiResponse({ status: 200, description: 'Journal entry reversed' })
  async reverseJournalEntry(
    @Param('id') id: string,
    // @CurrentUser() user: JwtPayload,
  ) {
    const userId = 'system'; // TODO: Get from JWT

    return this.postingEngine.reverseJournalEntry(id, userId);
  }
}

