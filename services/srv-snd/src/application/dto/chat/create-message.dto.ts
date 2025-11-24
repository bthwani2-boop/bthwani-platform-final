import { IsString, IsUUID, IsOptional, IsBoolean } from 'class-validator';
import { SndChatMessageDirection } from '../../../infrastructure/entities/chat-message.entity';

export class CreateChatMessageDto {
  @IsUUID()
  request_id: string;

  @IsString()
  body: string;

  @IsOptional()
  @IsBoolean()
  is_urgent?: boolean;
}
