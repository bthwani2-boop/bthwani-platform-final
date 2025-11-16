import { Test, TestingModule } from '@nestjs/testing';
import { EsfRequestService } from '../application/services/esf-request.service';
import { EsfMatchingService } from '../application/services/esf-matching.service';
import { EsfChatService } from '../application/services/esf-chat.service';

describe('ESF Service', () => {
  let requestService: EsfRequestService;
  let matchingService: EsfMatchingService;
  let chatService: EsfChatService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        EsfRequestService,
        EsfMatchingService,
        EsfChatService,
      ],
    }).compile();

    requestService = module.get<EsfRequestService>(EsfRequestService);
    matchingService = module.get<EsfMatchingService>(EsfMatchingService);
    chatService = module.get<EsfChatService>(EsfChatService);
  });

  it('should be defined', () => {
    expect(requestService).toBeDefined();
    expect(matchingService).toBeDefined();
    expect(chatService).toBeDefined();
  });
});

