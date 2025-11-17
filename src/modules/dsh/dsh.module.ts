import { Module } from '@nestjs/common';
import { MikroOrmModule } from '@mikro-orm/nestjs';
import {
  OrderEntity,
  OrderChatMessageEntity,
  OrderNoteEntity,
  DshCategoryEntity,
  SheinRequestEntity,
  StoreEntity,
} from '../../../services/srv-dsh/src/infrastructure/entities';
import {
  OrderRepository,
  OrderChatMessageRepository,
  OrderNoteRepository,
  DshCategoryRepository,
  SheinRequestRepository,
  StoreRepository,
} from '../../../services/srv-dsh/src/infrastructure/repositories';
import {
  DshOrdersService,
  DshCaptainsService,
  DshPartnersService,
  DshCustomersService,
  DshIncentivesService,
  DshOrderChatService,
  DshOrderNotesService,
  DshCategoryService,
  SheinRequestService,
  DshStoreService,
} from '../../../services/srv-dsh/src/application/services';
import {
  DshOrdersController,
  DshCaptainsController,
  DshPartnersController,
  DshCustomersController,
  DshOrderChatController,
  DshOrderNotesController,
  DshCategoriesController,
  SheinRequestController,
} from '../../../services/srv-dsh/src/interfaces/controllers';
import { ThwaniModule } from '../../../services/srv-dsh/src/application/thwani/thwani.module';

@Module({
  imports: [
    MikroOrmModule.forFeature([
      OrderEntity,
      OrderChatMessageEntity,
      OrderNoteEntity,
      DshCategoryEntity,
      SheinRequestEntity,
      StoreEntity,
    ]),
    ThwaniModule,
  ],
  controllers: [
    DshOrdersController,
    DshCaptainsController,
    DshPartnersController,
    DshCustomersController,
    DshOrderChatController,
    DshOrderNotesController,
    DshCategoriesController,
    SheinRequestController,
  ],
  providers: [
    DshOrdersService,
    DshCaptainsService,
    DshPartnersService,
    DshCustomersService,
    DshIncentivesService,
    DshOrderChatService,
    DshOrderNotesService,
    DshCategoryService,
    SheinRequestService,
    DshStoreService,
    OrderRepository,
    OrderChatMessageRepository,
    OrderNoteRepository,
    DshCategoryRepository,
    SheinRequestRepository,
    StoreRepository,
  ],
  exports: [
    DshOrdersService,
    DshCaptainsService,
    DshPartnersService,
    DshCustomersService,
    DshIncentivesService,
    DshOrderChatService,
    DshOrderNotesService,
    DshCategoryService,
    SheinRequestService,
    DshStoreService,
    OrderRepository,
    OrderChatMessageRepository,
    OrderNoteRepository,
    DshCategoryRepository,
    SheinRequestRepository,
    StoreRepository,
  ],
})
export class DshModule {}
