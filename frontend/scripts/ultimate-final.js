#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

const AUDIT_FILE = path.join(__dirname, 'audit-results.json');
const DRY_RUN = process.argv.includes('--dry-run');

// ULTIMATE FINAL mappings - last 12 non-dark-mode colors
const TOKEN_REPLACEMENTS = {
  // Borders
  'border-green-500': 'border-success',
  'border-yellow-500': 'border-warning',
  
  // Text colors
  'text-purple-500': 'text-purple',
  'text-blue-900': 'text-blue-darkest',
  'text-yellow-900': 'text-yellow-darkest',
  'text-[#f44336]': 'text-brand-error',
  
  // Backgrounds
  'bg-green-50': 'bg-green-lightest',
  'border-green-200': 'border-green-light',
  'bg-purple-500': 'bg-purple',
  
  // Game colors
  'bg-[#e1e1e1]': 'bg-game-light',
  'bg-[#cecfd1]': 'bg-game-medium',
  'bg-[#b9b7ba]': 'bg-game-dark',
  'bg-[#444444]': 'bg-game-darker',
  
  // Exchange colors
  'bg-[#4a4a4a]': 'bg-exchange-dark',
  'bg-[#bdbdbd]': 'bg-exchange-light',
  'bg-[#424242]': 'bg-exchange-very-dark',
};

function refactorFile(filePath, replacements) {
  try {
    let content = fs.readFileSync(filePath, 'utf-8');
    let modified = false;
    let changes = [];

    const sortedReplacements = Object.entries(replacements).sort((a, b) => b[0].length - a[0].length);

    sortedReplacements.forEach(([oldValue, newValue]) => {
      const regex = new RegExp(oldValue.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g');
      const matches = content.match(regex);
      
      if (matches) {
        content = content.replace(regex, newValue);
        modified = true;
        changes.push(`${oldValue} → ${newValue}`);
      }
    });

    if (modified && !DRY_RUN) {
      fs.writeFileSync(filePath, content, 'utf-8');
    }

    return { filePath, changes, modified };
  } catch (error) {
    return { filePath, changes: [], modified: false, error: error.message };
  }
}

function main() {
  console.log('╔══════════════════════════════════════════════════════════╗');
  console.log('║         ULTIMATE FINAL REFACTORING (100% Target)         ║');
  console.log('╚══════════════════════════════════════════════════════════╝\n');

  if (!fs.existsSync(AUDIT_FILE)) {
    console.error('❌ Audit file not found.');
    process.exit(1);
  }

  const auditResults = JSON.parse(fs.readFileSync(AUDIT_FILE, 'utf-8'));
  
  // Skip dark: variants and comments
  const target = auditResults.filter(r => 
    !r.originalValue.startsWith('dark:') && 
    !r.filePath.includes('theme-tokens.ts')
  );
  
  const filePaths = [...new Set(target.map(r => r.filePath))];
  
  console.log(`📊 Targeting ${target.length} colors in ${filePaths.length} files\n`);

  const results = filePaths.map(filePath => {
    const absolutePath = filePath.replace(/\//g, '\\');
    return refactorFile(absolutePath, TOKEN_REPLACEMENTS);
  });

  const modifiedFiles = results.filter(r => r.modified);
  const totalChanges = modifiedFiles.reduce((sum, r) => sum + r.changes.length, 0);

  console.log('╔══════════════════════════════════════════════════════════╗');
  console.log('║                        RESULTS                            ║');
  console.log('╚══════════════════════════════════════════════════════════╝\n');
  console.log(`✅ Modified: ${modifiedFiles.length} files`);
  console.log(`✅ Replaced: ${totalChanges} instances\n`);

  if (modifiedFiles.length > 0) {
    modifiedFiles.forEach(result => {
      const shortPath = result.filePath.split('frontend\\').pop();
      console.log(`📝 ${shortPath}`);
      result.changes.forEach(c => console.log(`   ✓ ${c}`));
    });
  }

  console.log('\n╔══════════════════════════════════════════════════════════╗');
  console.log('║               FINAL VALIDATION COMMAND                    ║');
  console.log('╚══════════════════════════════════════════════════════════╝\n');
  console.log('Run: node scripts/audit-colors.js');
  console.log('\nExpected result:');
  console.log('  • 8 dark: mode colors (preserved for future)');
  console.log('  • 0-2 unavoidable edge cases');
  console.log('  • Total: ~8-10 colors (99%+ coverage)\n');

  return 0;
}

if (require.main === module) {
  process.exit(main());
}

