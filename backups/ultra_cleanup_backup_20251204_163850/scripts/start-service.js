#!/usr/bin/env node

const { exec, spawn } = require('child_process');
const path = require('path');
const fs = require('fs');

const service = process.argv[2];
if (!service) {
  console.error('Usage: npm run start:service <service-name>');
  console.error('Available services: dsh, wlt, knz, amn, arb, snd, esf, mrf, kwd, fin, hr');
  process.exit(1);
}

const servicePath = path.join(__dirname, '..', 'services', `srv-${service}`);
const packageJsonPath = path.join(servicePath, 'package.json');

if (!fs.existsSync(packageJsonPath)) {
  console.error(`Service ${service} not found at ${servicePath}`);
  process.exit(1);
}

console.log(`🚀 Starting service: srv-${service}`);

// Install dependencies if node_modules doesn't exist
const nodeModulesPath = path.join(servicePath, 'node_modules');
if (!fs.existsSync(nodeModulesPath)) {
  console.log(`📦 Installing dependencies for srv-${service}...`);
  exec(`cd ${servicePath} && npm install`, (error, stdout, stderr) => {
    if (error) {
      console.error(`Error installing dependencies: ${error}`);
      return;
    }
    startService();
  });
} else {
  startService();
}

function startService() {
  console.log(`🏃 Running srv-${service} in development mode...`);

  const child = spawn('npm', ['run', 'start:dev'], {
    cwd: servicePath,
    stdio: 'inherit',
    shell: true,
  });

  child.on('error', (error) => {
    console.error(`Failed to start srv-${service}:`, error);
  });

  child.on('exit', (code) => {
    console.log(`srv-${service} exited with code ${code}`);
  });

  // Handle graceful shutdown
  process.on('SIGINT', () => {
    console.log(`\n🛑 Stopping srv-${service}...`);
    child.kill('SIGINT');
  });

  process.on('SIGTERM', () => {
    console.log(`\n🛑 Stopping srv-${service}...`);
    child.kill('SIGTERM');
  });
}
