import { Test, TestingModule } from '@nestjs/testing';
import { BookingCommandService } from '../application/services/booking-command.service';
import { EscrowEngineService } from '../application/services/escrow-engine.service';
import { ArbChatService } from '../application/services/chat.service';

describe('ARB Service', () => {
  let bookingCommandService: BookingCommandService;
  let escrowEngineService: EscrowEngineService;
  let chatService: ArbChatService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        BookingCommandService,
        EscrowEngineService,
        ArbChatService,
      ],
    }).compile();

    bookingCommandService = module.get<BookingCommandService>(BookingCommandService);
    escrowEngineService = module.get<EscrowEngineService>(EscrowEngineService);
    chatService = module.get<ArbChatService>(ArbChatService);
  });

  it('should be defined', () => {
    expect(bookingCommandService).toBeDefined();
    expect(escrowEngineService).toBeDefined();
    expect(chatService).toBeDefined();
  });
});

