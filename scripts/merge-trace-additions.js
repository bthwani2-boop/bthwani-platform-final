const fs = require('fs');
const path = require('path');

// Files to merge
const additionFiles = [
  'traces/TRACE_TABLE_ADDITIONS_PASSENGER_PARTNER.csv',
  'traces/TRACE_TABLE_ADDITIONS_KNZ_KWD.csv',
  'traces/TRACE_TABLE_ADDITIONS_49_ROUTES.csv'
];

const mainTraceFile = 'traces/TRACE_TABLE.csv';

function mergeTraceAdditions() {
  // Read main trace table
  const mainContent = fs.readFileSync(mainTraceFile, 'utf-8');
  const mainLines = mainContent.split('\n').filter(line => line.trim());

  // Track existing entries to avoid duplicates
  const existingEntries = new Set();
  for (let i = 1; i < mainLines.length; i++) {
    const cols = mainLines[i].split(',');
    if (cols.length >= 6) {
      const key = `${cols[3]}|${cols[4]}|${cols[5]}`; // operation_id|method|path
      existingEntries.add(key);
    }
  }

  // Collect new entries from addition files
  const newEntries = [];
  for (const additionFile of additionFiles) {
    if (!fs.existsSync(additionFile)) {
      console.log(`⚠️  ${additionFile} not found, skipping`);
      continue;
    }

    console.log(`📖 Reading ${additionFile}`);
    const content = fs.readFileSync(additionFile, 'utf-8');
    const lines = content.split('\n').filter(line => line.trim());

    // Skip header
    for (let i = 1; i < lines.length; i++) {
      const cols = lines[i].split(',');
      if (cols.length >= 6) {
        const key = `${cols[3]}|${cols[4]}|${cols[5]}`; // operation_id|method|path
        if (!existingEntries.has(key)) {
          newEntries.push(lines[i]);
          existingEntries.add(key);
        } else {
          console.log(`⚠️  Duplicate entry skipped: ${key}`);
        }
      }
    }
  }

  if (newEntries.length === 0) {
    console.log('✅ No new entries to add');
    return;
  }

  // Append new entries
  const updatedContent = mainContent + '\n' + newEntries.join('\n') + '\n';
  fs.writeFileSync(mainTraceFile, updatedContent);

  console.log(`✅ Added ${newEntries.length} new entries to ${mainTraceFile}`);
  console.log(`📊 Total entries now: ${mainLines.length - 1 + newEntries.length}`);
}

mergeTraceAdditions();
