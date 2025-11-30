const fs = require('fs');
const csv = require('csv-parser');

const operations = [];
fs.createReadStream('universe_operations_for_openapi.csv')
  .pipe(csv())
  .on('data', (data) => operations.push(data))
  .on('end', () => {
    console.log('Processing', operations.length, 'operations from UNIVERSE...');
    
    const paths = {};
    operations.forEach(op => {
      if (!paths[op.path]) {
        paths[op.path] = {};
      }
      const method = op.method.toLowerCase();
      paths[op.path][method] = {
        operationId: op.operationId,
        summary: 'Backend operation: ' + op.operationId,
        description: 'This operation was found in backend code via UNIVERSE scan.',
        tags: [op.service],
        security: [{ bearerAuth: [] }],
        responses: {
          '200': { description: 'Success' }
        },
        'x-entity-code': 'BACKEND-UNIVERSE',
        'x-rbac-role': 'user',
        'x-internal': 'false'
      };
    });
    
    const openApiDoc = {
      openapi: '3.0.3',
      info: {
        title: 'BThwani Platform - Universe Operations',
        description: 'Operations discovered via backend code analysis',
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
    
    const yaml = require('yaml');
    const output = yaml.stringify(openApiDoc);
    fs.writeFileSync('universe_operations_openapi.yaml', output);
    
    console.log('Created universe_operations_openapi.yaml with', Object.keys(paths).length, 'paths and', operations.length, 'operations');
  });
