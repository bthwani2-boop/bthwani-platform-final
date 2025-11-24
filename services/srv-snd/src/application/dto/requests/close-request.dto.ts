import { IsString, IsUUID, IsOptional, IsNumber, Min } from 'class-validator';
import { SndProofCloseType } from '../../entities/proof-close.entity';

export class CloseRequestDto {
  @IsString()
  close_code: string;

  @IsString()
  recipient_name: string;

  @IsOptional()
  @IsUUID()
  captain_id?: string;

  @IsOptional()
  @IsNumber()
  @Min(0)
  final_price_yer?: number;
}
