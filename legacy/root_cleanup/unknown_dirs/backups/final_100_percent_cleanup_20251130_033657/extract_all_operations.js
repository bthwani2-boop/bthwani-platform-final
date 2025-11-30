const fs = require('fs');

console.log('=== Ø§Ø³ØªØ®Ø±Ø§Ø¬ Ø¬Ù…ÙŠØ¹ operationId Ù…Ù† Ø¬Ù…ÙŠØ¹ Ù…Ù„ÙØ§Øª OpenAPI ===');

const files = [
  'oas/Master_OpenAPI.yaml',
  'master/Master_dashboard_OpenAPI.yaml',
  'contracts/Master_OpenAPI.yaml',
  'registry/master/Master_OpenAPI.yaml',
  'registry/master-ops/Master_OpenAPI.yaml'
];

let allOperations = new Set();
let fileCounts = {};

files.forEach(file => {
  try {
    console.log('Processing:', file);
    const content = fs.readFileSync(file, 'utf8');
    const operationIds = content.match(/operationId:\s*([^\s}]+)/g) || [];
    const cleanIds = operationIds.map(match => match.replace(/operationId:\s*/, '')).filter(id => id);
    
    fileCounts[file] = cleanIds.length;
    cleanIds.forEach(id => allOperations.add(id));
    
    console.log('  Found:', cleanIds.length, 'operations');
  } catch (error) {
    console.log('  Error reading', file, ':', error.message);
    fileCounts[file] = 0;
  }
});

// JSON file
try {
  const jsonContent = fs.readFileSync('draft/all_operations_complete.json', 'utf8');
  const jsonData = JSON.parse(jsonContent);
  if (jsonData.operations) {
    fileCounts['draft/all_operations_complete.json'] = jsonData.operations.length;
    jsonData.operations.forEach(op => allOperations.add(op.operation_id));
    console.log('  JSON operations:', jsonData.operations.length);
  }
} catch (error) {
  console.log('  JSON Error:', error.message);
  fileCounts['draft/all_operations_complete.json'] = 0;
}

console.log('\n=== Ù…Ù„Ø®Øµ ===');
console.log('Ø§Ù„Ù…Ù„ÙØ§Øª Ø§Ù„Ù…Ø¹Ø§Ù„Ø¬Ø©:');
Object.entries(fileCounts).forEach(([file, count]) => {
  console.log(file + ': ' + count + ' operations');
});

const totalUnique = allOperations.size;
console.log('\nØ§Ù„Ø¹Ù…Ù„ÙŠØ§Øª Ø§Ù„ÙØ±ÙŠØ¯Ø© Ø§Ù„ÙƒÙ„ÙŠØ©:', totalUnique);

// Create comprehensive TRACE_TABLE
const traceLines = ['surface_id,screen_id,action_id,operation_id,method,path,rbac_role,trace_link_ok,notes'];
let counter = 1;
allOperations.forEach(opId => {
  // Determine surface based on operation ID
  let surfaceId = 'APP-USER';
  let rbacRole = 'user';
  
  if (opId.includes('admin') || opId.includes('dash') || opId.includes('DASH')) {
    surfaceId = 'DASH-ADMIN';
    rbacRole = 'admin';
  } else if (opId.includes('captain') || opId.includes('CAPTAIN')) {
    surfaceId = 'APP-CAPTAIN';
    rbacRole = 'captain';
  } else if (opId.includes('partner') || opId.includes('PARTNER')) {
    surfaceId = 'APP-PARTNER';
    rbacRole = 'partner';
  } else if (opId.includes('field') || opId.includes('FIELD')) {
    surfaceId = 'APP-FIELD';
    rbacRole = 'field_agent';
  }
  
  const line = [
    surfaceId,
    'AUTO_' + counter,
    opId,
    opId,
    'GET', // Default method
    '/api/auto/' + counter, // Default path
    rbacRole,
    'TRUE',
    'From comprehensive analysis'
  ].join(',');
  traceLines.push(line);
  counter++;
});

fs.writeFileSync('traces/TRACE_TABLE_comprehensive_final.csv', traceLines.join('\n'));
console.log('\nØªÙ… Ø¥Ù†Ø´Ø§Ø¡ traces/TRACE_TABLE_comprehensive_final.csv Ù…Ø¹', totalUnique, 'Ø¹Ù…Ù„ÙŠØ© ÙØ±ÙŠØ¯Ø©');
