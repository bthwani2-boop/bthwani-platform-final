import { Injectable, NotFoundException } from '@nestjs/common';
import { LoggerService } from '../../../core/services/logger.service';
import { MatchRepository } from '../../infrastructure/repositories/match.repository';
import { ChatMessageRepository } from '../../infrastructure/repositories/chat-message.repository';
import { ChatMessageEntity } from '../../infrastructure/entities/chat-message.entity';
import { CreateMessageDto } from '../../interfaces/dto/chat/create-message.dto';
import * as crypto from 'crypto';

@Injectable()
export class ChatService {
  private readonly encryptionKey: Buffer;

  constructor(
    private readonly matchRepository: MatchRepository,
    private readonly chatMessageRepository: ChatMessageRepository,
    private readonly logger: LoggerService,
  ) {
    // TODO: Get encryption key from environment or key management service
    const keyHex = process.env.VAR_MRF_CHAT_ENCRYPTION_KEY || '0'.repeat(64);
    if (keyHex.length !== 64) {
      throw new Error('Encryption key must be 64 hex characters (32 bytes)');
    }
    this.encryptionKey = Buffer.from(keyHex, 'hex');
  }

  async sendMessage(
    matchId: string,
    userId: string,
    createDto: CreateMessageDto,
  ): Promise<ChatMessageEntity> {
    // Verify match exists and user is part of it
    const match = await this.matchRepository.findOne(matchId);
    if (!match) {
      throw new NotFoundException({
        type: 'https://errors.bthwani.com/mrf/match_not_found',
        title: 'Match Not Found',
        status: 404,
        code: 'MRF-404-MATCH-NOT-FOUND',
        detail: `Match ${matchId} not found`,
      });
    }

    // Encrypt message content
    const encryptedContent = this.encrypt(createDto.content);
    const contentHash = crypto.createHash('sha256').update(createDto.content).digest('hex');

    // Create message
    const message = new ChatMessageEntity();
    message.match_id = matchId;
    message.sender_id = userId;
    message.encrypted_content = encryptedContent;
    message.content_hash = contentHash;

    const savedMessage = await this.chatMessageRepository.create(message);

    this.logger.log('Chat message sent', {
      messageId: savedMessage.id,
      matchId,
      userId,
    });

    return savedMessage;
  }

  async getMessages(
    matchId: string,
    userId: string,
    options?: { cursor?: string; limit?: number },
  ): Promise<ChatMessageEntity[]> {
    // Verify match exists and user is part of it
    const match = await this.matchRepository.findOne(matchId);
    if (!match) {
      throw new NotFoundException({
        type: 'https://app.bthwani.com/mrf/match_not_found',
        title: 'Match Not Found',
        status: 404,
        code: 'MRF-404-MATCH-NOT-FOUND',
      });
    }

    const messages = await this.chatMessageRepository.findByMatch(matchId, options);

    // Decrypt messages for the user
    return messages.map((msg) => {
      try {
        const decrypted = this.decrypt(msg.encrypted_content);
        return { ...msg, decrypted_content: decrypted } as ChatMessageEntity & {
          decrypted_content: string;
        };
      } catch (error) {
        this.logger.error('Error decrypting message', error);
        return msg;
      }
    });
  }

  private encrypt(text: string): string {
    const iv = crypto.randomBytes(16);
    const cipher = crypto.createCipheriv('aes-256-gcm', this.encryptionKey, iv);
    let encrypted = cipher.update(text, 'utf8', 'hex');
    encrypted += cipher.final('hex');
    const authTag = cipher.getAuthTag();
    return `${iv.toString('hex')}:${authTag.toString('hex')}:${encrypted}`;
  }

  private decrypt(encrypted: string): string {
    const parts = encrypted.split(':');
    if (parts.length !== 3) {
      throw new Error('Invalid encrypted format');
    }
    const ivHex = parts[0];
    const authTagHex = parts[1];
    const encryptedText = parts[2];
    if (!ivHex || !authTagHex || !encryptedText) {
      throw new Error('Invalid encrypted format: missing parts');
    }
    const iv = Buffer.from(ivHex, 'hex');
    const authTag = Buffer.from(authTagHex, 'hex');
    const decipher = crypto.createDecipheriv('aes-256-gcm', this.encryptionKey, iv);
    decipher.setAuthTag(authTag);
    let decrypted = decipher.update(encryptedText, 'hex', 'utf8');
    decrypted += decipher.final('utf8');
    return decrypted;
  }
}

