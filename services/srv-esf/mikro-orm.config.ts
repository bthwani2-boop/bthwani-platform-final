import { defineConfig } from '@mikro-orm/postgresql';

export default defineConfig({
  host: process.env.DB_HOST || '127.0.0.1',
  port: parseInt(process.env.DB_PORT || '5432', 10),
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'postgres',
  dbName: process.env.DB_NAME || 'esf_dev',
  entities: ['dist/**/*.entity.js'],
  entitiesTs: ['src/**/*.entity.ts'],
  migrations: {
    path: './../../infra/migrations',
    pathTs: './../../infra/migrations',
    glob: '*Esf*.ts',
  },
  debug: process.env.NODE_ENV === 'development',
  timezone: 'Asia/Aden',
});
