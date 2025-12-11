#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

const AUDIT_FILE = path.join(__dirname, 'audit-results.json');

const results = JSON.parse(fs.readFileSync(AUDIT_FILE, 'utf-8'));

// Group by file
const byFile = {};
results.forEach(r => {
  const file = r.filePath.replace(/^.*[\/\\]frontend[\/\\]/, '');
  if (!byFile[file]) {
    byFile[file] = { count: 0, types: {}, values: new Set() };
  }
  byFile[file].count++;
  byFile[file].types[r.type] = (byFile[file].types[r.type] || 0) + 1;
  byFile[file].values.add(r.originalValue);
});

// Sort by count
const sorted = Object.entries(byFile)
  .map(([file, data]) => ({ file, ...data }))
  .sort((a, b) => b.count - a.count);

console.log('═══════════════════════════════════════════════════════════');
console.log('TOP 20 FILES WITH MOST HARDCODED COLORS');
console.log('═══════════════════════════════════════════════════════════\n');

sorted.slice(0, 20).forEach((item, i) => {
  console.log(`${i + 1}. ${item.file}`);
  console.log(`   Colors: ${item.count}`);
  console.log(`   Types: ${Object.entries(item.types).map(([k, v]) => `${k}(${v})`).join(', ')}`);
  console.log(`   Unique values: ${item.values.size}`);
  console.log();
});

// Summary by category
console.log('═══════════════════════════════════════════════════════════');
console.log('SUMMARY BY CATEGORY');
console.log('═══════════════════════════════════════════════════════════\n');

const categories = {
  'Exchange': sorted.filter(f => f.file.includes('exchange')),
  'Games': sorted.filter(f => f.file.includes('game') || f.file.includes('Game')),
  'Friends': sorted.filter(f => f.file.includes('friend') || f.file.includes('Friend')),
  'Admin': sorted.filter(f => f.file.includes('admin') || f.file.includes('Admin')),
  'Menu/Settings': sorted.filter(f => f.file.includes('menu') || f.file.includes('Menu') || f.file.includes('settings') || f.file.includes('Settings')),
  'Shared UI': sorted.filter(f => f.file.includes('shared')),
  'Other': sorted.filter(f => 
    !f.file.includes('exchange') && 
    !f.file.includes('game') && 
    !f.file.includes('Game') &&
    !f.file.includes('friend') && 
    !f.file.includes('Friend') &&
    !f.file.includes('admin') && 
    !f.file.includes('Admin') &&
    !f.file.includes('menu') && 
    !f.file.includes('Menu') &&
    !f.file.includes('settings') && 
    !f.file.includes('Settings') &&
    !f.file.includes('shared')
  )
};

Object.entries(categories).forEach(([cat, files]) => {
  const total = files.reduce((sum, f) => sum + f.count, 0);
  console.log(`${cat}: ${total} colors in ${files.length} files`);
});

console.log('\n═══════════════════════════════════════════════════════════');
console.log(`TOTAL: ${results.length} hardcoded colors in ${sorted.length} files`);
console.log('═══════════════════════════════════════════════════════════\n');

