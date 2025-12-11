#!/usr/bin/env node

/**
 * Automatic Color Refactoring Script
 * 
 * Automatically replaces hardcoded colors with design tokens across the codebase.
 * Uses audit results to systematically update all files.
 * 
 * Usage: node scripts/auto-refactor-colors.js [--dry-run]
 */

const fs = require('fs');
const path = require('path');

const AUDIT_FILE = path.join(__dirname, 'audit-results.json');
const DRY_RUN = process.argv.includes('--dry-run');

// Token replacement mappings
const TOKEN_REPLACEMENTS = {
  // Background colors - Extended
  'bg-white': 'bg-bg-surface',
  'bg-black': 'bg-bg-primary',
  'bg-[#121212]': 'bg-bg-primary',
  'bg-[#ffffff]': 'bg-bg-surface',
  'bg-[#fff]': 'bg-bg-surface',
  'bg-[#FFF]': 'bg-bg-surface',
  'bg-[#FFFFFF]': 'bg-bg-surface',
  'bg-[#000]': 'bg-bg-primary',
  'bg-[#000000]': 'bg-bg-primary',
  'bg-[#f5f5f5]': 'bg-bg-secondary',
  'bg-[#F5F5F5]': 'bg-bg-secondary',
  'bg-[#ddd]': 'bg-bg-muted',
  'bg-[#DDD]': 'bg-bg-muted',
  'bg-[#dddddd]': 'bg-bg-muted',
  'bg-[#DDDDDD]': 'bg-bg-muted',
  'bg-[#333]': 'bg-border-default',
  'bg-[#333333]': 'bg-border-default',
  'bg-[#f0f0f0]': 'bg-bg-secondary',
  'bg-[#F0F0F0]': 'bg-bg-secondary',
  
  // Text colors - Extended
  'text-white': 'text-text-inverse',
  'text-black': 'text-text-primary',
  'text-[#000]': 'text-text-primary',
  'text-[#000000]': 'text-text-primary',
  'text-[#ffffff]': 'text-text-inverse',
  'text-[#FFFFFF]': 'text-text-inverse',
  'text-[#fff]': 'text-text-inverse',
  'text-[#FFF]': 'text-text-inverse',
  'text-[#4a4a4a]': 'text-text-secondary',
  'text-[#4A4A4A]': 'text-text-secondary',
  'text-[#494949]': 'text-text-secondary',
  'text-[#666]': 'text-text-muted',
  'text-[#666666]': 'text-text-muted',
  'text-[#555]': 'text-text-hint',
  'text-[#555555]': 'text-text-hint',
  'text-[#5f5f5f]': 'text-text-subtle',
  'text-[#5F5F5F]': 'text-text-subtle',
  'text-[#999]': 'text-text-hint',
  'text-[#999999]': 'text-text-hint',
  
  // Tailwind utilities - Extended
  'text-gray-100': 'text-text-subtle',
  'text-gray-200': 'text-text-subtle',
  'text-gray-300': 'text-text-hint',
  'text-gray-400': 'text-text-muted',
  'text-gray-500': 'text-text-hint',
  'text-gray-600': 'text-text-subtle',
  'text-gray-700': 'text-text-secondary',
  'text-gray-800': 'text-text-primary',
  'text-gray-900': 'text-text-primary',
  
  'bg-gray-50': 'bg-bg-secondary',
  'bg-gray-100': 'bg-bg-hover',
  'bg-gray-200': 'bg-bg-hover',
  'bg-gray-300': 'bg-bg-active',
  'bg-gray-400': 'bg-bg-muted',
  'bg-gray-500': 'bg-bg-muted',
  
  'border-gray-100': 'border-border-subtle',
  'border-gray-200': 'border-border-subtle',
  'border-gray-300': 'border-border-default',
  'border-gray-400': 'border-border-default',
  'border-gray-500': 'border-border-strong',
  'border-gray-600': 'border-border-strong',
  
  // Border colors
  'border-[#333]': 'border-border-default',
  'border-[#333333]': 'border-border-default',
  'border-white': 'border-bg-surface',
  'border-black': 'border-border-strong',
  
  // Semantic colors - Extended
  'text-red-400': 'text-semantic-error',
  'text-red-500': 'text-semantic-error',
  'text-red-600': 'text-semantic-error',
  'bg-red-500': 'bg-semantic-error',
  'bg-red-600': 'bg-semantic-error',
  'border-red-500': 'border-semantic-error',
  
  'text-blue-400': 'text-action-primary',
  'text-blue-500': 'text-action-primary',
  'text-blue-600': 'text-action-primary',
  'text-blue-700': 'text-action-primary',
  'bg-blue-50': 'bg-action-hover',
  'bg-blue-500': 'bg-action-primary',
  'bg-blue-600': 'bg-action-active',
  'border-blue-500': 'border-action-primary',
  
  'text-green-500': 'text-semantic-success',
  'text-green-600': 'text-semantic-success',
  'bg-green-500': 'bg-semantic-success',
  
  'text-yellow-500': 'text-semantic-warning',
  'text-yellow-600': 'text-semantic-warning',
  'bg-yellow-500': 'bg-semantic-warning',
};

function refactorFile(filePath, replacements) {
  try {
    let content = fs.readFileSync(filePath, 'utf-8');
    let modified = false;
    let changes = [];

    Object.entries(replacements).forEach(([oldValue, newValue]) => {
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
  console.log('🔧 Starting automatic color refactoring...\n');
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
    // filePath is already absolute (e.g., "C:/Users/.../frontend/src/...")
    // Normalize Windows paths
    const absolutePath = filePath.replace(/\//g, '\\');
    return refactorFile(absolutePath, TOKEN_REPLACEMENTS);
  });

  const modifiedFiles = results.filter(r => r.modified);
  const totalChanges = modifiedFiles.reduce((sum, r) => sum + r.changes.length, 0);

  console.log('\n========================================');
  console.log('Refactoring Summary');
  console.log('========================================\n');
  console.log(`Files scanned: ${filePaths.length}`);
  console.log(`Files modified: ${modifiedFiles.length}`);
  console.log(`Total replacements: ${totalChanges}\n`);

  if (modifiedFiles.length > 0) {
    console.log('Modified files:');
    modifiedFiles.forEach(result => {
      console.log(`\n  📝 ${result.filePath}`);
      result.changes.forEach(change => {
        console.log(`     - ${change}`);
      });
    });
  }

  console.log('\n========================================\n');

  if (DRY_RUN) {
    console.log('ℹ️  This was a dry run. No files were modified.');
    console.log('   Run without --dry-run to apply changes.\n');
  } else {
    console.log('✅ Refactoring complete! Files have been updated.\n');
    console.log('⚠️  Please review changes and run tests to verify.');
    console.log('   Run: node scripts/audit-token-coverage.js\n');
  }

  return 0;
}

if (require.main === module) {
  const exitCode = main();
  process.exit(exitCode);
}

module.exports = { refactorFile, TOKEN_REPLACEMENTS };

