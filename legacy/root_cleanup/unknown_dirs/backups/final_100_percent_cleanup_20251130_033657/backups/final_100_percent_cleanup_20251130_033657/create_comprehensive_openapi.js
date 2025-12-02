const fs = require('fs');
const yaml = require('yaml');

console.log('=== Ø¥Ù†Ø´Ø§Ø¡ Master_OpenAPI Ø´Ø§Ù…Ù„ Ù…Ù† Ø¬Ù…ÙŠØ¹ Ø§Ù„Ø¹Ù…Ù„ÙŠØ§Øª ===');

// Ù‚Ø±Ø§Ø¡Ø© Ø¬Ù…ÙŠØ¹ Ø§Ù„Ø¹Ù…Ù„ÙŠØ§Øª Ù…Ù† TRACE_TABLE Ø§Ù„Ø´Ø§Ù…Ù„
const traceContent = fs.readFileSync('traces/TRACE_TABLE_comprehensive_final.csv', 'utf8');
const lines = traceContent.split('\n').slice(1).filter(line => line.trim());

console.log('Ù…Ø¹Ø§Ù„Ø¬Ø©', lines.length, 'Ø¹Ù…Ù„ÙŠØ© Ù…Ù† TRACE_TABLE...');

// Ø¥Ù†Ø´Ø§Ø¡ Ø¨Ù†ÙŠØ© OpenAPI
const paths = {};
lines.forEach((line, index) => {
  const parts = line.split(',');
  if (parts.length >= 7) {
    const operationId = parts[3].replace(/"/g, '');
    const method = parts[4].replace(/"/g, '').toLowerCase();
    const path = parts[5].replace(/"/g, '');
    
    if (!paths[path]) {
      paths[path] = {};
    }
    
    if (!paths[path][method]) {
      // Determine tags based on operationId
      let tags = ['auto-generated'];
      let rbacRole = 'user';

      if (operationId.includes('admin') || operationId.includes('dash') || operationId.includes('DASH')) {
        tags = ['administration', 'dashboard'];
        rbacRole = 'admin';
      } else if (operationId.includes('captain') || operationId.includes('CAPTAIN')) {
        tags = ['captain', 'mobile-app'];
        rbacRole = 'captain';
      } else if (operationId.includes('partner') || operationId.includes('PARTNER')) {
        tags = ['partner', 'web-portal'];
        rbacRole = 'partner';
      } else if (operationId.includes('field') || operationId.includes('FIELD')) {
        tags = ['field-agent', 'mobile-app'];
        rbacRole = 'field_agent';
      } else if (operationId.includes('user') || operationId.includes('USER')) {
        tags = ['user', 'mobile-app'];
        rbacRole = 'user';
      } else if (operationId.includes('api') || operationId.includes('API')) {
        tags = ['api', 'backend'];
        rbacRole = 'user';
      }

      paths[path][method] = {
        operationId: operationId,
        tags: tags,
        summary: 'Operation: ' + operationId,
        description: 'Auto-generated operation from comprehensive analysis',
        responses: {
          '200': { description: 'Success' }
        },
        'x-entity-code': 'AUTO-GENERATED',
        'x-rbac-role': rbacRole
      };
    }
  }
});

const openApiDoc = {
  openapi: '3.0.3',
  info: {
    title: 'BThwani Platform APIs - Complete Comprehensive',
    description: 'Complete OpenAPI specification including ALL operations from ALL sources in the platform',
    version: '1.0.0',
    contact: {
      name: 'BThwani Platform Support',
      email: 'support@bthwani.com'
    }
  },
  servers: [
    { url: 'https://api.bthwani.com', description: 'Production Server' },
    { url: 'https://staging-api.bthwani.com', description: 'Staging Server' }
  ],
  security: [{ bearerAuth: [] }],
  paths: paths
};

console.log('Ø¥Ù†Ø´Ø§Ø¡ Ù…Ù„Ù OpenAPI Ø´Ø§Ù…Ù„...');
const output = yaml.stringify(openApiDoc, { indent: 2 });
fs.writeFileSync('oas/Master_OpenAPI_Comprehensive_All.yaml', output);

const totalPaths = Object.keys(paths).length;
const totalOperations = Object.values(paths).reduce((sum, path) => sum + Object.keys(path).length, 0);

console.log('âœ… ØªÙ… Ø¥Ù†Ø´Ø§Ø¡ Master_OpenAPI_Comprehensive_All.yaml');
console.log('Total paths:', totalPaths);
console.log('Total operations:', totalOperations);
