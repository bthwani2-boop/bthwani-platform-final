import {
  Controller,
  Post,
  Get,
  Body,
  Param,
  HttpCode,
  HttpStatus,
  Query,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiResponse } from '@nestjs/swagger';
import { PartyService } from '../../application/services/party.service';
import { CreatePartyDto } from '../dto/create-party.dto';
import { PartyType } from '../../domain';

@ApiTags('FIN Party')
@Controller('fin/parties')
@ApiBearerAuth()
export class FinPartyController {
  constructor(private readonly partyService: PartyService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Create party' })
  @ApiResponse({ status: 201, description: 'Party created' })
  async createParty(@Body() dto: CreatePartyDto) {
    return this.partyService.create(dto);
  }

  @Get()
  @ApiOperation({ summary: 'List parties' })
  @ApiResponse({ status: 200, description: 'Parties list' })
  async listParties(@Query('type') type?: PartyType) {
    if (type) {
      return this.partyService.findByType(type);
    }
    return this.partyService.search('');
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get party by ID' })
  @ApiResponse({ status: 200, description: 'Party found' })
  async getParty(@Param('id') id: string) {
    return this.partyService.findOne(id);
  }
}

