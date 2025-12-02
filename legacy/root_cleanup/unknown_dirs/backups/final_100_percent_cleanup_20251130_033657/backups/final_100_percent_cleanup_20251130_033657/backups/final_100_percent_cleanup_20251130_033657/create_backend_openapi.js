const fs = require('fs');
const yaml = require('yaml');

const backendOps = fs.readFileSync('backend_only_operations.csv', 'utf8')
  .split('\n')
  .slice(1)
  .filter(line => line.trim())
  .map(line => {
    const parts = line.split(',');
    return {
      operation_id: parts[0].replace(/"/g, ''),
      method: parts[1].replace(/"/g, ''),
      path: parts[2].replace(/"/g, ''),
      tags: parts[3].replace(/"/g, ''),
      classification: parts[4].replace(/"/g, ''),
      status: parts[5].replace(/"/g, ''),
      notes: parts[6] ? parts[6].replace(/"/g, '') : ''
    };
  });

console.log('Processing', backendOps.length, 'backend-only operations...');

const paths = {};
backendOps.forEach(op => {
  if (!paths[op.path]) {
    paths[op.path] = {};
  }
  const method = op.method.toLowerCase();
  paths[op.path][method] = {
    operationId: op.operation_id,
    summary: 'Backend operation: ' + op.operation_id,
    description: 'This operation was found in backend code but missing from OpenAPI documentation.',
    tags: [op.tags],
    security: [{ bearerAuth: [] }],
    responses: {
      '200': { description: 'Success' }
    },
    'x-entity-code': 'BACKEND-ONLY',
    'x-rbac-role': 'user',
    'x-internal': 'false'
  };
});

const openApiDoc = {
  openapi: '3.0.3',
  info: {
    title: 'BThwani Platform - Backend Only Operations',
    description: 'Operations found in backend but missing from OpenAPI documentation',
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

const output = yaml.stringify(openApiDoc);
fs.writeFileSync('backend_only_openapi.yaml', output);

console.log('Created backend_only_openapi.yaml with', Object.keys(paths).length, 'paths and', backendOps.length, 'operations');
