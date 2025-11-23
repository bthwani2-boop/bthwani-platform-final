#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

/**
 * API Parity Dashboard
 * Displays current parity status and trends
 */

function loadParityReport() {
  try {
    const reportPath = path.join(process.cwd(), 'reports', 'routes_parity_report.csv');
    if (!fs.existsSync(reportPath)) {
      console.log('❌ Parity report not found. Run "pnpm run check:parity" first.');
      return null;
    }

    const content = fs.readFileSync(reportPath, 'utf-8');
    const lines = content.split('\n').filter(line => line.trim());

    const header = lines[0].split(',');
    const rows = lines.slice(1).map(line => {
      const cols = line.split(',');
      const obj = {};
      header.forEach((h, i) => obj[h.trim()] = cols[i]?.trim() || '');
      return obj;
    });

    return { header, rows };
  } catch (error) {
    console.error('❌ Error loading parity report:', error.message);
    return null;
  }
}

function analyzeParity(data) {
  if (!data) return null;

  const { rows } = data;
  const total = rows.length;

  const stats = {
    total,
    matched: rows.filter(r => r.classification === 'matched').length,
    exceptions: rows.filter(r => r.classification === 'exception').length,
    backendOnly: rows.filter(r => r.classification === 'backend-only').length,
    needsTrace: rows.filter(r => r.status === 'NEEDS_TRACEABILITY').length
  };

  stats.parityRatio = ((stats.matched + stats.exceptions) / total).toFixed(4);
  stats.matchedPercent = ((stats.matched / total) * 100).toFixed(1);
  stats.exceptionsPercent = ((stats.exceptions / total) * 100).toFixed(1);

  return stats;
}

function getServiceBreakdown(data) {
  if (!data) return {};

  const { rows } = data;
  const services = {};

  rows.forEach(row => {
    // Extract service from path (e.g., /api/user/profile -> user, /wallet/intents -> wallet)
    let service = 'unknown';

    if (row.path.startsWith('/api/')) {
      const pathMatch = row.path.match(/^\/api\/([^\/]+)/);
      service = pathMatch ? pathMatch[1] : 'unknown';
    } else if (row.path.startsWith('/')) {
      const pathMatch = row.path.match(/^\/([^\/]+)/);
      service = pathMatch ? pathMatch[1] : 'unknown';
    }

    if (!services[service]) {
      services[service] = {
        total: 0,
        matched: 0,
        exceptions: 0,
        backendOnly: 0
      };
    }

    services[service].total++;

    if (row.classification === 'matched') services[service].matched++;
    else if (row.classification === 'exception') services[service].exceptions++;
    else if (row.classification === 'backend-only') services[service].backendOnly++;
  });

  return services;
}

function displayDashboard() {
  console.log('🚀 API Parity & Traceability Dashboard');
  console.log('=' .repeat(50));

  const data = loadParityReport();
  if (!data) return;

  const stats = analyzeParity(data);
  const services = getServiceBreakdown(data);

  if (!stats) return;

  // Overall Status
  console.log('\n📊 Overall Status:');
  console.log(`   Total Operations: ${stats.total}`);
  console.log(`   ✅ Matched:        ${stats.matched} (${stats.matchedPercent}%)`);
  console.log(`   🔔 Exceptions:     ${stats.exceptions} (${stats.exceptionsPercent}%)`);
  console.log(`   ⚠️  Backend-only:   ${stats.backendOnly}`);
  console.log(`   🎯 Parity Ratio:    ${stats.parityRatio}`);

  // Status Indicator
  const parityNum = parseFloat(stats.parityRatio);
  if (parityNum >= 0.95) {
    console.log('   🟢 Status: EXCELLENT (≥95%)');
  } else if (parityNum >= 0.90) {
    console.log('   🟡 Status: GOOD (90-95%)');
  } else {
    console.log('   🔴 Status: NEEDS ATTENTION (<90%)');
  }

  // Service Breakdown
  console.log('\n🏗️  Service Breakdown:');
  Object.entries(services)
    .sort(([,a], [,b]) => b.total - a.total)
    .forEach(([service, data]) => {
      const ratio = ((data.matched + data.exceptions) / data.total * 100).toFixed(1);
      const status = data.backendOnly > 0 ? '⚠️' : '✅';
      console.log(`   ${status} ${service.padEnd(12)}: ${data.total} ops (${ratio}% parity)`);
    });

  // Issues Summary
  console.log('\n🚨 Issues Summary:');
  if (stats.backendOnly === 0 && stats.needsTrace === 0) {
    console.log('   ✅ No issues found - All clear!');
  } else {
    if (stats.backendOnly > 0) {
      console.log(`   ⚠️  ${stats.backendOnly} backend-only routes need attention`);
    }
    if (stats.needsTrace > 0) {
      console.log(`   🚨 ${stats.needsTrace} routes need traceability`);
    }
  }

  // Recommendations
  console.log('\n💡 Recommendations:');
  if (stats.backendOnly > 0) {
    console.log('   - Add missing routes to traces/TRACE_TABLE.csv');
    console.log('   - Or add exceptions to traces/TRACE_EXCEPTIONS.yaml');
  }
  if (parityNum < 0.95) {
    console.log('   - Review and fix parity issues');
    console.log('   - Consider adding more exceptions if justified');
  }

  console.log('\n📄 Full report: reports/routes_parity_report.csv');
  console.log('🔧 Run "pnpm run check:parity" to refresh data');
  console.log('📖 See docs/parity-reports/DEVELOPER_GUIDE.md for help');

  console.log('\n🎯 API Parity Guardian Active ✅');
}

// Run dashboard
displayDashboard();
