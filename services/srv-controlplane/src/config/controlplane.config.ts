/**
 * Control Plane Service Configuration
 *
 * Service-specific configuration constants and defaults.
 * All runtime variables should be defined in RUNTIME_VARS_CATALOG.csv
 * and accessed via RuntimeVariablesService with proper scoping.
 *
 * These defaults are fallbacks only when runtime vars are not available.
 */

export const CONTROL_PLANE_CONFIG = {
  // Database settings
  DB_HOST: process.env.DB_HOST || 'localhost',
  DB_PORT: parseInt(process.env.DB_PORT || '5432', 10),
  DB_NAME: process.env.DB_NAME || 'bthwani_controlplane',
  DB_USER: process.env.DB_USER || 'postgres',
  DB_PASSWORD: process.env.DB_PASSWORD || 'password',

  // Service settings
  SERVICE_NAME: 'srv-controlplane',
  SERVICE_VERSION: '1.0.0',

  // API settings
  API_PORT: parseInt(process.env.API_PORT || '3001', 10),
  API_PREFIX: 'api/control-plane',

  // Security settings
  JWT_SECRET: process.env.JWT_SECRET || 'PLACEHOLDER_JWT_SECRET',
  JWT_EXPIRY: process.env.JWT_EXPIRY || '1h',

  // Governance settings
  STEPUP_SESSION_EXPIRY_MIN: parseInt(process.env.STEPUP_SESSION_EXPIRY_MIN || '5', 10),
  WEBHOOK_REPLAY_WINDOW_SEC: parseInt(process.env.WEBHOOK_REPLAY_WINDOW_SEC || '300', 10),
  IDEMPOTENCY_TTL_HOURS: parseInt(process.env.IDEMPOTENCY_TTL_HOURS || '24', 10),

  // Audit settings
  AUDIT_RETENTION_DAYS: parseInt(process.env.AUDIT_RETENTION_DAYS || '365', 10),
  AUDIT_MAX_ENTRIES_PER_PAGE: parseInt(process.env.AUDIT_MAX_ENTRIES_PER_PAGE || '100', 10),

  // Cache settings
  REDIS_HOST: process.env.REDIS_HOST || 'localhost',
  REDIS_PORT: parseInt(process.env.REDIS_PORT || '6379', 10),
  REDIS_PASSWORD: process.env.REDIS_PASSWORD,
  REDIS_TTL_SEC: parseInt(process.env.REDIS_TTL_SEC || '300', 10),

  // Feature flag defaults
  DEFAULT_ROLLOUT_PERCENTAGE: parseInt(process.env.DEFAULT_ROLLOUT_PERCENTAGE || '0', 10),
  FEATURE_FLAG_CACHE_TTL_SEC: parseInt(process.env.FEATURE_FLAG_CACHE_TTL_SEC || '60', 10),

  // Runtime variable defaults
  RUNTIME_VAR_CACHE_TTL_SEC: parseInt(process.env.RUNTIME_VAR_CACHE_TTL_SEC || '300', 10),
  DEFAULT_VAR_TTL_DAYS: parseInt(process.env.DEFAULT_VAR_TTL_DAYS || '90', 10),

  // Rate limiting
  API_RATE_LIMIT_WINDOW_MS: parseInt(process.env.API_RATE_LIMIT_WINDOW_MS || '900000', 10), // 15 minutes
  API_RATE_LIMIT_MAX_REQUESTS: parseInt(process.env.API_RATE_LIMIT_MAX_REQUESTS || '1000', 10),

  // Monitoring
  HEALTH_CHECK_INTERVAL_SEC: parseInt(process.env.HEALTH_CHECK_INTERVAL_SEC || '30', 10),
  METRICS_RETENTION_DAYS: parseInt(process.env.METRICS_RETENTION_DAYS || '30', 10),
};
