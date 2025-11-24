// Example: How to use encryption in a chat service
// This shows how to integrate encryption with database entities

import { Injectable } from '@nestjs/common';
import { EncryptionService } from './encryption.service';
import { Encrypt, encryptEntityFields, decryptEntityFields } from '../decorators/encrypt.decorator';
import { safeLogger } from '../logging/safeLogger';

// Example entity with encrypted fields
export class ChatMessage {
  id: string;
  sender_id: string;
  receiver_id: string;

  @Encrypt({ serviceCode: 'snd', tableName: 'chat_messages' })
  content: string;

  @Encrypt({ serviceCode: 'snd', tableName: 'chat_messages' })
  metadata?: string;

  created_at: Date;
  updated_at: Date;
}

@Injectable()
export class ChatEncryptionExampleService {
  constructor(private readonly encryptionService: EncryptionService) {}

  /**
   * Save a chat message with encrypted content
   */
  async saveMessage(message: Omit<ChatMessage, 'id' | 'created_at' | 'updated_at'>): Promise<ChatMessage> {
    const correlationId = require('crypto').randomUUID();

    safeLogger.logOperation('Saving encrypted chat message', {
      correlation_id: correlationId,
      service: 'CHAT_ENCRYPTION'
    }, {
      sender_id: message.sender_id,
      receiver_id: message.receiver_id
    });

    try {
      // Create entity instance
      const entity = new ChatMessage();
      Object.assign(entity, message);
      entity.id = require('crypto').randomUUID();
      entity.created_at = new Date();
      entity.updated_at = new Date();

      // Encrypt sensitive fields before saving
      const encryptedEntity = await encryptEntityFields(entity, this.encryptionService, 'snd');

      // Save to database (simulated)
      await this.saveToDatabase(encryptedEntity);

      safeLogger.info('Chat message saved with encryption', {
        correlation_id: correlationId,
        service: 'CHAT_ENCRYPTION'
      }, {
        message_id: entity.id
      });

      return entity;
    } catch (error) {
      safeLogger.error('Failed to save encrypted chat message', error, {
        correlation_id: correlationId,
        service: 'CHAT_ENCRYPTION'
      }, {
        sender_id: message.sender_id,
        receiver_id: message.receiver_id
      });
      throw error;
    }
  }

  /**
   * Retrieve and decrypt a chat message
   */
  async getMessage(messageId: string): Promise<ChatMessage | null> {
    const correlationId = require('crypto').randomUUID();

    safeLogger.logOperation('Retrieving encrypted chat message', {
      correlation_id: correlationId,
      service: 'CHAT_ENCRYPTION'
    }, {
      message_id: messageId
    });

    try {
      // Retrieve from database (simulated)
      const encryptedEntity = await this.getFromDatabase(messageId);

      if (!encryptedEntity) {
        return null;
      }

      // Decrypt sensitive fields after retrieval
      const decryptedEntity = await decryptEntityFields(encryptedEntity, this.encryptionService, 'snd');

      safeLogger.info('Chat message retrieved and decrypted', {
        correlation_id: correlationId,
        service: 'CHAT_ENCRYPTION'
      }, {
        message_id: messageId
      });

      return decryptedEntity;
    } catch (error) {
      safeLogger.error('Failed to retrieve encrypted chat message', error, {
        correlation_id: correlationId,
        service: 'CHAT_ENCRYPTION'
      }, {
        message_id: messageId
      });
      throw error;
    }
  }

  /**
   * Bulk encrypt existing messages (for migration)
   */
  async migrateExistingMessages(): Promise<void> {
    const correlationId = require('crypto').randomUUID();

    safeLogger.logOperation('Starting bulk encryption migration', {
      correlation_id: correlationId,
      service: 'CHAT_ENCRYPTION',
      operation_type: 'bulk_migration'
    });

    try {
      const messages = await this.getUnencryptedMessages();
      let processed = 0;

      for (const message of messages) {
        const entity = new ChatMessage();
        Object.assign(entity, message);

        // Encrypt and update
        const encryptedEntity = await encryptEntityFields(entity, this.encryptionService, 'snd');
        await this.updateInDatabase(encryptedEntity);

        processed++;
      }

      safeLogger.info('Bulk encryption migration completed', {
        correlation_id: correlationId,
        service: 'CHAT_ENCRYPTION',
        operation_type: 'bulk_migration'
      }, {
        processed_count: processed
      });
    } catch (error) {
      safeLogger.error('Bulk encryption migration failed', error, {
        correlation_id: correlationId,
        service: 'CHAT_ENCRYPTION',
        operation_type: 'bulk_migration'
      });
      throw error;
    }
  }

  // Simulated database operations
  private async saveToDatabase(entity: ChatMessage): Promise<void> {
    // In real implementation, save to actual database
    console.log('Saving to database:', entity);
  }

  private async getFromDatabase(messageId: string): Promise<ChatMessage | null> {
    // In real implementation, retrieve from actual database
    return null;
  }

  private async getUnencryptedMessages(): Promise<ChatMessage[]> {
    // In real implementation, find messages that need encryption
    return [];
  }

  private async updateInDatabase(entity: ChatMessage): Promise<void> {
    // In real implementation, update in actual database
    console.log('Updating in database:', entity);
  }
}

// Example usage in a controller
/*
import { Controller, Post, Body, Get, Param } from '@nestjs/common';
import { ChatEncryptionExampleService } from './chat-encryption-example.service';

@Controller('chat')
export class ChatController {
  constructor(private readonly chatService: ChatEncryptionExampleService) {}

  @Post('messages')
  async sendMessage(@Body() body: { senderId: string; receiverId: string; content: string }) {
    return await this.chatService.saveMessage(body);
  }

  @Get('messages/:id')
  async getMessage(@Param('id') id: string) {
    return await this.chatService.getMessage(id);
  }

  @Post('migrate')
  async migrateMessages() {
    await this.chatService.migrateExistingMessages();
    return { success: true, message: 'Migration completed' };
  }
}
*/
