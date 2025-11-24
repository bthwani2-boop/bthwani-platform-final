import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException, ForbiddenException } from '@nestjs/common';
import { SndRequestQueryService } from './request-query.service';
import { SndRequestRepository } from '../repositories/request.repository';
import { SndRequestEntity, SndRequestStatus, SndRequestType } from '../../infrastructure/entities/request.entity';
import { ListRequestsDto } from '../dto/requests/list-requests.dto';

describe('SndRequestQueryService', () => {
  let service: SndRequestQueryService;
  let requestRepository: jest.Mocked<SndRequestRepository>;

  const mockRequest: SndRequestEntity = {
    id: 'request-1',
    requester_id: 'requester-1',
    assigned_provider_id: 'provider-1',
    type: SndRequestType.SPECIALIZED,
    status: SndRequestStatus.ROUTED,
    title: 'Test Request',
    created_at: new Date(),
  } as SndRequestEntity;

  beforeEach(async () => {
    const mockRequestRepository = {
      findOne: jest.fn(),
      findByRequester: jest.fn(),
      findByProvider: jest.fn(),
      findByStatus: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SndRequestQueryService,
        {
          provide: SndRequestRepository,
          useValue: mockRequestRepository,
        },
      ],
    }).compile();

    service = module.get<SndRequestQueryService>(SndRequestQueryService);
    requestRepository = module.get(SndRequestRepository);
  });

  describe('findRequest', () => {
    it('should return request when found and user is requester', async () => {
      requestRepository.findOne.mockResolvedValue(mockRequest);

      const result = await service.findRequest('request-1', 'requester-1');

      expect(result).toEqual(mockRequest);
      expect(requestRepository.findOne).toHaveBeenCalledWith('request-1');
    });

    it('should return request when found and user is provider', async () => {
      requestRepository.findOne.mockResolvedValue(mockRequest);

      const result = await service.findRequest('request-1', 'provider-1');

      expect(result).toEqual(mockRequest);
    });

    it('should throw NotFoundException when request not found', async () => {
      requestRepository.findOne.mockResolvedValue(null);

      await expect(service.findRequest('request-1', 'requester-1')).rejects.toThrow(
        NotFoundException,
      );
    });

    it('should throw ForbiddenException when user is not authorized', async () => {
      requestRepository.findOne.mockResolvedValue(mockRequest);

      await expect(service.findRequest('request-1', 'other-user')).rejects.toThrow(
        ForbiddenException,
      );
    });
  });

  describe('findRequestsByRequester', () => {
    it('should return requests with pagination', async () => {
      const requests = [mockRequest];
      requestRepository.findByRequester.mockResolvedValue(requests);

      const query: ListRequestsDto = { limit: 20 };
      const result = await service.findRequestsByRequester('requester-1', query);

      expect(result.items).toEqual(requests);
      expect(requestRepository.findByRequester).toHaveBeenCalled();
    });

    it('should return nextCursor when has more items', async () => {
      const requests = [mockRequest, { ...mockRequest, id: 'request-2' }];
      requestRepository.findByRequester.mockResolvedValue(requests);

      const query: ListRequestsDto = { limit: 1 };
      const result = await service.findRequestsByRequester('requester-1', query);

      expect(result.items).toHaveLength(1);
      expect(result.nextCursor).toBeDefined();
    });

    it('should filter by status', async () => {
      requestRepository.findByRequester.mockResolvedValue([]);

      const query: ListRequestsDto = { status: SndRequestStatus.COMPLETED, limit: 20 };
      await service.findRequestsByRequester('requester-1', query);

      expect(requestRepository.findByRequester).toHaveBeenCalledWith('requester-1', {
        status: SndRequestStatus.COMPLETED,
        limit: 21,
      });
    });
  });

  describe('findRequestsByProvider', () => {
    it('should return requests with pagination', async () => {
      const requests = [mockRequest];
      requestRepository.findByProvider.mockResolvedValue(requests);

      const query: ListRequestsDto = { limit: 20 };
      const result = await service.findRequestsByProvider('provider-1', query);

      expect(result.items).toEqual(requests);
      expect(requestRepository.findByProvider).toHaveBeenCalled();
    });
  });
});
