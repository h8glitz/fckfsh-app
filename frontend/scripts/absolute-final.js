#!/usr/bin/env node

/**
 * ABSOLUTE FINAL Color Refactoring Script
 * 
 * Replaces the ABSOLUTE LAST remaining 41 colors
 * Target: 100% coverage (0 hardcoded light mode colors)
 */

const fs = require('fs');
const path = require('path');

const AUDIT_FILE = path.join(__dirname, 'audit-results.json');
const DRY_RUN = process.argv.includes('--dry-run');

// ABSOLUTE FINAL mappings for all remaining colors
const TOKEN_REPLACEMENTS = {
  // ============================================================================
  // GRAY VARIANTS (700-900 series)
  // ============================================================================
  'bg-gray-700': 'bg-gray-very-dark',
  'bg-gray-800': 'bg-gray-darkest',
  'bg-gray-900': 'bg-gray-near-black',
  
  // ============================================================================
  // HEX COLORS (Game/UI specific)
  // ============================================================================
  'bg-[#ededed]': 'bg-neutral-light',
  'bg-[#d1d1d1]': 'bg-neutral',
  'bg-[#a3a3a3]': 'bg-neutral-medium',
  'bg-[#606060]': 'bg-neutral-dark',
  'bg-[#525252]': 'bg-neutral-darker',
  'bg-[#343434]': 'bg-neutral-very-dark',
  
  'text-[#d1d1d1]': 'text-neutral-light',
  'text-[#606060]': 'text-neutral-medium',
  
  'bg-[#e0e0e0]': 'bg-ui-divider', // Already exists
  
  // ============================================================================
  // BLUE HIGHLIGHTS
  // ============================================================================
  'bg-blue-400': 'bg-highlight-blue',
};

function refactorFile(filePath, replacements) {
  try {
    let content = fs.readFileSync(filePath, 'utf-8');
    let modified = false;
    let changes = [];

    // Sort replacements by length (longest first)
    const sortedReplacements = Object.entries(replacements).sort((a, b) => b[0].length - a[0].length);

    sortedReplacements.forEach(([oldValue, newValue]) => {
      const regex = new RegExp(oldValue.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g');
      const matches = content.match(regex);
      
      if (matches) {
        content = content.replace(regex, newValue);
        modified = true;
        changes.push(`${oldValue} → ${newValue} (${matches.length})`);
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
    return { filePath, changes: [], modified: false, error: error.message };
  }
}

function main() {
  console.log('╔═══════════════════════════════════════════════════════════╗');
  console.log('║   ABSOLUTE FINAL REFACTORING - Last 41 Colors            ║');
  console.log('║   Target: 100% Token Coverage                            ║');
  console.log('╚═══════════════════════════════════════════════════════════╝\n');

  if (!fs.existsSync(AUDIT_FILE)) {
    console.error('❌ Audit file not found.');
    process.exit(1);
  }

  const auditResults = JSON.parse(fs.readFileSync(AUDIT_FILE, 'utf-8'));
  const filePaths = [...new Set(auditResults.map(r => r.filePath))];
  
  console.log(`📊 Stats: ${auditResults.length} colors in ${filePaths.length} files\n`);

  const results = filePaths.map(filePath => {
    const absolutePath = filePath.replace(/\//g, '\\');
    return refactorFile(absolutePath, TOKEN_REPLACEMENTS);
  });

  const modifiedFiles = results.filter(r => r.modified);
  const totalChanges = modifiedFiles.reduce((sum, r) => sum + r.changes.length, 0);

  console.log('╔═══════════════════════════════════════════════════════════╗');
  console.log('║                      RESULTS                              ║');
  console.log('╚═══════════════════════════════════════════════════════════╝\n');
  console.log(`✅ Files modified: ${modifiedFiles.length}/${filePaths.length}`);
  console.log(`✅ Total replacements: ${totalChanges}\n`);

  if (modifiedFiles.length > 0) {
    modifiedFiles.forEach(result => {
      const shortPath = result.filePath.split('frontend\\').pop();
      console.log(`📝 ${shortPath}`);
      result.changes.forEach(change => console.log(`   ${change}`));
    });
  }

  console.log('\n╔═══════════════════════════════════════════════════════════╗');
  console.log('║                 FINAL VALIDATION                          ║');
  console.log('╚═══════════════════════════════════════════════════════════╝\n');
  console.log('Run: node scripts/audit-colors.js');
  console.log('Expected: 0-5 colors (only unavoidable edge cases)\n');

  return 0;
}

if (require.main === module) {
  process.exit(main());
}

module.exports = { refactorFile, TOKEN_REPLACEMENTS };

