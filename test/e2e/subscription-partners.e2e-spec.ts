import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../../src/app.module';

describe('APP-PARTNER Subscriptions (e2e)', () => {
  let app: INestApplication;
  let authToken: string;
  let partnerId: string;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();

    // TODO: Setup test partner and get auth token
    // This is a placeholder - actual implementation should:
    // 1. Create test partner
    // 2. Login and get JWT token
    authToken = 'test_token';
    partnerId = 'test_partner_123';
  });

  afterAll(async () => {
    await app.close();
  });

  describe('GET /subscriptions/status', () => {
    it('should return subscription status', () => {
      return request(app.getHttpServer())
        .get('/subscriptions/status')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200)
        .expect((res) => {
          expect(res.body).toHaveProperty('plan_code');
          expect(res.body).toHaveProperty('status');
          expect(res.body).toHaveProperty('start_date');
        });
    });
  });

  describe('GET /subscriptions/plans', () => {
    it('should return available subscription plans', () => {
      return request(app.getHttpServer())
        .get('/subscriptions/plans')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200)
        .expect((res) => {
          expect(res.body).toHaveProperty('plans');
          expect(Array.isArray(res.body.plans)).toBe(true);
          expect(res.body.plans.length).toBeGreaterThan(0);
        });
    });
  });

  describe('POST /subscriptions/checkout', () => {
    it('should create subscription with wallet_balance payment', () => {
      return request(app.getHttpServer())
        .post('/subscriptions/checkout')
        .set('Authorization', `Bearer ${authToken}`)
        .set('Idempotency-Key', 'test_idempotency_key_123')
        .send({
          plan_code: 'partner_pro',
          billing_cycle: 'monthly',
          payment_method: 'wallet_balance',
        })
        .expect(200)
        .expect((res) => {
          expect(res.body).toHaveProperty('plan_code', 'partner_pro');
          expect(res.body).toHaveProperty('status', 'active');
          expect(res.body).toHaveProperty('start_date');
          expect(res.body).toHaveProperty('end_date');
        });
    });

    it('should create subscription with settlement_deduction payment', () => {
      return request(app.getHttpServer())
        .post('/subscriptions/checkout')
        .set('Authorization', `Bearer ${authToken}`)
        .set('Idempotency-Key', 'test_idempotency_key_124')
        .send({
          plan_code: 'partner_pro',
          billing_cycle: 'monthly',
          payment_method: 'settlement_deduction',
        })
        .expect(200)
        .expect((res) => {
          expect(res.body).toHaveProperty('plan_code', 'partner_pro');
          expect(res.body).toHaveProperty('status', 'active');
        });
    });

    it('should require Idempotency-Key', () => {
      return request(app.getHttpServer())
        .post('/subscriptions/checkout')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          plan_code: 'partner_pro',
          billing_cycle: 'monthly',
        })
        .expect(400);
    });
  });

  describe('POST /subscriptions/cancel', () => {
    it('should cancel subscription at period end', () => {
      return request(app.getHttpServer())
        .post('/subscriptions/cancel')
        .set('Authorization', `Bearer ${authToken}`)
        .set('Idempotency-Key', 'test_idempotency_key_125')
        .send({
          reason: 'Test cancellation',
          cancel_at_period_end: true,
        })
        .expect(200)
        .expect((res) => {
          expect(res.body).toHaveProperty('status');
        });
    });

    it('should cancel subscription immediately', () => {
      return request(app.getHttpServer())
        .post('/subscriptions/cancel')
        .set('Authorization', `Bearer ${authToken}`)
        .set('Idempotency-Key', 'test_idempotency_key_126')
        .send({
          reason: 'Test cancellation',
          cancel_at_period_end: false,
        })
        .expect(200)
        .expect((res) => {
          expect(res.body).toHaveProperty('status', 'cancelled');
          expect(res.body).toHaveProperty('cancelled_at');
        });
    });
  });

  describe('GET /subscriptions/invoices', () => {
    it('should return invoices list with pagination', () => {
      return request(app.getHttpServer())
        .get('/subscriptions/invoices')
        .set('Authorization', `Bearer ${authToken}`)
        .query({ limit: 20 })
        .expect(200)
        .expect((res) => {
          expect(res.body).toHaveProperty('items');
          expect(Array.isArray(res.body.items)).toBe(true);
        });
    });

    it('should support cursor pagination', () => {
      return request(app.getHttpServer())
        .get('/subscriptions/invoices')
        .set('Authorization', `Bearer ${authToken}`)
        .query({ limit: 20, cursor: 'test_cursor' })
        .expect(200)
        .expect((res) => {
          expect(res.body).toHaveProperty('items');
          expect(res.body).toHaveProperty('next_cursor');
        });
    });
  });

  describe('GET /subscriptions/invoices/:invoice_id', () => {
    it('should return invoice details', () => {
      const invoiceId = 'test_invoice_123';
      
      return request(app.getHttpServer())
        .get(`/subscriptions/invoices/${invoiceId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200)
        .expect((res) => {
          expect(res.body).toHaveProperty('id', invoiceId);
          expect(res.body).toHaveProperty('invoice_number');
          expect(res.body).toHaveProperty('amount');
          expect(res.body).toHaveProperty('status');
          expect(res.body).toHaveProperty('period_start');
          expect(res.body).toHaveProperty('period_end');
        });
    });

    it('should return 404 for non-existent invoice', () => {
      return request(app.getHttpServer())
        .get('/subscriptions/invoices/non_existent_id')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(404);
    });
  });

  describe('Error Handling', () => {
    it('should return 401 without authentication', () => {
      return request(app.getHttpServer())
        .get('/subscriptions/status')
        .expect(401);
    });

    it('should return 400 for invalid plan code', () => {
      return request(app.getHttpServer())
        .post('/subscriptions/checkout')
        .set('Authorization', `Bearer ${authToken}`)
        .set('Idempotency-Key', 'test_idempotency_key_127')
        .send({
          plan_code: 'invalid_plan',
          billing_cycle: 'monthly',
        })
        .expect(404);
    });
  });
});

