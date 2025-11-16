import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import * as request from 'supertest';
import { v4 as uuidv4 } from 'uuid';
import { AppModule } from '../../src/app.module';
import { ConfigModule } from '@nestjs/config';
import { MikroOrmModule } from '@mikro-orm/nestjs';
import { MikroORM } from '@mikro-orm/core';
import { generateCustomerToken } from '../helpers/jwt.helper';
import { TestDatabaseModule } from '../helpers/test-database.module';

describe('AMN Passenger API (e2e)', () => {
  let app: INestApplication;
  let moduleFixture: TestingModule;
  let orm: MikroORM;
  let customerToken: string;
  const customerId = 'test-customer-123';

  beforeAll(async () => {
    process.env.JWT_SECRET = 'test-secret-key-for-e2e-tests';
    process.env.JWT_ALG = 'HS256';
    process.env.WLT_API_URL = 'http://mock-wlt:3000';
    process.env.MAPS_API_URL = 'http://mock-maps:3000';
    process.env.NOTIFICATIONS_SERVICE_URL = 'http://mock-notifications:3000';

    moduleFixture = await Test.createTestingModule({
      imports: [AppModule, ConfigModule.forRoot({ isGlobal: true }), TestDatabaseModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );

    orm = moduleFixture.get<MikroORM>(MikroORM);
    await orm.getSchemaGenerator().refreshDatabase();

    customerToken = generateCustomerToken(customerId);

    await app.init();
  });

  afterAll(async () => {
    await orm.close();
    await app.close();
  });

  describe('POST /api/amn/quotes', () => {
    it('should create a trip quote', () => {
      const quoteDto = {
        pickup_location: { lat: 15.3694, lng: 44.191 },
        dropoff_location: { lat: 15.3484, lng: 44.2067 },
        idempotency_key: uuidv4(),
      };

      return request(app.getHttpServer())
        .post('/api/amn/quotes')
        .set('Authorization', `Bearer ${customerToken}`)
        .set('Idempotency-Key', quoteDto.idempotency_key)
        .send(quoteDto)
        .expect(201)
        .expect((res) => {
          expect(res.body).toHaveProperty('id');
          expect(res.body).toHaveProperty('estimated_price');
          expect(res.body).toHaveProperty('estimated_duration');
        });
    });
  });

  describe('POST /api/amn/trips', () => {
    it('should create a new trip', () => {
      const tripDto = {
        pickup_location: { lat: 15.3694, lng: 44.191 },
        dropoff_location: { lat: 15.3484, lng: 44.2067 },
        idempotency_key: uuidv4(),
      };

      return request(app.getHttpServer())
        .post('/api/amn/trips')
        .set('Authorization', `Bearer ${customerToken}`)
        .set('Idempotency-Key', tripDto.idempotency_key)
        .send(tripDto)
        .expect(201)
        .expect((res) => {
          expect(res.body).toHaveProperty('id');
          expect(res.body).toHaveProperty('status');
        });
    });
  });
});

