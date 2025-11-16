import { Injectable } from '@nestjs/common';
import { InjectRepository, InjectEntityManager } from '@mikro-orm/nestjs';
import { EntityRepository, EntityManager } from '@mikro-orm/core';
import { ChatMessageEntity } from '../entities/chat-message.entity';

@Injectable()
export class ChatMessageRepository {
  constructor(
    @InjectRepository(ChatMessageEntity)
    private readonly repository: EntityRepository<ChatMessageEntity>,
    @InjectEntityManager('default')
    private readonly em: EntityManager,
  ) {}

  async create(message: ChatMessageEntity): Promise<ChatMessageEntity> {
    this.em.persist(message);
    await this.em.flush();
    return message;
  }

  async findOne(id: string): Promise<ChatMessageEntity | null> {
    return this.repository.findOne({ id });
  }

  async findByMatch(
    matchId: string,
    options?: {
      cursor?: string;
      limit?: number;
    },
  ): Promise<ChatMessageEntity[]> {
    const where: Record<string, unknown> = { match_id: matchId };
    if (options?.cursor) {
      where.created_at = { $lt: new Date(options.cursor) };
    }

    return this.repository.find(where, {
      orderBy: { created_at: 'DESC' },
      ...(options?.limit !== undefined && { limit: options.limit }),
    });
  }

  async markAsRead(messageId: string, userId: string): Promise<void> {
    const message = await this.repository.findOne({ id: messageId });
    if (message && message.sender_id !== userId && !message.is_read) {
      message.is_read = true;
      message.read_at = new Date();
      await this.em.flush();
    }
  }
}

