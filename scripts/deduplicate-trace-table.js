const fs = require('fs');

// Read TRACE_TABLE.csv
const content = fs.readFileSync('traces/TRACE_TABLE.csv', 'utf-8');
const lines = content.split('\n').filter(line => line.trim());

// Track unique entries
const seen = new Set();
const uniqueLines = [];

// Keep header
uniqueLines.push(lines[0]);
seen.add(lines[0]);

// Process remaining lines
for (let i = 1; i < lines.length; i++) {
  const line = lines[i];
  if (!seen.has(line)) {
    uniqueLines.push(line);
    seen.add(line);
  }
}

// Write back deduplicated file
const deduplicatedContent = uniqueLines.join('\n') + '\n';
fs.writeFileSync('traces/TRACE_TABLE.csv', deduplicatedContent);

console.log(`✅ Removed ${lines.length - uniqueLines.length} duplicate lines`);
console.log(`📊 Total unique lines: ${uniqueLines.length}`);
