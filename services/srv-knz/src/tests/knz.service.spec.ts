import { Test, TestingModule } from '@nestjs/testing';
import { PublicListingService } from '../application/services/public-listing.service';
import { PublicOrderService } from '../application/services/public-order.service';
import { ChatService } from '../application/services/chat.service';

describe('KNZ Service', () => {
  let listingService: PublicListingService;
  let orderService: PublicOrderService;
  let chatService: ChatService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PublicListingService,
        PublicOrderService,
        ChatService,
      ],
    }).compile();

    listingService = module.get<PublicListingService>(PublicListingService);
    orderService = module.get<PublicOrderService>(PublicOrderService);
    chatService = module.get<ChatService>(ChatService);
  });

  it('should be defined', () => {
    expect(listingService).toBeDefined();
    expect(orderService).toBeDefined();
    expect(chatService).toBeDefined();
  });
});

