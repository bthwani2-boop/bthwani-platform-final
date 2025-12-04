import http from 'k6/http';
import { check, sleep } from 'k6';
import { Rate } from 'k6/metrics';

// Security test metrics
const securityViolationRate = new Rate('security_violation_rate');
const authFailureRate = new Rate('auth_failure_rate');

export const options = {
  vus: 10,
  duration: '30s',
  thresholds: {
    security_violation_rate: ['rate<0.01'], // Less than 1% security violations
    auth_failure_rate: ['rate<0.05'], // Less than 5% auth failures
    http_req_failed: ['rate<0.1'],
  },
};

const BASE_URL = __ENV.BASE_URL || 'http://localhost:3001';

// Malicious payloads for testing
const maliciousPayloads = [
  // SQL Injection attempts
  { storeId: "'; DROP TABLE orders; --", items: [{ sku: 'test', quantity: 1 }] },
  { storeId: "' OR '1'='1", items: [{ sku: 'test', quantity: 1 }] },

  // XSS attempts
  { storeId: '<script>alert("xss")</script>', items: [{ sku: 'test', quantity: 1 }] },
  { storeId: 'store-123', items: [{ sku: '<img src=x onerror=alert(1)>', quantity: 1 }] },

  // Path traversal
  { storeId: '../../../etc/passwd', items: [{ sku: 'test', quantity: 1 }] },

  // Command injection
  { storeId: '; rm -rf / ;', items: [{ sku: 'test', quantity: 1 }] },

  // Large payload
  {
    storeId: 'A'.repeat(10000),
    items: [{ sku: 'B'.repeat(5000), quantity: 999999 }]
  },

  // Invalid JSON structure
  { invalidField: 'test', items: null },

  // Nested object attacks
  {
    storeId: 'store-123',
    items: [{
      sku: 'item-1',
      quantity: 1,
      nested: { deeply: { nested: 'A'.repeat(1000) } }
    }]
  },
];

const invalidTokens = [
  '', // Empty token
  'invalid.jwt.token',
  'Bearer invalid',
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyfQ.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c', // Expired token
  'A'.repeat(1000), // Very long token
];

export default function () {
  // Test 1: Authentication bypass attempts
  const randomInvalidToken = invalidTokens[Math.floor(Math.random() * invalidTokens.length)];
  const authResponse = http.get(
    `${BASE_URL}/api/dls/orders`,
    {
      headers: {
        'Authorization': randomInvalidToken,
        'X-Request-ID': `security-test-${Date.now()}-${__VU}`,
      },
    }
  );

  const authFailure = check(authResponse, {
    'auth should fail for invalid tokens': (r) => r.status === 401 || r.status === 403,
  });

  authFailureRate.add(!authFailure);

  // Test 2: Malicious payload injection
  const maliciousPayload = maliciousPayloads[Math.floor(Math.random() * maliciousPayloads.length)];

  const injectionResponse = http.post(
    `${BASE_URL}/api/dls/orders`,
    JSON.stringify(maliciousPayload),
    {
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer test-token',
        'Idempotency-Key': `security-${Date.now()}-${__VU}`,
        'X-Request-ID': `security-test-${Date.now()}-${__VU}`,
      },
    }
  );

  const injectionBlocked = check(injectionResponse, {
    'malicious payload should be rejected': (r) => r.status === 400 || r.status === 422,
    'no SQL errors in response': (r) => !r.body?.includes('SQL') && !r.body?.includes('syntax'),
    'no script execution': (r) => !r.body?.includes('<script>'),
  });

  securityViolationRate.add(!injectionBlocked);

  // Test 3: Rate limiting
  // Make multiple rapid requests to test rate limiting
  for (let i = 0; i < 5; i++) {
    http.get(`${BASE_URL}/api/dls/orders`, {
      headers: {
        'Authorization': 'Bearer test-token',
        'X-Request-ID': `rate-limit-test-${Date.now()}-${__VU}-${i}`,
      },
    });
  }

  // Test 4: Header injection attempts
  const headerInjectionResponse = http.get(
    `${BASE_URL}/api/dls/orders`,
    {
      headers: {
        'Authorization': 'Bearer test-token',
        'X-Forwarded-For': '127.0.0.1, malicious-ip',
        'X-Request-ID': `header-injection-${Date.now()}-${__VU}`,
        'Host': 'malicious-host.com',
      },
    }
  );

  check(headerInjectionResponse, {
    'header injection should not cause issues': (r) => r.status !== 500,
  });

  // Test 5: Large request body
  const largePayload = {
    storeId: 'store-123',
    items: Array(1000).fill({ sku: 'item-1', quantity: 1 }),
    notes: 'A'.repeat(100000), // 100KB of data
  };

  const largeResponse = http.post(
    `${BASE_URL}/api/dls/orders`,
    JSON.stringify(largePayload),
    {
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer test-token',
        'Idempotency-Key': `large-payload-${Date.now()}-${__VU}`,
        'X-Request-ID': `large-test-${Date.now()}-${__VU}`,
      },
    }
  );

  check(largeResponse, {
    'large payloads should be handled gracefully': (r) => r.status !== 500,
  });

  sleep(1); // Wait between test iterations
}

export function teardown(data: any) {
  console.log('Security testing completed');
  console.log('Security violations detected:', data);
}