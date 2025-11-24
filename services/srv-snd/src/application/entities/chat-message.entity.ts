import { Entity, PrimaryKey, Property, Enum } from '@mikro-orm/core';

export enum SndChatMessageDirection {
  INBOUND = 'inbound',
  OUTBOUND = 'outbound',
}

/**
 * SND Chat Message Entity
 */
@Entity({ tableName: 'snd_chat_messages' })
export class SndChatMessageEntity {
  @PrimaryKey({ type: 'uuid' })
  id: string;

  @Property({ type: 'uuid' })
  request_id: string;

  @Property({ type: 'uuid' })
  sender_id: string;

  @Enum({ items: () => SndChatMessageDirection })
  direction: SndChatMessageDirection;

  @Property({ type: 'text' })
  body: string;

  @Property({ default: false })
  is_urgent: boolean = false;

  @Property({ type: 'json', nullable: true })
  attachments?: any[] | null;

  // Audit timestamps
  @Property()
  created_at: Date = new Date();

  constructor(
    request_id: string,
    sender_id: string,
    direction: SndChatMessageDirection,
    body: string,
  ) {
    this.request_id = request_id;
    this.sender_id = sender_id;
    this.direction = direction;
    this.body = body;
  }
}
