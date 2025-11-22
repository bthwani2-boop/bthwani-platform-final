import { Controller, Post, Get, Body, Param, HttpCode, HttpStatus, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiResponse, ApiParam, ApiQuery } from '@nestjs/swagger';
import { PartyService } from '../../application/services/party.service';
import { CreatePartyDto } from '../dto/create-party.dto';
import { PartyResponse } from '../dto/party-response.dto';
import { PartyType } from '../../domain';

@ApiTags('DASH-FIN')
@Controller('fin/parties')
@ApiBearerAuth()
export class FinPartyController {
  constructor(private readonly partyService: PartyService) {}

  private toPartyResponse(entity: any): PartyResponse {
    return {
      id: entity.id,
      party_code: entity.external_ref || '',
      name: entity.name,
      party_type: entity.type,
      contact_info: entity.contact_info,
      created_at: entity.created_at.toISOString(),
      updated_at: entity.updated_at.toISOString(),
    };
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({
    summary: 'Create party',
    operationId: 'fin_create_party',
  })
  @ApiResponse({ status: 201, description: 'Party created successfully', type: PartyResponse })
  @ApiResponse({ status: 400, description: 'Error response', schema: { $ref: '#/components/schemas/Problem' } })
  async createParty(@Body() dto: CreatePartyDto): Promise<PartyResponse> {
    const entity = await this.partyService.create({
      type: dto.party_type as PartyType,
      name: dto.name,
      external_ref: dto.party_code,
      contact_info: dto.contact_info as any,
    });
    return this.toPartyResponse(entity);
  }

  @Get()
  @ApiOperation({
    summary: 'List parties',
    operationId: 'fin_list_parties',
  })
  @ApiQuery({ name: 'cursor', required: false, type: String })
  @ApiQuery({ name: 'limit', required: false, type: Number, default: 20 })
  @ApiResponse({ status: 200, description: 'Parties list', type: [PartyResponse] })
  @ApiResponse({ status: 400, description: 'Error response', schema: { $ref: '#/components/schemas/Problem' } })
  async listParties(
    @Query('cursor') cursor?: string,
    @Query('limit') limit?: number,
  ): Promise<PartyResponse[]> {
    // TODO: Implement cursor-based pagination
    const entities = await this.partyService.search('');
    return entities.map((entity) => this.toPartyResponse(entity));
  }

  @Get(':id')
  @ApiOperation({
    summary: 'Get party by ID',
    operationId: 'fin_get_party',
  })
  @ApiParam({ name: 'id', type: 'string' })
  @ApiResponse({ status: 200, description: 'Party found', type: PartyResponse })
  @ApiResponse({ status: 404, description: 'Party not found', schema: { $ref: '#/components/schemas/Problem' } })
  @ApiResponse({ status: 400, description: 'Error response', schema: { $ref: '#/components/schemas/Problem' } })
  async getParty(@Param('id') id: string): Promise<PartyResponse> {
    const entity = await this.partyService.findOne(id);
    return this.toPartyResponse(entity);
  }
}
