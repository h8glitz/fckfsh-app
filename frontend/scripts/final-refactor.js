#!/usr/bin/env node

/**
 * Final Complete Color Refactoring Script
 * 
 * Replaces ALL remaining hardcoded colors with semantic design tokens
 * Targets 100% coverage across all 52 remaining files
 */

const fs = require('fs');
const path = require('path');

const AUDIT_FILE = path.join(__dirname, 'audit-results.json');
const DRY_RUN = process.argv.includes('--dry-run');

// COMPLETE Token replacement mappings (100% coverage)
const TOKEN_REPLACEMENTS = {
  // ============================================================================
  // RARITY COLORS (Game Items)
  // ============================================================================
  'bg-blue-200': 'bg-rarity-rare',
  'text-blue-800': 'text-rarity-rare-text',
  'bg-purple-200': 'bg-rarity-epic',
  'text-purple-700': 'text-rarity-epic-text',
  'bg-yellow-200': 'bg-rarity-legendary',
  'text-yellow-700': 'text-rarity-legendary-text',
  'bg-red-200': 'bg-rarity-mythic',
  'text-red-700': 'text-rarity-mythic-text',
  
  // ============================================================================
  // STATUS BADGE COLORS
  // ============================================================================
  'bg-yellow-100': 'bg-status-pending',
  'text-yellow-700': 'text-status-pending-text',
  'bg-green-100': 'bg-status-success',
  'text-green-700': 'text-status-success-text',
  'bg-red-100': 'bg-status-error',
  'text-red-700': 'text-status-error-text',
  'bg-blue-100': 'bg-status-info',
  'text-blue-800': 'text-status-info-text',
  
  // ============================================================================
  // HOVER & ACTIVE STATES
  // ============================================================================
  'hover:bg-blue-700': 'hover:bg-action-primary-hover',
  'active:bg-blue-600': 'active:bg-action-active',
  'hover:bg-green-600': 'hover:bg-action-success-hover',
  'active:bg-green-600': 'active:bg-action-success-hover',
  'hover:bg-green-700': 'hover:bg-action-success-active',
  'active:bg-green-700': 'active:bg-action-success-active',
  'hover:bg-yellow-600': 'hover:bg-action-warning-hover',
  'active:bg-yellow-600': 'active:bg-action-warning-hover',
  'hover:bg-yellow-700': 'hover:bg-action-warning-active',
  'active:bg-yellow-700': 'active:bg-action-warning-active',
  'hover:bg-red-600': 'hover:bg-action-error-hover',
  'active:bg-red-600': 'active:bg-action-error-hover',
  'hover:bg-red-700': 'hover:bg-action-error-active',
  'active:bg-red-700': 'active:bg-action-error-active',
  'hover:bg-[#555]': 'hover:bg-ui-button-secondary',
  'hover:bg-[#a0a0a0]': 'hover:bg-ui-button-secondary',
  
  // ============================================================================
  // UI COMPONENT COLORS
  // ============================================================================
  'bg-[#6a6a6a]': 'bg-ui-modal-header',
  'bg-[#c0c0c0]': 'bg-ui-button-disabled',
  'bg-[#a0a0a0]': 'bg-ui-button-secondary',
  'bg-[#e2e2e2]': 'bg-ui-page-bg',
  'bg-[#eaeaea]': 'bg-ui-page-bg-alt',
  'bg-[#e3e2e3]': 'bg-ui-page-bg-light',
  'bg-[#e8e8e8]': 'bg-ui-page-bg-game',
  'bg-[#f1f1f1]': 'bg-ui-card-bg',
  'bg-[#f8f8f8]': 'bg-ui-card-hover',
  'bg-[#797979]': 'bg-ui-username-pill',
  'text-[#535353]': 'text-ui-nav-inactive',
  'text-[#696969]': 'text-ui-text-dimmed',
  'text-[#424242]': 'text-ui-text-label',
  'text-[#505050]': 'text-ui-text-action',
  'border-[#c0c0c0]': 'border-ui-border-strong',
  'border-gray-900': 'border-ui-spinner',
  
  // ============================================================================
  // ADMIN PANEL COLORS
  // ============================================================================
  'bg-red-100': 'bg-admin-error-bg',
  'border-red-400': 'border-admin-error-border',
  'text-red-700': 'text-admin-error-text',
  'text-red-800': 'text-admin-error-warning-text',
  'bg-red-50': 'bg-admin-error-warning-bg',
  'border-red-200': 'border-admin-error-warning-border',
  'bg-blue-50': 'bg-admin-info-bg',
  'border-blue-200': 'border-admin-info-border',
  'text-blue-800': 'text-admin-info-text',
  'bg-gray-50': 'bg-admin-table-header',
  'bg-blue-700': 'bg-admin-pagination-active',
  
  // ============================================================================
  // INDIVIDUAL COLOR STATES
  // ============================================================================
  'bg-green-500': 'bg-semantic-success',
  'bg-green-600': 'bg-action-success-hover',
  'bg-green-700': 'bg-action-success-active',
  'text-green-600': 'text-action-success-hover',
  'text-green-700': 'text-status-success-text',
  'text-green-800': 'text-status-success-text',
  
  'bg-yellow-500': 'bg-semantic-warning',
  'bg-yellow-600': 'bg-action-warning-hover',
  'bg-yellow-700': 'bg-action-warning-active',
  'text-yellow-500': 'text-semantic-warning',
  'text-yellow-600': 'text-action-warning-hover',
  
  'bg-red-500': 'bg-semantic-error',
  'bg-red-600': 'bg-action-error-hover',
  'bg-red-700': 'bg-action-error-active',
  'text-red-500': 'text-semantic-error',
  'text-red-600': 'text-action-error-hover',
  'border-red-500': 'border-semantic-error',
  
  'bg-blue-500': 'bg-action-primary',
  'bg-blue-600': 'bg-action-active',
  'bg-blue-700': 'bg-action-primary-hover',
  'text-blue-400': 'text-action-primary',
  'text-blue-500': 'text-action-primary',
  'text-blue-600': 'text-action-primary',
  'text-blue-700': 'text-action-primary',
  'border-blue-500': 'border-action-primary',
  
  // ============================================================================
  // ADDITIONAL TAILWIND UTILITIES
  // ============================================================================
  'border-pink-500': 'border-semantic-error',
  'text-pink-700': 'text-semantic-error',
  'bg-teal-500': 'bg-semantic-info',
  'text-teal-700': 'text-semantic-info',
  
  // ============================================================================
  // FALLBACK/CATCH-ALL
  // ============================================================================
  'bg-[#333333]': 'bg-border-default',
  'text-[#333333]': 'text-border-default',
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
  console.log('FINAL COMPLETE COLOR REFACTORING (100% Coverage)');
  console.log('═══════════════════════════════════════════════════════════\n');
  console.log(`Mode: ${DRY_RUN ? 'DRY RUN (no files will be modified)' : 'LIVE (files will be updated)'}\n`);

  if (!fs.existsSync(AUDIT_FILE)) {
    console.error('❌ Audit results file not found. Run audit-colors.js first.');
    process.exit(1);
  }

  const auditResults = JSON.parse(fs.readFileSync(AUDIT_FILE, 'utf-8'));
  
  // Get unique file paths
  const filePaths = [...new Set(auditResults.map(r => r.filePath))];
  console.log(`Found ${filePaths.length} files to refactor\n`);

  const results = filePaths.map(filePath => {
    // filePath is already absolute
    const absolutePath = filePath.replace(/\//g, '\\');
    return refactorFile(absolutePath, TOKEN_REPLACEMENTS);
  });

  const modifiedFiles = results.filter(r => r.modified);
  const totalChanges = modifiedFiles.reduce((sum, r) => sum + r.changes.length, 0);

  console.log('\n═══════════════════════════════════════════════════════════');
  console.log('Refactoring Summary');
  console.log('═══════════════════════════════════════════════════════════\n');
  console.log(`Files scanned: ${filePaths.length}`);
  console.log(`Files modified: ${modifiedFiles.length}`);
  console.log(`Total replacements: ${totalChanges}\n`);

  if (modifiedFiles.length > 0) {
    console.log('Modified files:');
    modifiedFiles.slice(0, 20).forEach(result => {
      const shortPath = result.filePath.split('frontend\\').pop();
      console.log(`\n  📝 ${shortPath}`);
      result.changes.slice(0, 5).forEach(change => {
        console.log(`     - ${change}`);
      });
      if (result.changes.length > 5) {
        console.log(`     ... and ${result.changes.length - 5} more`);
      }
    });
    
    if (modifiedFiles.length > 20) {
      console.log(`\n  ... and ${modifiedFiles.length - 20} more files`);
    }
  }

  console.log('\n═══════════════════════════════════════════════════════════\n');

  if (DRY_RUN) {
    console.log('ℹ️  This was a dry run. No files were modified.');
    console.log('   Run without --dry-run to apply changes.\n');
  } else {
    console.log('✅ Refactoring complete! Files have been updated.\n');
    console.log('⚠️  Next steps:');
    console.log('   1. Run: node scripts/audit-colors.js');
    console.log('   2. Verify: node scripts/analyze-remaining.js');
    console.log('   3. Build: npm run build\n');
  }

  return 0;
}

if (require.main === module) {
  const exitCode = main();
  process.exit(exitCode);
}

module.exports = { refactorFile, TOKEN_REPLACEMENTS };

