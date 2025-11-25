import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';
import { ClassSerializerInterceptor } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { LoggerService } from '../../../src/core/services/logger.service';

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule);
  const logger = app.get(LoggerService);
  app.useLogger(logger);

  // Global prefix for API routes
  app.setGlobalPrefix('api');

  // Swagger/OpenAPI documentation
  const config = new DocumentBuilder()
    .setTitle('BThwani ESF Service API')
    .setDescription('Blood Donation & Emergency Service API - Donor Matching, Request Management, Emergency Response')
    .setVersion('2.0.0')
    .addServer('https://api-dev.bthwani.com', 'Development')
    .addServer('https://api-stage.bthwani.com', 'Staging')
    .addServer('https://api.bthwani.com', 'Production')
    .addBearerAuth({
      type: 'http',
      scheme: 'bearer',
      bearerFormat: 'JWT',
      name: 'JWT',
      description: 'Enter JWT token',
      in: 'header',
    })
    .addApiKey({
      type: 'apiKey',
      name: 'X-API-Key',
      in: 'header',
      description: 'API Key for service-to-service communication',
    })
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document);

  // Global validation pipe
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: {
        enableImplicitConversion: true,
      },
    }),
  );

  // Global serialization interceptor
  const reflector = app.get(Reflector);
  app.useGlobalInterceptors(new ClassSerializerInterceptor(reflector));

  // CORS configuration
  app.enableCors({
    origin: process.env.CORS_ORIGINS?.split(',') || ['http://localhost:3000'],
    credentials: true,
  });

  // Health check endpoint
  app.getHttpAdapter().get('/health', (req, res) => {
    res.status(200).json({
      status: 'ok',
      service: 'srv-esf',
      timestamp: new Date().toISOString(),
      version: '2.0.0',
    });
  });

  const port = process.env.HTTP_PORT || 3007;
  await app.listen(port);

  logger.log(`🚀 ESF Service is running on: http://localhost:${port}/api`, {
    port,
    environment: process.env.NODE_ENV || 'development',
    service: 'srv-esf',
  });

  logger.log(`📚 API Documentation available at: http://localhost:${port}/api/docs`, {
    port,
    service: 'srv-esf',
  });
}

bootstrap();
