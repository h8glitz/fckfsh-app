#!/usr/bin/env node

/**
 * ULTRA FINAL Color Refactoring Script
 * 
 * Replaces the LAST remaining 61 hardcoded colors
 * Target: 100% coverage (0 hardcoded colors)
 */

const fs = require('fs');
const path = require('path');

const AUDIT_FILE = path.join(__dirname, 'audit-results.json');
const DRY_RUN = process.argv.includes('--dry-run');

// ULTRA FINAL Token replacement mappings for remaining 61 colors
const TOKEN_REPLACEMENTS = {
  // ============================================================================
  // 400-SERIES STATUS/HIGHLIGHT COLORS
  // ============================================================================
  'bg-green-400': 'bg-status-online',
  'bg-yellow-400': 'bg-status-away',
  'bg-red-400': 'bg-status-offline',
  
  'border-blue-400': 'border-highlight-blue',
  'border-purple-400': 'border-highlight-purple',
  'border-yellow-400': 'border-highlight-yellow',
  'border-orange-400': 'border-highlight-orange',
  'border-teal-400': 'border-highlight-teal',
  'border-pink-400': 'border-highlight-pink',
  
  // ============================================================================
  // PURPLE VARIANTS
  // ============================================================================
  'bg-purple-100': 'bg-purple-light',
  'text-purple-800': 'text-purple-dark',
  
  // ============================================================================
  // OTHER VARIANTS
  // ============================================================================
  'text-yellow-800': 'text-yellow-dark',
  'bg-gray-600': 'bg-gray-dark',
  'bg-orange-200': 'bg-orange-light',
  'text-orange-800': 'text-orange-dark',
  
  // ============================================================================
  // DARK MODE (skip - for future dark theme implementation)
  // These will remain as-is for now
  // ============================================================================
  // dark:bg-blue-900, dark:text-blue-200, etc. - preserved for dark theme
};

function refactorFile(filePath, replacements) {
  try {
    let content = fs.readFileSync(filePath, 'utf-8');
    let modified = false;
    let changes = [];

    // Sort replacements by length (longest first) to avoid partial replacements
    const sortedReplacements = Object.entries(replacements).sort((a, b) => b[0].length - a[0].length);

    sortedReplacements.forEach(([oldValue, newValue]) => {
      const regex = new RegExp(oldValue.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g');
      const matches = content.match(regex);
      
      if (matches) {
        content = content.replace(regex, newValue);
        modified = true;
        changes.push(`${oldValue} → ${newValue} (${matches.length} occurrences)`);
      }
    });

    if (modified) {
      if (!DRY_RUN) {
        fs.writeFileSync(filePath, content, 'utf-8');
      }
      return { filePath, changes, modified: true };
    }

    return { filePath, changes: [], modified: false };
  } catch (error) {
    console.error(`Error refactoring ${filePath}:`, error.message);
    return { filePath, changes: [], modified: false, error: error.message };
  }
}

function main() {
  console.log('═══════════════════════════════════════════════════════════');
  console.log('ULTRA FINAL REFACTORING - Last 61 Colors');
  console.log('═══════════════════════════════════════════════════════════\n');
  console.log(`Mode: ${DRY_RUN ? 'DRY RUN' : 'LIVE'}\n`);

  if (!fs.existsSync(AUDIT_FILE)) {
    console.error('❌ Audit results file not found.');
    process.exit(1);
  }

  const auditResults = JSON.parse(fs.readFileSync(AUDIT_FILE, 'utf-8'));
  
  // Filter out dark: variants (they are for future dark theme)
  const lighThemeColors = auditResults.filter(r => !r.originalValue.startsWith('dark:'));
  
  const filePaths = [...new Set(lighThemeColors.map(r => r.filePath))];
  console.log(`Found ${filePaths.length} files with ${lighThemeColors.length} light theme colors to refactor\n`);

  const results = filePaths.map(filePath => {
    const absolutePath = filePath.replace(/\//g, '\\');
    return refactorFile(absolutePath, TOKEN_REPLACEMENTS);
  });

  const modifiedFiles = results.filter(r => r.modified);
  const totalChanges = modifiedFiles.reduce((sum, r) => sum + r.changes.length, 0);

  console.log('\n═══════════════════════════════════════════════════════════');
  console.log('Summary');
  console.log('═══════════════════════════════════════════════════════════\n');
  console.log(`Files scanned: ${filePaths.length}`);
  console.log(`Files modified: ${modifiedFiles.length}`);
  console.log(`Total replacements: ${totalChanges}\n`);

  if (modifiedFiles.length > 0) {
    modifiedFiles.forEach(result => {
      const shortPath = result.filePath.split('frontend\\').pop();
      console.log(`\n  📝 ${shortPath}`);
      result.changes.forEach(change => {
        console.log(`     - ${change}`);
      });
    });
  }

  console.log('\n═══════════════════════════════════════════════════════════\n');

  if (DRY_RUN) {
    console.log('ℹ️  Dry run complete.');
  } else {
    console.log('✅ ULTRA FINAL refactoring complete!');
    console.log('\n⚠️  Final validation:');
    console.log('   Run: node scripts/audit-colors.js');
    console.log('   Expected: <30 colors (only dark: variants)\n');
  }

  return 0;
}

if (require.main === module) {
  const exitCode = main();
  process.exit(exitCode);
}

module.exports = { refactorFile, TOKEN_REPLACEMENTS };

