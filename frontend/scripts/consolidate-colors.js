#!/usr/bin/env node

/**
 * Color Consolidation Utility
 * 
 * Uses Delta E CIE2000 algorithm to find perceptually similar colors
 * and consolidate them into semantic tokens.
 * 
 * Usage: node scripts/consolidate-colors.js [auditFile] [outputFile]
 */

const fs = require('fs');
const path = require('path');
const deltaE = require('delta-e');

// Convert hex to LAB color space
function hexToRgb(hex) {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result ? {
    r: parseInt(result[1], 16),
    g: parseInt(result[2], 16),
    b: parseInt(result[3], 16)
  } : null;
}

function rgbToLab(rgb) {
  // Convert RGB to XYZ
  let r = rgb.r / 255;
  let g = rgb.g / 255;
  let b = rgb.b / 255;

  r = r > 0.04045 ? Math.pow((r + 0.055) / 1.055, 2.4) : r / 12.92;
  g = g > 0.04045 ? Math.pow((g + 0.055) / 1.055, 2.4) : g / 12.92;
  b = b > 0.04045 ? Math.pow((b + 0.055) / 1.055, 2.4) : b / 12.92;

  const x = (r * 0.4124 + g * 0.3576 + b * 0.1805) * 100;
  const y = (r * 0.2126 + g * 0.7152 + b * 0.0722) * 100;
  const z = (r * 0.0193 + g * 0.1192 + b * 0.9505) * 100;

  // Convert XYZ to LAB
  const xn = 95.047;
  const yn = 100.000;
  const zn = 108.883;

  let fx = x / xn;
  let fy = y / yn;
  let fz = z / zn;

  fx = fx > 0.008856 ? Math.pow(fx, 1/3) : (7.787 * fx + 16/116);
  fy = fy > 0.008856 ? Math.pow(fy, 1/3) : (7.787 * fy + 16/116);
  fz = fz > 0.008856 ? Math.pow(fz, 1/3) : (7.787 * fz + 16/116);

  const L = (116 * fy) - 16;
  const A = 500 * (fx - fy);
  const B = 200 * (fy - fz);

  return { L, A, B };
}

function consolidateColors(hexColors, threshold = 2.0) {
  const groups = [];
  const processed = new Set();

  hexColors.forEach(hexColor => {
    if (processed.has(hexColor)) return;

    const rgb = hexToRgb(hexColor);
    if (!rgb) return;

    const lab = rgbToLab(rgb);

    // Find matching group
    let matchingGroup = null;
    for (const group of groups) {
      const groupRgb = hexToRgb(group.representativeColor);
      const groupLab = rgbToLab(groupRgb);
      
      const diff = deltaE.getDeltaE00(lab, groupLab);
      
      if (diff < threshold) {
        matchingGroup = group;
        break;
      }
    }

    if (matchingGroup) {
      matchingGroup.similarColors.push(hexColor);
      processed.add(hexColor);
    } else {
      groups.push({
        representativeColor: hexColor,
        similarColors: [hexColor],
        suggestedToken: generateTokenName(hexColor, groups.length),
        count: 1,
      });
      processed.add(hexColor);
    }
  });

  return groups;
}

function generateTokenName(hexColor, index) {
  const rgb = hexToRgb(hexColor);
  const brightness = (rgb.r * 299 + rgb.g * 587 + rgb.b * 114) / 1000;

  // Determine if it's a grayscale color
  const isGray = Math.abs(rgb.r - rgb.g) < 10 && Math.abs(rgb.g - rgb.b) < 10;

  if (hexColor.toLowerCase() === '#ffffff') {
    return 'bg-surface';
  }
  if (hexColor.toLowerCase() === '#000000') {
    return 'bg-primary';
  }

  if (isGray) {
    if (brightness > 200) return 'bg-secondary';
    if (brightness > 100) return 'text-secondary';
    if (brightness > 50) return 'text-hint';
    return 'text-primary';
  }

  return `color-${index + 1}`;
}

function main() {
  const auditFile = process.argv[2] || path.join(__dirname, 'audit-results.json');
  const outputFile = process.argv[3] || path.join(__dirname, 'consolidation-report.json');

  if (!fs.existsSync(auditFile)) {
    console.error(`❌ Audit file not found: ${auditFile}`);
    console.log('   Run: node scripts/audit-colors.js first');
    process.exit(1);
  }

  console.log('🎨 Starting color consolidation...\n');

  const auditResults = JSON.parse(fs.readFileSync(auditFile, 'utf-8'));
  
  // Extract unique hex colors
  const hexColors = [...new Set(
    auditResults
      .filter(r => r.type === 'hex')
      .map(r => r.originalValue.match(/#[0-9A-Fa-f]{6}/)?.[0])
      .filter(Boolean)
  )];

  console.log(`Found ${hexColors.length} unique hex colors`);

  const groups = consolidateColors(hexColors, 2.0);

  console.log(`Consolidated into ${groups.length} color groups\n`);

  // Calculate savings
  const totalColors = hexColors.length;
  const consolidatedTokens = groups.length;
  const savings = ((totalColors - consolidatedTokens) / totalColors * 100).toFixed(1);

  console.log(`📊 Consolidation Results:`);
  console.log(`   Original colors: ${totalColors}`);
  console.log(`   Consolidated tokens: ${consolidatedTokens}`);
  console.log(`   Reduction: ${savings}%\n`);

  // Prepare report
  const report = {
    totalColors: totalColors,
    consolidatedTokens: consolidatedTokens,
    reductionPercent: parseFloat(savings),
    threshold: 2.0,
    groups: groups.map(g => ({
      ...g,
      count: g.similarColors.length,
    })),
    timestamp: new Date().toISOString(),
  };

  fs.writeFileSync(outputFile, JSON.stringify(report, null, 2));
  console.log(`📄 Consolidation report saved to: ${outputFile}\n`);

  // Show sample groupings
  console.log('Sample groupings:');
  groups.slice(0, 5).forEach(g => {
    console.log(`\n  Token: ${g.suggestedToken}`);
    console.log(`  Representative: ${g.representativeColor}`);
    if (g.similarColors.length > 1) {
      console.log(`  Similar: ${g.similarColors.join(', ')}`);
    }
  });

  if (groups.length > 5) {
    console.log(`\n  ... and ${groups.length - 5} more groups`);
  }

  return 0;
}

if (require.main === module) {
  main();
}

module.exports = { consolidateColors, hexToRgb, rgbToLab };

