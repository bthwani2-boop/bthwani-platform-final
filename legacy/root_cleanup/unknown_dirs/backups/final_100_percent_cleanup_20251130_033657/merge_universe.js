const fs = require('fs');
const yaml = require('yaml');

console.log('Loading Master_OpenAPI.yaml...');
const masterContent = fs.readFileSync('oas/Master_OpenAPI.yaml', 'utf8');
const masterDoc = yaml.parse(masterContent);

console.log('Reading universe operations CSV...');
const csvContent = fs.readFileSync('universe_operations_for_openapi.csv', 'utf8');
const lines = csvContent.split('\n').slice(1).filter(line => line.trim());

console.log('Processing', lines.length, 'universe operations...');

let addedCount = 0;
lines.forEach(line => {
  const parts = line.split(',');
  const operationId = parts[0].replace(/"/g, '');
  const method = parts[1].replace(/"/g, '');
  const path = parts[2].replace(/"/g, '');
  const service = parts[3].replace(/"/g, '');
  
  if (!masterDoc.paths[path]) {
    masterDoc.paths[path] = {};
  }
  
  const methodLower = method.toLowerCase();
  if (!masterDoc.paths[path][methodLower]) {
    masterDoc.paths[path][methodLower] = {
      operationId: operationId,
      summary: 'Backend operation: ' + operationId,
      description: 'This operation was found in backend code via UNIVERSE scan.',
      tags: [service],
      security: [{ bearerAuth: [] }],
      responses: {
        '200': { description: 'Success' }
      },
      'x-entity-code': 'BACKEND-UNIVERSE',
      'x-rbac-role': 'user',
      'x-internal': 'false'
    };
    addedCount++;
  }
});

console.log('Added', addedCount, 'new operations from UNIVERSE');

masterDoc.info.title = 'BThwani Platform APIs - Complete Universe';
masterDoc.info.description = 'Complete OpenAPI specification including all operations from backend code analysis.';

const output = yaml.stringify(masterDoc, { indent: 2 });
fs.writeFileSync('oas/Master_OpenAPI.yaml', output);

const totalPaths = Object.keys(masterDoc.paths).length;
const totalOperations = Object.values(masterDoc.paths).reduce((sum, path) => sum + Object.keys(path).length, 0);

console.log('Total paths:', totalPaths);
console.log('Total operations:', totalOperations);
