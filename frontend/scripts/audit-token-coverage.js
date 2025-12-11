#!/usr/bin/env node

/**
 * Token Coverage Audit Script
 * 
 * Calculates token coverage and generates migration statistics.
 * Combines results from grep and AST audits.
 * 
 * Usage: node scripts/audit-token-coverage.js [--verbose]
 */

const fs = require('fs');
const path = require('path');

const AUDIT_RESULTS_GREP = path.join(__dirname, 'audit-results.json');
const AUDIT_RESULTS_AST = path.join(__dirname, 'audit-results-ast.json');

function loadAuditResults() {
  let grepResults = [];
  let astResults = [];

  if (fs.existsSync(AUDIT_RESULTS_GREP)) {
    grepResults = JSON.parse(fs.readFileSync(AUDIT_RESULTS_GREP, 'utf-8'));
  }

  if (fs.existsSync(AUDIT_RESULTS_AST)) {
    astResults = JSON.parse(fs.readFileSync(AUDIT_RESULTS_AST, 'utf-8'));
  }

  return [...grepResults, ...astResults];
}

function calculateStatistics(results) {
  const allFiles = new Set(results.map(r => r.filePath));
  const uniqueColors = new Set(results.map(r => r.originalValue));

  const typeBreakdown = results.reduce((acc, r) => {
    acc[r.type] = (acc[r.type] || 0) + 1;
    return acc;
  }, {});

  // Estimate tokens needed (consolidated colors)
  const estimatedTokens = Math.ceil(uniqueColors.size * 0.7); // ~30% consolidation

  const stats = {
    totalFiles: allFiles.size,
    filesWithColors: allFiles.size,
    totalColorInstances: results.length,
    migratedInstances: 0, // Will be updated during migration
    uniqueColors: uniqueColors.size,
    consolidatedToTokens: estimatedTokens,
    coveragePercent: 0, // Will be calculated after migration
    typeBreakdown: {
      hex: typeBreakdown.hex || 0,
      rgb: typeBreakdown.rgb || 0,
      rgba: typeBreakdown.rgba || 0,
      tailwindUtility: typeBreakdown['tailwind-utility'] || 0,
      cssVariable: typeBreakdown['css-variable'] || 0,
    },
    timestamp: new Date().toISOString(),
  };

  return stats;
}

function main() {
  const verbose = process.argv.includes('--verbose');

  console.log('========================================');
  console.log('Token Coverage Audit Report');
  console.log('========================================\n');

  const results = loadAuditResults();

  if (results.length === 0) {
    console.log('⚠️  No audit results found.');
    console.log('   Run: node scripts/audit-colors.js');
    console.log('   Run: node scripts/audit-colors-ast.js');
    console.log('\nThen run this script again.');
    return;
  }

  const stats = calculateStatistics(results);

  console.log(`Total files analyzed: ${stats.totalFiles}`);
  console.log(`Files with colors: ${stats.filesWithColors}`);
  console.log(`Total color instances: ${stats.totalColorInstances}`);
  console.log(`Migrated to tokens: ${stats.migratedInstances}`);
  console.log(`Coverage: ${stats.coveragePercent.toFixed(2)}%`);
  console.log(`\nUnique colors found: ${stats.uniqueColors}`);
  console.log(`Estimated tokens needed: ${stats.consolidatedToTokens}`);
  
  console.log('\nBreakdown by type:');
  Object.entries(stats.typeBreakdown).forEach(([type, count]) => {
    console.log(`  ${type}: ${count}`);
  });

  console.log('\n========================================');
  
  if (stats.coveragePercent === 100) {
    console.log('✅ Full token coverage achieved!');
  } else {
    console.log(`⚠️  ${stats.totalColorInstances} hardcoded colors remaining`);
    console.log('   Migration needed to reach 100% coverage');
  }
  
  console.log('========================================\n');

  // Save statistics
  const statsFile = path.join(__dirname, 'migration-stats.json');
  fs.writeFileSync(statsFile, JSON.stringify(stats, null, 2));
  console.log(`📄 Statistics saved to: ${statsFile}\n`);

  if (verbose && results.length > 0) {
    console.log('\nDetailed results:');
    results.slice(0, 10).forEach(r => {
      console.log(`\n  File: ${r.filePath}:${r.line}`);
      console.log(`  Color: ${r.originalValue}`);
      console.log(`  Suggested: ${r.suggestedToken}`);
    });
    if (results.length > 10) {
      console.log(`\n  ... and ${results.length - 10} more instances`);
    }
  }

  return stats.coveragePercent === 100 ? 0 : 1;
}

if (require.main === module) {
  const exitCode = main();
  process.exit(exitCode || 0);
}

module.exports = { calculateStatistics, loadAuditResults };
