import 'reflect-metadata';

// Set test environment
process.env.NODE_ENV = 'test';
process.env.DB_HOST = ':memory:';
process.env.DB_NAME = ':memory:';

// Create a local logger service for tests
export class TestLoggerService {
  log = jest.fn();
  error = jest.fn();
  warn = jest.fn();
  debug = jest.fn();
}

// Mock external services - simplified for testing
jest.mock('../../core/services/logger.service', () => ({
  LoggerService: jest.fn().mockImplementation(() => ({
    log: jest.fn(),
    error: jest.fn(),
    warn: jest.fn(),
    debug: jest.fn(),
  })),
}), { virtual: true });

// Jest is already configured globally
