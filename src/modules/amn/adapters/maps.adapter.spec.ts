import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { HttpService } from '@nestjs/axios';
import { of, throwError } from 'rxjs';
import { AmnMapsAdapter } from './maps.adapter';
import { LoggerService } from '../../../core/services/logger.service';

describe('AmnMapsAdapter', () => {
  let adapter: AmnMapsAdapter;
  let httpService: HttpService;
  let configService: ConfigService;
  let loggerService: LoggerService;

  const mockHttpService = {
    get: jest.fn(),
    axiosRef: {
      get: jest.fn(),
    },
  };

  const mockConfigService = {
    get: jest.fn((key: string) => {
      const config: Record<string, string> = {
        MAPS_API_KEY: 'test-api-key',
        MAPS_API_URL: 'https://maps.googleapis.com/maps/api',
        MAPS_PROVIDER: 'google',
        MAPS_TIMEOUT_MS: '5000',
      };
      return config[key];
    }),
  };

  const mockLogger = {
    log: jest.fn(),
    error: jest.fn(),
    warn: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AmnMapsAdapter,
        {
          provide: HttpService,
          useValue: mockHttpService,
        },
        {
          provide: ConfigService,
          useValue: mockConfigService,
        },
        {
          provide: LoggerService,
          useValue: mockLogger,
        },
      ],
    }).compile();

    adapter = module.get<AmnMapsAdapter>(AmnMapsAdapter);
    httpService = module.get<HttpService>(HttpService);
    configService = module.get<ConfigService>(ConfigService);
    loggerService = module.get<LoggerService>(LoggerService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('autocomplete', () => {
    it('should return empty array when API key is not configured', async () => {
      mockConfigService.get.mockReturnValueOnce(null); // MAPS_API_KEY

      const result = await adapter.autocomplete('Sanaa');

      expect(result).toEqual([]);
      expect(mockLogger.warn).toHaveBeenCalledWith(
        'Maps API key not configured, returning empty results',
      );
    });

    it('should return autocomplete results from Google Maps API', async () => {
      const mockResponse = {
        data: {
          status: 'OK',
          predictions: [
            {
              place_id: 'ChIJ123',
              description: 'Sanaa, Yemen',
              structured_formatting: {
                main_text: 'Sanaa',
                secondary_text: 'Yemen',
              },
              types: ['locality', 'political'],
            },
            {
              place_id: 'ChIJ456',
              description: 'Sanaa Airport, Yemen',
              structured_formatting: {
                main_text: 'Sanaa Airport',
                secondary_text: 'Yemen',
              },
              types: ['airport'],
            },
          ],
        },
      };

      mockHttpService.get.mockReturnValue(of(mockResponse));

      const result = await adapter.autocomplete('Sanaa');

      expect(result).toHaveLength(2);
      expect(result[0]).toEqual({
        placeId: 'ChIJ123',
        description: 'Sanaa, Yemen',
        mainText: 'Sanaa',
        secondaryText: 'Yemen',
        types: ['locality', 'political'],
      });
      expect(mockHttpService.get).toHaveBeenCalledWith(
        expect.stringContaining('/place/autocomplete/json'),
        expect.objectContaining({ timeout: 5000 }),
      );
    });

    it('should handle API errors gracefully', async () => {
      mockHttpService.get.mockReturnValue(
        throwError(() => new Error('Network error')),
      );

      const result = await adapter.autocomplete('Sanaa');

      expect(result).toEqual([]);
      expect(mockLogger.error).toHaveBeenCalled();
    });

    it('should handle rate limit errors', async () => {
      const mockResponse = {
        data: {
          status: 'OVER_QUERY_LIMIT',
          error_message: 'You have exceeded your rate limit',
        },
      };

      mockHttpService.get.mockReturnValue(of(mockResponse));

      const result = await adapter.autocomplete('Sanaa');

      expect(result).toEqual([]);
      expect(mockLogger.warn).toHaveBeenCalled();
    });
  });

  describe('geocodeAddress', () => {
    it('should return null when API key is not configured', async () => {
      mockConfigService.get.mockReturnValueOnce(null); // MAPS_API_KEY

      const result = await adapter.geocodeAddress('Sanaa, Yemen');

      expect(result).toBeNull();
      expect(mockLogger.warn).toHaveBeenCalledWith(
        'Maps API key not configured, returning null',
      );
    });

    it('should geocode address successfully', async () => {
      const mockResponse = {
        data: {
          status: 'OK',
          results: [
            {
              place_id: 'ChIJ123',
              formatted_address: 'Sanaa, Yemen',
              geometry: {
                location: {
                  lat: 15.3694,
                  lng: 44.191,
                },
              },
            },
          ],
        },
      };

      mockHttpService.get.mockReturnValue(of(mockResponse));

      const result = await adapter.geocodeAddress('Sanaa, Yemen');

      expect(result).toEqual({
        lat: 15.3694,
        lng: 44.191,
        formattedAddress: 'Sanaa, Yemen',
        placeId: 'ChIJ123',
      });
    });

    it('should return null when no results found', async () => {
      const mockResponse = {
        data: {
          status: 'ZERO_RESULTS',
        },
      };

      mockHttpService.get.mockReturnValue(of(mockResponse));

      const result = await adapter.geocodeAddress('Invalid Address 12345');

      expect(result).toBeNull();
      expect(mockLogger.warn).toHaveBeenCalled();
    });
  });

  describe('reverseGeocode', () => {
    it('should return null when API key is not configured', async () => {
      mockConfigService.get.mockReturnValueOnce(null); // MAPS_API_KEY

      const result = await adapter.reverseGeocode(15.3694, 44.191);

      expect(result).toBeNull();
    });

    it('should reverse geocode coordinates successfully', async () => {
      const mockResponse = {
        data: {
          status: 'OK',
          results: [
            {
              formatted_address: 'Sanaa, Yemen',
            },
          ],
        },
      };

      mockHttpService.get.mockReturnValue(of(mockResponse));

      const result = await adapter.reverseGeocode(15.3694, 44.191);

      expect(result).toBe('Sanaa, Yemen');
    });
  });

  describe('calculateDistance', () => {
    const pickup = { lat: 15.3694, lng: 44.191 };
    const dropoff = { lat: 15.3522, lng: 44.2065 };

    it('should use Haversine fallback when API key is not configured', async () => {
      mockConfigService.get.mockReturnValueOnce(null); // MAPS_API_KEY

      const result = await adapter.calculateDistance(pickup, dropoff);

      expect(result).toHaveProperty('distanceKm');
      expect(result).toHaveProperty('durationMinutes');
      expect(result).toHaveProperty('distanceMeters');
      expect(result).toHaveProperty('durationSeconds');
      expect(mockLogger.warn).toHaveBeenCalledWith(
        'Maps API key not configured, using Haversine fallback',
      );
    });

    it('should use Distance Matrix API when available', async () => {
      const mockResponse = {
        data: {
          status: 'OK',
          rows: [
            {
              elements: [
                {
                  status: 'OK',
                  distance: {
                    value: 2500, // meters
                    text: '2.5 km',
                  },
                  duration: {
                    value: 300, // seconds
                    text: '5 mins',
                  },
                },
              ],
            },
          ],
        },
      };

      mockHttpService.get.mockReturnValue(of(mockResponse));

      const result = await adapter.calculateDistance(pickup, dropoff);

      expect(result.distanceKm).toBe(2.5);
      expect(result.durationMinutes).toBe(5);
      expect(result.distanceMeters).toBe(2500);
      expect(result.durationSeconds).toBe(300);
    });

    it('should fallback to Haversine on API error', async () => {
      mockHttpService.get.mockReturnValue(
        throwError(() => new Error('API error')),
      );

      const result = await adapter.calculateDistance(pickup, dropoff);

      expect(result).toHaveProperty('distanceKm');
      expect(result).toHaveProperty('durationMinutes');
      expect(mockLogger.error).toHaveBeenCalled();
    });
  });
});
