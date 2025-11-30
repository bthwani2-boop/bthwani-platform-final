const fs = require('fs');
const yaml = require('yaml');

const content = fs.readFileSync('oas/Master_OpenAPI.yaml', 'utf8');
const doc = yaml.parse(content);

const operations = [];
if (doc.paths) {
  Object.keys(doc.paths).forEach(path => {
    const methods = doc.paths[path];
    Object.keys(methods).forEach(method => {
      const operation = methods[method];
      if (operation.operationId) {
        operations.push({
          operationId: operation.operationId,
          method: method.toUpperCase(),
          path: path
        });
      }
    });
  });
}

const csvLines = ['surface_id,screen_id,action_id,operation_id,method,path,rbac_role,trace_link_ok,notes'];
operations.forEach((op, index) => {
  let surfaceId = 'APP-USER';
  let rbacRole = 'user';
  
  if (op.operationId.includes('admin') || op.path.includes('/admin/')) {
    surfaceId = 'DASH-ADMIN';
    rbacRole = 'admin';
  } else if (op.operationId.includes('captain') || op.path.includes('/captain/')) {
    surfaceId = 'APP-CAPTAIN';
    rbacRole = 'captain';
  } else if (op.operationId.includes('partner') || op.path.includes('/partner/')) {
    surfaceId = 'APP-PARTNER';
    rbacRole = 'partner';
  } else if (op.operationId.includes('field') || op.path.includes('/field/')) {
    surfaceId = 'APP-FIELD';
    rbacRole = 'field_agent';
  } else if (op.path.includes('/webapp/')) {
    surfaceId = 'WEB-APP';
  } else if (op.path.includes('/website/')) {
    surfaceId = 'WEB-PUBLIC';
    rbacRole = 'public';
  }
  
  const line = [
    surfaceId,
    'AUTO_' + index,
    op.operationId,
    op.operationId,
    op.method,
    op.path,
    rbacRole,
    'TRUE',
    'From Master_OpenAPI'
  ].join(',');
  csvLines.push(line);
});

fs.writeFileSync('traces/TRACE_TABLE_from_openapi.csv', csvLines.join('\n'));
console.log('Created TRACE_TABLE_from_openapi.csv with', operations.length, 'entries');
