const fs = require('fs');
const yaml = require('yaml');

const normalize = (p) => {
  if (!p) return '';
  let res = p;
  if (res.startsWith('/api/')) {
    res = res.replace(/^\/api\//, '/');
  }
  if (!res.startsWith('/')) {
    res = `/${res}`;
  }
  res = res.replace(/:(\w+)/g, '{$1}');
  return res;
};

const master = yaml.parse(fs.readFileSync('oas/Master_OpenAPI.yaml', 'utf-8'));
const ops = new Set();

for (const [p, item] of Object.entries(master.paths || {})) {
  if (!item || typeof item !== 'object') continue;
  const norm = normalize(p);
  for (const method of ['get', 'post', 'put', 'patch', 'delete', 'head', 'options']) {
    if (item[method]) {
      ops.add(`${method.toUpperCase()} ${norm}`);
    }
  }
}

console.log('Searching for BI widget in ops...');
let found = false;
for (const op of ops) {
  if (op.includes('bi') && op.includes('widget')) {
    console.log('Found:', op);
    found = true;
  }
}
if (!found) {
  console.log('No BI widget found in ops');
}
