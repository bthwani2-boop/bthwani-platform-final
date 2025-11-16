import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import * as request from 'supertest';
import { v4 as uuidv4 } from 'uuid';
import { AppModule } from '../../src/app.module';
import { ConfigModule } from '@nestjs/config';
import { MikroOrmModule } from '@mikro-orm/nestjs';
import { MikroORM } from '@mikro-orm/core';
import { generateCaptainToken } from '../helpers/jwt.helper';
import { TestDatabaseModule } from '../helpers/test-database.module';

describe('AMN Captain API (e2e)', () => {
  let app: INestApplication;
  let moduleFixture: TestingModule;
  let orm: MikroORM;
  let captainToken: string;
  const captainId = 'test-captain-123';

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

    captainToken = generateCaptainToken(captainId);

    await app.init();
  });

  afterAll(async () => {
    await orm.close();
    await app.close();
  });

  describe('POST /api/amn/captain/availability', () => {
    it('should set captain availability', () => {
      const availabilityDto = {
        is_available: true,
        location: { lat: 15.3694, lng: 44.191 },
        idempotency_key: uuidv4(),
      };

      return request(app.getHttpServer())
        .post('/api/amn/captain/availability')
        .set('Authorization', `Bearer ${captainToken}`)
        .set('Idempotency-Key', availabilityDto.idempotency_key)
        .send(availabilityDto)
        .expect(201)
        .expect((res) => {
          expect(res.body).toHaveProperty('is_available');
        });
    });
  });

  describe('GET /api/amn/captain/trips', () => {
    it('should list captain trips', () => {
      return request(app.getHttpServer())
        .get('/api/amn/captain/trips')
        .set('Authorization', `Bearer ${captainToken}`)
        .expect(200)
        .expect((res) => {
          expect(Array.isArray(res.body)).toBe(true);
        });
    });
  });
});

