import { Module } from '@nestjs/common';
import { MikroOrmModule } from '@mikro-orm/nestjs';
import {
  OrderEntity,
  OrderChatMessageEntity,
  OrderNoteEntity,
  DshCategoryEntity,
} from '../../../services/srv-dsh/src/infrastructure/entities';
import {
  OrderRepository,
  OrderChatMessageRepository,
  OrderNoteRepository,
  DshCategoryRepository,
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
} from '../../../services/srv-dsh/src/application/services';
import {
  DshOrdersController,
  DshCaptainsController,
  DshPartnersController,
  DshCustomersController,
  DshOrderChatController,
  DshOrderNotesController,
  DshCategoriesController,
} from '../../../services/srv-dsh/src/interfaces/controllers';
import { ThwaniModule } from '../../../services/srv-dsh/src/application/thwani/thwani.module';

@Module({
  imports: [
    MikroOrmModule.forFeature([
      OrderEntity,
      OrderChatMessageEntity,
      OrderNoteEntity,
      DshCategoryEntity,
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
    OrderRepository,
    OrderChatMessageRepository,
    OrderNoteRepository,
    DshCategoryRepository,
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
    OrderRepository,
    OrderChatMessageRepository,
    OrderNoteRepository,
    DshCategoryRepository,
  ],
})
export class DshModule {}
