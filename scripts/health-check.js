#!/usr/bin/env node

const axios = require('axios');

const services = [
  { name: 'dsh', port: 3001 },
  { name: 'wlt', port: 3002 },
  { name: 'knz', port: 3003 },
  { name: 'amn', port: 3004 },
  { name: 'arb', port: 3005 },
  { name: 'snd', port: 3006 },
  { name: 'esf', port: 3007 },
  { name: 'mrf', port: 3008 },
  { name: 'kwd', port: 3009 },
  { name: 'fin', port: 3010 },
  { name: 'hr', port: 3011 },
];

async function checkServiceHealth(service) {
  const url = `http://localhost:${service.port}/health`;
  try {
    const response = await axios.get(url, { timeout: 5000 });
    if (response.status === 200 && response.data.status === 'ok') {
      console.log(`✅ srv-${service.name}: HEALTHY (${service.port})`);
      return true;
    } else {
      console.log(`❌ srv-${service.name}: UNHEALTHY (${service.port}) - ${response.data}`);
      return false;
    }
  } catch (error) {
    console.log(`❌ srv-${service.name}: DOWN (${service.port}) - ${error.message}`);
    return false;
  }
}

async function checkAllServices() {
  console.log('🔍 Checking health of all BThwani services...\n');

  const results = await Promise.all(
    services.map(service => checkServiceHealth(service))
  );

  const healthyCount = results.filter(Boolean).length;
  const totalCount = services.length;

  console.log(`\n📊 Health Summary: ${healthyCount}/${totalCount} services healthy`);

  if (healthyCount === totalCount) {
    console.log('🎉 All services are healthy!');
    process.exit(0);
  } else {
    console.log('⚠️  Some services are unhealthy. Check the logs above.');
    process.exit(1);
  }
}

if (require.main === module) {
  checkAllServices().catch(error => {
    console.error('Health check failed:', error);
    process.exit(1);
  });
}

module.exports = { checkServiceHealth, checkAllServices };
