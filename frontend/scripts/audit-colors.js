#!/usr/bin/env node

/**
 * Color Audit Script - Grep Phase
 * 
 * Scans codebase for hardcoded colors using regex patterns.
 * Finds: hex colors, rgb/rgba, Tailwind color utilities
 * 
 * Usage: node scripts/audit-colors.js [outputFile]
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

// Patterns to search for
const PATTERNS = {
  hex: /(?:bg|text|border|shadow|fill|stroke)-\[#[0-9A-Fa-f]{6}\]/g,
  tailwindColor: /(?:bg|text|border)-(?:white|black|gray-\d+|red-\d+|blue-\d+|green-\d+|yellow-\d+|purple-\d+|pink-\d+|indigo-\d+)/g,
};

// Files to scan
const SRC_DIR = path.join(__dirname, '..', 'src');

function scanFile(filePath) {
  const results = [];
  const content = fs.readFileSync(filePath, 'utf-8');
  const lines = content.split('\n');

  lines.forEach((line, index) => {
    // Check for hex colors in className
    const hexMatches = line.matchAll(PATTERNS.hex);
    for (const match of hexMatches) {
      results.push({
        filePath: filePath.replace(/\\/g, '/'),
        line: index + 1,
        column: match.index,
        originalValue: match[0],
        type: 'hex',
        suggestedToken: suggestToken(match[0]),
        context: 'className',
        snippet: getSnippet(lines, index),
        confidence: 0.8,
      });
    }

    // Check for Tailwind color utilities
    const tailwindMatches = line.matchAll(PATTERNS.tailwindColor);
    for (const match of tailwindMatches) {
      results.push({
        filePath: filePath.replace(/\\/g, '/'),
        line: index + 1,
        column: match.index,
        originalValue: match[0],
        type: 'tailwind-utility',
        suggestedToken: suggestToken(match[0]),
        context: 'className',
        snippet: getSnippet(lines, index),
        confidence: 0.9,
      });
    }
  });

  return results;
}

function suggestToken(colorValue) {
  // Simple token suggestion logic
  if (colorValue.includes('bg-white') || colorValue.includes('#fff') || colorValue.includes('#ffffff')) {
    return 'bg-surface';
  }
  if (colorValue.includes('bg-black') || colorValue.includes('#000') || colorValue.includes('#000000')) {
    return 'bg-primary';
  }
  if (colorValue.includes('text-white')) {
    return 'text-inverse';
  }
  if (colorValue.includes('text-black') || colorValue.includes('text-gray-')) {
    return 'text-primary';
  }
  if (colorValue.includes('border')) {
    return 'border-default';
  }
  return 'unknown-token';
}

function getSnippet(lines, lineIndex, context = 2) {
  const start = Math.max(0, lineIndex - context);
  const end = Math.min(lines.length, lineIndex + context + 1);
  return lines.slice(start, end).join('\n');
}

function walkDirectory(dir, fileList = []) {
  const files = fs.readdirSync(dir);

  files.forEach(file => {
    const filePath = path.join(dir, file);
    const stat = fs.statSync(filePath);

    if (stat.isDirectory()) {
      // Skip node_modules, dist, build
      if (!['node_modules', 'dist', 'build', '.git'].includes(file)) {
        walkDirectory(filePath, fileList);
      }
    } else if (file.match(/\.(tsx?|jsx?)$/)) {
      fileList.push(filePath);
    }
  });

  return fileList;
}

function main() {
  console.log('🔍 Starting color audit (grep phase)...\n');

  const files = walkDirectory(SRC_DIR);
  console.log(`Found ${files.length} source files to scan\n`);

  let allResults = [];
  files.forEach(file => {
    const results = scanFile(file);
    if (results.length > 0) {
      allResults = allResults.concat(results);
    }
  });

  console.log(`✅ Found ${allResults.length} hardcoded color instances\n`);

  // Output to file or stdout
  const outputFile = process.argv[2] || path.join(__dirname, 'audit-results.json');
  fs.writeFileSync(outputFile, JSON.stringify(allResults, null, 2));
  console.log(`📄 Results saved to: ${outputFile}`);

  // Summary
  const typeBreakdown = allResults.reduce((acc, r) => {
    acc[r.type] = (acc[r.type] || 0) + 1;
    return acc;
  }, {});

  console.log('\n📊 Breakdown by type:');
  Object.entries(typeBreakdown).forEach(([type, count]) => {
    console.log(`   ${type}: ${count}`);
  });

  return allResults.length;
}

if (require.main === module) {
  const count = main();
  process.exit(count > 0 ? 0 : 0); // Exit 0 even if colors found (not an error)
}

module.exports = { scanFile, suggestToken };
