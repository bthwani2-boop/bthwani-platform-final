import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { DshModule } from '../../app.module';
import { TestDatabase } from '../../tests/test-setup';

describe('DshOrdersController (e2e)', () => {
  let app: INestApplication;
  let entityManager: any;

  beforeAll(async () => {
    entityManager = await TestDatabase.setup();

    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [DshModule],
    })
      .overrideProvider('EntityManager')
      .useValue(entityManager)
      .compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await TestDatabase.teardown();
    await app.close();
  });

  beforeEach(async () => {
    await TestDatabase.clear();
  });

  describe('/api/orders (POST)', () => {
    it('should create order successfully', () => {
      const createOrderDto = {
        storeId: 'store-789',
        items: [{
          sku: 'item-1',
          quantity: 2,
        }],
        paymentMethod: 'cash',
        deliveryAddress: {
          street: '123 Main St',
          city: 'Test City',
          coordinates: [40.7128, -74.0060],
        },
      };

      return request(app.getHttpServer())
        .post('/api/orders')
        .set('Idempotency-Key', 'test-key-123')
        .set('Authorization', 'Bearer test-token')
        .send(createOrderDto)
        .expect(201)
        .expect((res) => {
          expect(res.body).toHaveProperty('id');
          expect(res.body.customerId).toBeDefined();
          expect(res.body.status).toBe('placed');
        });
    });

    it('should return 400 for invalid data', () => {
      const invalidDto = {
        // Missing required fields
        items: [],
      };

      return request(app.getHttpServer())
        .post('/api/orders')
        .set('Idempotency-Key', 'test-key-123')
        .set('Authorization', 'Bearer test-token')
        .send(invalidDto)
        .expect(400);
    });

    it('should handle idempotent requests', async () => {
      const createOrderDto = {
        storeId: 'store-789',
        items: [{
          sku: 'item-1',
          quantity: 1,
        }],
        paymentMethod: 'cash',
        deliveryAddress: {
          street: '123 Main St',
          city: 'Test City',
          coordinates: [40.7128, -74.0060],
        },
      };

      const idempotencyKey = 'idemp-test-456';

      // First request
      const firstResponse = await request(app.getHttpServer())
        .post('/api/orders')
        .set('Idempotency-Key', idempotencyKey)
        .set('Authorization', 'Bearer test-token')
        .send(createOrderDto)
        .expect(201);

      const firstOrderId = firstResponse.body.id;

      // Second request with same idempotency key
      const secondResponse = await request(app.getHttpServer())
        .post('/api/orders')
        .set('Idempotency-Key', idempotencyKey)
        .set('Authorization', 'Bearer test-token')
        .send(createOrderDto)
        .expect(200);

      expect(secondResponse.body.id).toBe(firstOrderId);
    });
  });

  describe('/api/orders/:id (GET)', () => {
    it('should return order by id', async () => {
      // First create an order
      const createOrderDto = {
        storeId: 'store-789',
        items: [{
          sku: 'item-1',
          quantity: 1,
        }],
        paymentMethod: 'cash',
        deliveryAddress: {
          street: '123 Main St',
          city: 'Test City',
          coordinates: [40.7128, -74.0060],
        },
      };

      const createResponse = await request(app.getHttpServer())
        .post('/api/orders')
        .set('Idempotency-Key', 'test-get-order')
        .set('Authorization', 'Bearer test-token')
        .send(createOrderDto)
        .expect(201);

      const orderId = createResponse.body.id;

      // Now get the order
      return request(app.getHttpServer())
        .get(`/api/orders/${orderId}`)
        .set('Authorization', 'Bearer test-token')
        .expect(200)
        .expect((res) => {
          expect(res.body.id).toBe(orderId);
          expect(res.body).toHaveProperty('customerId');
          expect(res.body).toHaveProperty('status');
        });
    });

    it('should return 404 for non-existent order', () => {
      return request(app.getHttpServer())
        .get('/api/orders/non-existent-id')
        .set('Authorization', 'Bearer test-token')
        .expect(404);
    });
  });

  describe('/api/orders (GET)', () => {
    it('should return paginated orders', async () => {
      // Create some test orders first
      const createOrderDto = {
        storeId: 'store-789',
        items: [{
          sku: 'item-1',
          quantity: 1,
        }],
        paymentMethod: 'cash',
        deliveryAddress: {
          street: '123 Main St',
          city: 'Test City',
          coordinates: [40.7128, -74.0060],
        },
      };

      await request(app.getHttpServer())
        .post('/api/orders')
        .set('Idempotency-Key', 'test-list-1')
        .set('Authorization', 'Bearer test-token')
        .send(createOrderDto)
        .expect(201);

      await request(app.getHttpServer())
        .post('/api/orders')
        .set('Idempotency-Key', 'test-list-2')
        .set('Authorization', 'Bearer test-token')
        .send(createOrderDto)
        .expect(201);

      // Now list orders
      return request(app.getHttpServer())
        .get('/api/orders?page=1&limit=10')
        .set('Authorization', 'Bearer test-token')
        .expect(200)
        .expect((res) => {
          expect(res.body).toHaveProperty('data');
          expect(res.body).toHaveProperty('total');
          expect(res.body).toHaveProperty('page');
          expect(res.body).toHaveProperty('limit');
          expect(Array.isArray(res.body.data)).toBe(true);
          expect(res.body.total).toBeGreaterThanOrEqual(2);
        });
    });
  });

  describe('/api/orders/:id/status (PATCH)', () => {
    it('should update order status', async () => {
      // Create an order first
      const createOrderDto = {
        storeId: 'store-789',
        items: [{
          sku: 'item-1',
          quantity: 1,
        }],
        paymentMethod: 'cash',
        deliveryAddress: {
          street: '123 Main St',
          city: 'Test City',
          coordinates: [40.7128, -74.0060],
        },
      };

      const createResponse = await request(app.getHttpServer())
        .post('/api/orders')
        .set('Idempotency-Key', 'test-status-update')
        .set('Authorization', 'Bearer test-token')
        .send(createOrderDto)
        .expect(201);

      const orderId = createResponse.body.id;

      // Update status
      return request(app.getHttpServer())
        .patch(`/api/orders/${orderId}/status`)
        .set('Authorization', 'Bearer test-token')
        .send({ status: 'confirmed' })
        .expect(200)
        .expect((res) => {
          expect(res.body.status).toBe('confirmed');
        });
    });
  });

  describe('/api/orders/:id/cancel (POST)', () => {
    it('should cancel order', async () => {
      // Create an order first
      const createOrderDto = {
        storeId: 'store-789',
        items: [{
          sku: 'item-1',
          quantity: 1,
        }],
        paymentMethod: 'cash',
        deliveryAddress: {
          street: '123 Main St',
          city: 'Test City',
          coordinates: [40.7128, -74.0060],
        },
      };

      const createResponse = await request(app.getHttpServer())
        .post('/api/orders')
        .set('Idempotency-Key', 'test-cancel')
        .set('Authorization', 'Bearer test-token')
        .send(createOrderDto)
        .expect(201);

      const orderId = createResponse.body.id;

      // Cancel order
      return request(app.getHttpServer())
        .post(`/api/orders/${orderId}/cancel`)
        .set('Authorization', 'Bearer test-token')
        .expect(200)
        .expect((res) => {
          expect(res.body.status).toBe('cancelled');
        });
    });
  });
});
