#!/usr/bin/env node

/**
 * Color Audit Script - AST Phase
 * 
 * Scans codebase for hardcoded colors using TypeScript Compiler API.
 * Finds colors in: template literals, computed values, style objects
 * 
 * Usage: node scripts/audit-colors-ast.js [outputFile]
 */

const fs = require('fs');
const path = require('path');
const ts = require('typescript');

const SRC_DIR = path.join(__dirname, '..', 'src');

function analyzeFile(filePath) {
  const results = [];
  const content = fs.readFileSync(filePath, 'utf-8');
  const sourceFile = ts.createSourceFile(
    filePath,
    content,
    ts.ScriptTarget.Latest,
    true
  );

  function visit(node) {
    // Check string literals for color patterns
    if (ts.isStringLiteral(node)) {
      const value = node.text;
      
      // Check for hex colors
      const hexMatch = value.match(/#[0-9A-Fa-f]{6}/);
      if (hexMatch) {
        const { line, character } = sourceFile.getLineAndCharacterOfPosition(node.getStart());
        results.push({
          filePath: filePath.replace(/\\/g, '/'),
          line: line + 1,
          column: character,
          originalValue: hexMatch[0],
          type: 'hex',
          suggestedToken: suggestToken(hexMatch[0]),
          context: 'string-literal',
          snippet: getSnippet(content, line),
          confidence: 0.7,
        });
      }

      // Check for rgb/rgba
      const rgbMatch = value.match(/rgba?\([^)]+\)/);
      if (rgbMatch) {
        const { line, character } = sourceFile.getLineAndCharacterOfPosition(node.getStart());
        results.push({
          filePath: filePath.replace(/\\/g, '/'),
          line: line + 1,
          column: character,
          originalValue: rgbMatch[0],
          type: value.includes('rgba') ? 'rgba' : 'rgb',
          suggestedToken: suggestToken(rgbMatch[0]),
          context: 'string-literal',
          snippet: getSnippet(content, line),
          confidence: 0.7,
        });
      }
    }

    // Check template literals for color patterns
    if (ts.isTemplateExpression(node) || ts.isNoSubstitutionTemplateLiteral(node)) {
      const text = node.getText();
      const hexMatch = text.match(/#[0-9A-Fa-f]{6}/);
      if (hexMatch) {
        const { line, character } = sourceFile.getLineAndCharacterOfPosition(node.getStart());
        results.push({
          filePath: filePath.replace(/\\/g, '/'),
          line: line + 1,
          column: character,
          originalValue: hexMatch[0],
          type: 'hex',
          suggestedToken: suggestToken(hexMatch[0]),
          context: 'template-literal',
          snippet: getSnippet(content, line),
          confidence: 0.6,
        });
      }
    }

    ts.forEachChild(node, visit);
  }

  visit(sourceFile);
  return results;
}

function suggestToken(colorValue) {
  const lower = colorValue.toLowerCase();
  
  if (lower.includes('#fff') || lower.includes('255, 255, 255')) {
    return 'bg-surface';
  }
  if (lower.includes('#000') || lower.includes('0, 0, 0')) {
    return 'bg-primary';
  }
  if (lower.match(/#[4-5][a-f0-9]{5}/)) {
    return 'text-secondary';
  }
  if (lower.match(/#[1-3][a-f0-9]{5}/)) {
    return 'text-primary';
  }
  if (lower.includes('rgba') && lower.includes('0.5')) {
    return 'bg-overlay-dark';
  }
  
  return 'unknown-token';
}

function getSnippet(content, lineIndex, context = 2) {
  const lines = content.split('\n');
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
  console.log('🔍 Starting color audit (AST phase)...\n');

  const files = walkDirectory(SRC_DIR);
  console.log(`Found ${files.length} source files to analyze\n`);

  let allResults = [];
  files.forEach(file => {
    try {
      const results = analyzeFile(file);
      if (results.length > 0) {
        allResults = allResults.concat(results);
      }
    } catch (error) {
      console.warn(`⚠️  Error analyzing ${file}: ${error.message}`);
    }
  });

  console.log(`✅ Found ${allResults.length} additional color instances (AST)\n`);

  const outputFile = process.argv[2] || path.join(__dirname, 'audit-results-ast.json');
  fs.writeFileSync(outputFile, JSON.stringify(allResults, null, 2));
  console.log(`📄 Results saved to: ${outputFile}`);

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
  main();
}

module.exports = { analyzeFile, suggestToken };
