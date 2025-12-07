import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../../src/app.module';
import {
  HeatmapType,
  TimeBucket,
  ServiceFilter,
} from '../../src/modules/heatmap/dto/heatmap-query.dto';

describe('Heatmap E2E', () => {
  let app: INestApplication;
  let opsToken: string;
  let captainToken: string;
  let partnerToken: string;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();

    // TODO: Get actual tokens from auth service
    // For now, using placeholder tokens
    opsToken = 'mock_ops_token';
    captainToken = 'mock_captain_token';
    partnerToken = 'mock_partner_token';
  });

  afterAll(async () => {
    await app.close();
  });

  describe('GET /api/ops/heatmap', () => {
    it('should return heatmap data for ops role', () => {
      return request(app.getHttpServer())
        .get('/api/ops/heatmap')
        .query({
          type: HeatmapType.DEMAND,
          service: ServiceFilter.ALL,
          time_bucket: TimeBucket.NOW,
        })
        .set('Authorization', `Bearer ${opsToken}`)
        .expect(200)
        .expect((res) => {
          expect(res.body).toHaveProperty('tiles');
          expect(res.body).toHaveProperty('metadata');
          expect(res.body.metadata).toHaveProperty('total_tiles');
          expect(res.body.metadata).toHaveProperty('time_bucket');
        });
    });

    it('should return 403 for non-ops role', () => {
      return request(app.getHttpServer())
        .get('/api/ops/heatmap')
        .query({
          type: HeatmapType.DEMAND,
        })
        .set('Authorization', `Bearer ${captainToken}`)
        .expect(403);
    });

    it('should return 401 without token', () => {
      return request(app.getHttpServer())
        .get('/api/ops/heatmap')
        .query({
          type: HeatmapType.DEMAND,
        })
        .expect(401);
    });

    it('should validate query parameters', () => {
      return request(app.getHttpServer())
        .get('/api/ops/heatmap')
        .query({
          type: 'invalid_type',
        })
        .set('Authorization', `Bearer ${opsToken}`)
        .expect(400);
    });
  });

  describe('GET /api/captain/heatmap', () => {
    it('should return hot zones for captain', () => {
      return request(app.getHttpServer())
        .get('/api/captain/heatmap')
        .query({
          service: ServiceFilter.ALL,
          bounds: '15.3523,15.3473,44.2067,44.2017',
        })
        .set('Authorization', `Bearer ${captainToken}`)
        .expect(200)
        .expect((res) => {
          expect(res.body).toHaveProperty('hot_zones');
          expect(res.body).toHaveProperty('generated_at');
          expect(res.body).toHaveProperty('refresh_in_sec');
          expect(Array.isArray(res.body.hot_zones)).toBe(true);
        });
    });

    it('should return 403 for non-captain role', () => {
      return request(app.getHttpServer())
        .get('/api/captain/heatmap')
        .query({
          bounds: '15.3523,15.3473,44.2067,44.2017',
        })
        .set('Authorization', `Bearer ${opsToken}`)
        .expect(403);
    });

    it('should validate bounds format', () => {
      return request(app.getHttpServer())
        .get('/api/captain/heatmap')
        .query({
          bounds: 'invalid',
        })
        .set('Authorization', `Bearer ${captainToken}`)
        .expect(400);
    });
  });

  describe('GET /api/partner/heatmap/pro', () => {
    it('should return customer origins for partner with Pro', () => {
      return request(app.getHttpServer())
        .get('/api/partner/heatmap/pro')
        .query({
          time_bucket: TimeBucket.WEEK,
        })
        .set('Authorization', `Bearer ${partnerToken}`)
        .expect(200)
        .expect((res) => {
          expect(res.body).toHaveProperty('customer_origins');
          expect(res.body).toHaveProperty('partner_id');
          expect(res.body).toHaveProperty('time_bucket');
          expect(Array.isArray(res.body.customer_origins)).toBe(true);
        });
    });

    it('should return 403 for non-partner role', () => {
      return request(app.getHttpServer())
        .get('/api/partner/heatmap/pro')
        .query({
          time_bucket: TimeBucket.WEEK,
        })
        .set('Authorization', `Bearer ${captainToken}`)
        .expect(403);
    });
  });
});
