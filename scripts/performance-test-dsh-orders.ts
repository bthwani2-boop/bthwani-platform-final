import http from 'k6/http';
import { check, sleep } from 'k6';
import { Rate, Trend } from 'k6/metrics';

// Custom metrics
const orderCreationRate = new Rate('order_creation_success_rate');
const orderRetrievalRate = new Rate('order_retrieval_success_rate');
const responseTimeTrend = new Trend('custom_response_time');

// Test configuration
export const options = {
  stages: [
    { duration: '30s', target: 10 },  // Warm up
    { duration: '1m', target: 50 },   // Load testing
    { duration: '2m', target: 100 },  // Peak load
    { duration: '1m', target: 100 },  // Sustained load
    { duration: '30s', target: 0 },   // Cool down
  ],
  thresholds: {
    http_req_duration: ['p(95)<500', 'p(99)<1000'],
    http_req_failed: ['rate<0.1'],
    order_creation_success_rate: ['rate>0.95'],
    order_retrieval_success_rate: ['rate>0.99'],
  },
};

const BASE_URL = __ENV.BASE_URL || 'http://localhost:3001';
const AUTH_TOKEN = __ENV.AUTH_TOKEN || 'test-token';

// Test data
const testOrders = [
  {
    storeId: 'store-123',
    items: [
      { sku: 'item-1', quantity: 2, unit_price: { amount: '10.00', currency: 'SAR' } },
      { sku: 'item-2', quantity: 1, unit_price: { amount: '15.00', currency: 'SAR' } },
    ],
    delivery_address: {
      street: '123 Test Street',
      city: 'Aden',
      location: { lat: 12.7855, lon: 45.0187 },
    },
    payment_method: 'cash',
  },
  {
    storeId: 'store-456',
    items: [
      { sku: 'item-3', quantity: 3, unit_price: { amount: '8.00', currency: 'SAR' } },
    ],
    delivery_address: {
      street: '456 Sample Avenue',
      city: 'Aden',
      location: { lat: 12.7855, lon: 45.0187 },
    },
    payment_method: 'wallet',
  },
];

export default function () {
  const orderData = testOrders[Math.floor(Math.random() * testOrders.length)];
  const idempotencyKey = `perf-test-${Date.now()}-${Math.random()}`;

  // Test order creation
  const createStart = new Date().getTime();
  const createResponse = http.post(
    `${BASE_URL}/api/dls/orders`,
    JSON.stringify(orderData),
    {
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${AUTH_TOKEN}`,
        'Idempotency-Key': idempotencyKey,
        'X-Request-ID': `req-${Date.now()}-${__VU}-${__ITER}`,
      },
    }
  );
  const createDuration = new Date().getTime() - createStart;

  const createSuccess = check(createResponse, {
    'order creation status is 201': (r) => r.status === 201,
    'order creation response has id': (r) => r.json().id !== undefined,
    'order creation response time < 500ms': (r) => r.timings.duration < 500,
  });

  orderCreationRate.add(createSuccess);
  responseTimeTrend.add(createResponse.timings.duration);

  if (createSuccess && createResponse.status === 201) {
    const orderId = createResponse.json().id;

    // Wait a bit before retrieving
    sleep(0.1);

    // Test order retrieval
    const retrieveStart = new Date().getTime();
    const retrieveResponse = http.get(
      `${BASE_URL}/api/dls/orders/${orderId}`,
      {
        headers: {
          'Authorization': `Bearer ${AUTH_TOKEN}`,
          'X-Request-ID': `req-${Date.now()}-${__VU}-${__ITER}`,
        },
      }
    );
    const retrieveDuration = new Date().getTime() - retrieveStart;

    const retrieveSuccess = check(retrieveResponse, {
      'order retrieval status is 200': (r) => r.status === 200,
      'order retrieval response has correct id': (r) => r.json().id === orderId,
      'order retrieval response time < 200ms': (r) => r.timings.duration < 200,
    });

    orderRetrievalRate.add(retrieveSuccess);
    responseTimeTrend.add(retrieveResponse.timings.duration);
  }

  // Random sleep between 0.5-2 seconds to simulate real user behavior
  sleep(Math.random() * 1.5 + 0.5);
}

export function teardown(data: any) {
  console.log('Performance test completed');
  console.log('Test data:', data);
}