const fs = require('fs');
const yaml = require('yaml');

console.log('=== ØªØ´Ø®ÙŠØµ Ù…Ø´Ø§ÙƒÙ„ YAML ÙÙŠ Master_OpenAPI.yaml ===');

// Ù‚Ø±Ø§Ø¡Ø© Ø§Ù„Ù†Øµ Ø§Ù„Ø®Ø§Ù…
const content = fs.readFileSync('oas/Master_OpenAPI.yaml', 'utf8');
const textOperationIds = content.match(/operationId:\s*([^\s]+)/g) || [];
const cleanTextIds = textOperationIds.map(match => match.replace(/operationId:\s*/, '')).sort();

console.log('Ø§Ù„Ø¹Ù…Ù„ÙŠØ§Øª ÙÙŠ Ø§Ù„Ù†Øµ:', cleanTextIds.length);

// Ù‚Ø±Ø§Ø¡Ø© YAML
let yamlOperationIds = [];
try {
  const doc = yaml.parse(content);
  if (doc.paths) {
    Object.values(doc.paths).forEach(pathItem => {
      if (pathItem && typeof pathItem === 'object') {
        ['get', 'post', 'put', 'patch', 'delete'].forEach(method => {
          if (pathItem[method] && pathItem[method].operationId) {
            yamlOperationIds.push(pathItem[method].operationId);
          }
        });
      }
    });
  }
  yamlOperationIds = yamlOperationIds.sort();
  console.log('Ø§Ù„Ø¹Ù…Ù„ÙŠØ§Øª ÙÙŠ YAML:', yamlOperationIds.length);
} catch (error) {
  console.log('Ø®Ø·Ø£ ÙÙŠ YAML:', error.message);
  process.exit(1);
}

// Ø§Ù„Ø¨Ø­Ø« Ø¹Ù† Ø§Ù„Ø¹Ù…Ù„ÙŠØ§Øª Ø§Ù„Ù…ÙÙ‚ÙˆØ¯Ø©
const missingInYaml = cleanTextIds.filter(id => !yamlOperationIds.includes(id));
const extraInYaml = yamlOperationIds.filter(id => !cleanTextIds.includes(id));

console.log('Ø§Ù„Ø¹Ù…Ù„ÙŠØ§Øª Ø§Ù„Ù…ÙÙ‚ÙˆØ¯Ø© ÙÙŠ YAML:', missingInYaml.length);
if (missingInYaml.length > 0) {
  console.log('Ø¹ÙŠÙ†Ø© Ù…Ù† Ø§Ù„Ù…ÙÙ‚ÙˆØ¯Ø©:', missingInYaml.slice(0, 10));
}

console.log('Ø§Ù„Ø¹Ù…Ù„ÙŠØ§Øª Ø§Ù„Ø¥Ø¶Ø§ÙÙŠØ© ÙÙŠ YAML:', extraInYaml.length);

// Ø­ÙØ¸ Ø§Ù„Ù…ÙÙ‚ÙˆØ¯Ø© Ù„Ù„ÙØ­Øµ
if (missingInYaml.length > 0) {
  fs.writeFileSync('missing_operations.txt', missingInYaml.join('\n'));
  console.log('ØªÙ… Ø­ÙØ¸ Ø§Ù„Ù…ÙÙ‚ÙˆØ¯Ø© ÙÙŠ missing_operations.txt');
}
