const fs = require('fs');
const yaml = require('yaml');

const masterPath = 'oas/Master_OpenAPI.yaml';
const tracePath = 'traces/TRACE_TABLE.csv';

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

const master = yaml.parse(fs.readFileSync(masterPath, 'utf-8'));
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

const lines = fs.readFileSync(tracePath, 'utf-8').split('\n').filter((l) => l.trim());
const missing = [];

for (let i = 1; i < lines.length; i += 1) {
  const cols = lines[i].split(',');
  if (cols.length < 6) continue;
  const method = (cols[4] || '').trim().toUpperCase();
  const pathStr = cols[5] || '';
  const norm = normalize(pathStr);
  const key = `${method} ${norm}`;

  // Debug for BI widget
  if (pathStr.includes('bi/widgets')) {
    console.log(`DEBUG BI: method=${method}, pathStr=${pathStr}, norm=${norm}, key=${key}, hasKey=${ops.has(key)}`);
  }

  if (!ops.has(key)) {
    const surface = cols[0] || '';
    const operation = cols[3] || '';
    const cleaned = pathStr.replace(/^\/api\//, '/');
    const parts = cleaned.split('/').filter(Boolean);
    const service = parts[0] || 'unknown';
    missing.push({ service, method, path: pathStr, operation, surface });
  }
}

const grouped = missing.reduce((acc, item) => {
  if (!acc[item.service]) acc[item.service] = [];
  acc[item.service].push(item);
  return acc;
}, {});

Object.keys(grouped)
  .sort()
  .forEach((service) => {
    console.log(`Service: ${service} (${grouped[service].length})`);
    grouped[service].forEach((op) => {
      console.log(`  ${op.method} ${op.path} -> ${op.operation} [surface ${op.surface}]`);
    });
  });

