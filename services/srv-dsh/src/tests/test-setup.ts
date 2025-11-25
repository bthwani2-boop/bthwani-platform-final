import { MikroORM, SqliteDriver } from '@mikro-orm/sqlite';
import { TsMorphMetadataProvider } from '@mikro-orm/reflection';
import { EntityManager } from '@mikro-orm/core';
import {
  OrderEntity,
  OrderChatMessageEntity,
  OrderNoteEntity,
  DshCategoryEntity,
  SheinRequestEntity,
  StoreEntity,
  DeliveryEntity,
  DeliveryEventEntity,
  ZoneEntity,
  MenuEntity,
  ProductEntity,
} from '../infrastructure/entities';

export class TestDatabase {
  private static orm: MikroORM<SqliteDriver>;

  static async setup(): Promise<EntityManager> {
    if (!this.orm) {
      this.orm = await MikroORM.init({
        driver: SqliteDriver,
        dbName: ':memory:',
        entities: [
          OrderEntity,
          OrderChatMessageEntity,
          OrderNoteEntity,
          DshCategoryEntity,
          SheinRequestEntity,
          StoreEntity,
          DeliveryEntity,
          DeliveryEventEntity,
          ZoneEntity,
          MenuEntity,
          ProductEntity,
        ],
        metadataProvider: TsMorphMetadataProvider,
        debug: false,
        allowGlobalContext: true,
      });

      await this.orm.getSchemaGenerator().createSchema();
    }

    return this.orm.em;
  }

  static async teardown(): Promise<void> {
    if (this.orm) {
      await this.orm.close();
    }
  }

  static async clear(): Promise<void> {
    if (this.orm) {
      const em = this.orm.em;
      await em.execute('DELETE FROM order_chat_messages');
      await em.execute('DELETE FROM order_notes');
      await em.execute('DELETE FROM delivery_events');
      await em.execute('DELETE FROM deliveries');
      await em.execute('DELETE FROM orders');
      await em.execute('DELETE FROM products');
      await em.execute('DELETE FROM menus');
      await em.execute('DELETE FROM stores');
      await em.execute('DELETE FROM zones');
      await em.execute('DELETE FROM dsh_categories');
      await em.execute('DELETE FROM shein_requests');
      await em.clear();
    }
  }
}

export const createTestModule = async () => {
  const em = await TestDatabase.setup();
  return { entityManager: em };
};
