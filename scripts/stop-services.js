#!/usr/bin/env node

const { exec } = require('child_process');

const services = [
  'dsh', 'wlt', 'knz', 'amn', 'arb', 'snd', 'esf', 'mrf', 'kwd', 'fin', 'hr'
];

console.log('🛑 Stopping all BThwani services...\n');

function stopService(service) {
  return new Promise((resolve) => {
    console.log(`Stopping srv-${service}...`);

    // Find and kill the process
    exec(`pkill -f "srv-${service}"`, (error, stdout, stderr) => {
      if (error) {
        console.log(`  ⚠️  Could not stop srv-${service} (might not be running)`);
      } else {
        console.log(`  ✅ srv-${service} stopped`);
      }
      resolve();
    });
  });
}

async function stopAllServices() {
  const stopPromises = services.map(service => stopService(service));
  await Promise.all(stopPromises);

  console.log('\n✅ All services stopped!');

  // Also stop observability stack
  console.log('🛑 Stopping observability stack...');
  exec('docker-compose -f docker/observability.yml down', (error, stdout, stderr) => {
    if (error) {
      console.log('⚠️  Could not stop observability stack');
    } else {
      console.log('✅ Observability stack stopped');
    }
  });
}

if (require.main === module) {
  stopAllServices().catch(error => {
    console.error('Error stopping services:', error);
    process.exit(1);
  });
}

module.exports = { stopAllServices };
