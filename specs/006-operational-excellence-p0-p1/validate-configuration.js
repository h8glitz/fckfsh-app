#!/usr/bin/env node
/**
 * Automated Configuration Validation Script
 * Validates that all Operational Excellence features are properly configured
 * 
 * Usage: node validate-configuration.js
 */

const fs = require('fs');
const path = require('path');

// Colors for console output
const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[36m',
};

const log = {
  success: (msg) => console.log(`${colors.green}✓${colors.reset} ${msg}`),
  error: (msg) => console.log(`${colors.red}✗${colors.reset} ${msg}`),
  warning: (msg) => console.log(`${colors.yellow}⚠${colors.reset} ${msg}`),
  info: (msg) => console.log(`${colors.blue}ℹ${colors.reset} ${msg}`),
  section: (msg) => console.log(`\n${colors.blue}══════ ${msg} ══════${colors.reset}\n`),
};

let totalChecks = 0;
let passedChecks = 0;
let failedChecks = 0;
let warningChecks = 0;

function check(condition, successMsg, errorMsg) {
  totalChecks++;
  if (condition) {
    log.success(successMsg);
    passedChecks++;
    return true;
  } else {
    log.error(errorMsg);
    failedChecks++;
    return false;
  }
}

function warn(condition, successMsg, warningMsg) {
  totalChecks++;
  if (condition) {
    log.success(successMsg);
    passedChecks++;
    return true;
  } else {
    log.warning(warningMsg);
    warningChecks++;
    return false;
  }
}

function fileExists(filePath) {
  return fs.existsSync(filePath);
}

function fileContains(filePath, searchString) {
  if (!fileExists(filePath)) return false;
  const content = fs.readFileSync(filePath, 'utf-8');
  return content.includes(searchString);
}

function packageHasDependency(packageJsonPath, depName) {
  if (!fileExists(packageJsonPath)) return false;
  const pkg = JSON.parse(fs.readFileSync(packageJsonPath, 'utf-8'));
  return (pkg.dependencies && pkg.dependencies[depName]) || 
         (pkg.devDependencies && pkg.devDependencies[depName]);
}

// ============================================================
// VALIDATION CHECKS
// ============================================================

log.section('P0 Security - Dependencies');

const backendPackageJson = path.join(__dirname, '../../backend/package.json');
check(
  packageHasDependency(backendPackageJson, 'express-rate-limit'),
  'express-rate-limit installed',
  'express-rate-limit NOT installed'
);

check(
  packageHasDependency(backendPackageJson, 'helmet'),
  'helmet installed',
  'helmet NOT installed'
);

check(
  packageHasDependency(backendPackageJson, 'express-validator'),
  'express-validator installed',
  'express-validator NOT installed'
);

log.section('P0 Security - Configuration');

const serverJs = path.join(__dirname, '../../backend/server.js');
check(
  fileContains(serverJs, 'rateLimit'),
  'Rate limiting configured in server.js',
  'Rate limiting NOT found in server.js'
);

check(
  fileContains(serverJs, 'helmet'),
  'Helmet.js configured in server.js',
  'Helmet.js NOT found in server.js'
);

const authValidation = path.join(__dirname, '../../backend/modules/auth/validation/authValidation.js');
check(
  fileExists(authValidation),
  'Auth validation schemas exist',
  'Auth validation schemas NOT found'
);

log.section('P1 Logging - Dependencies & Configuration');

check(
  packageHasDependency(backendPackageJson, 'winston'),
  'winston installed',
  'winston NOT installed'
);

const winstonConfig = path.join(__dirname, '../../backend/config/winston.js');
check(
  fileExists(winstonConfig),
  'Winston configuration file exists',
  'Winston configuration NOT found'
);

check(
  fileContains(winstonConfig, 'format.json'),
  'Winston configured for JSON logging',
  'Winston NOT configured for JSON logging'
);

log.section('P1 Error Tracking - Sentry');

check(
  packageHasDependency(backendPackageJson, '@sentry/node'),
  '@sentry/node installed',
  '@sentry/node NOT installed'
);

const frontendPackageJson = path.join(__dirname, '../../frontend/package.json');
check(
  packageHasDependency(frontendPackageJson, '@sentry/react'),
  '@sentry/react installed',
  '@sentry/react NOT installed'
);

const sentryConfig = path.join(__dirname, '../../backend/config/sentry.js');
check(
  fileExists(sentryConfig),
  'Sentry backend configuration exists',
  'Sentry backend configuration NOT found'
);

const instrumentJs = path.join(__dirname, '../../backend/instrument.js');
check(
  fileExists(instrumentJs),
  'Sentry instrumentation file exists',
  'Sentry instrumentation NOT found'
);

log.section('P1 CI/CD - GitHub Actions');

const ciWorkflow = path.join(__dirname, '../../.github/workflows/ci.yml');
check(
  fileExists(ciWorkflow),
  'GitHub Actions CI workflow exists',
  'GitHub Actions CI workflow NOT found'
);

check(
  fileContains(ciWorkflow, 'npm test'),
  'CI runs tests',
  'CI does NOT run tests'
);

check(
  fileContains(ciWorkflow, 'npm run lint'),
  'CI runs linting',
  'CI does NOT run linting'
);

check(
  fileContains(ciWorkflow, 'prettier'),
  'CI checks Prettier formatting',
  'CI does NOT check Prettier formatting'
);

log.section('P1 API Documentation - Swagger');

check(
  packageHasDependency(backendPackageJson, 'swagger-jsdoc'),
  'swagger-jsdoc installed',
  'swagger-jsdoc NOT installed'
);

check(
  packageHasDependency(backendPackageJson, 'swagger-ui-express'),
  'swagger-ui-express installed',
  'swagger-ui-express NOT installed'
);

const swaggerConfig = path.join(__dirname, '../../backend/config/swagger.js');
check(
  fileExists(swaggerConfig),
  'Swagger configuration exists',
  'Swagger configuration NOT found'
);

check(
  fileContains(serverJs, 'swagger'),
  'Swagger UI integrated in server.js',
  'Swagger UI NOT integrated in server.js'
);

const authRoutes = path.join(__dirname, '../../backend/modules/auth/routes/authRoutes.js');
check(
  fileContains(authRoutes, '@swagger'),
  'API endpoints documented (auth module)',
  'API endpoints NOT documented in auth module'
);

log.section('P1 Code Formatting - Prettier');

check(
  packageHasDependency(backendPackageJson, 'prettier'),
  'prettier installed (backend)',
  'prettier NOT installed (backend)'
);

check(
  packageHasDependency(frontendPackageJson, 'prettier'),
  'prettier installed (frontend)',
  'prettier NOT installed (frontend)'
);

const prettierrc = path.join(__dirname, '../../.prettierrc');
check(
  fileExists(prettierrc),
  'Prettier configuration exists',
  'Prettier configuration NOT found'
);

const prettierignore = path.join(__dirname, '../../.prettierignore');
check(
  fileExists(prettierignore),
  'Prettier ignore file exists',
  'Prettier ignore file NOT found'
);

const backendEslint = path.join(__dirname, '../../backend/eslint.config.js');
check(
  fileContains(backendEslint, 'prettier'),
  'ESLint integrated with Prettier (backend)',
  'ESLint NOT integrated with Prettier (backend)'
);

log.section('Integration Tests');

const authIntegrationTest = path.join(__dirname, '../../backend/tests/integration/auth.integration.test.js');
check(
  fileExists(authIntegrationTest),
  'Auth integration tests exist',
  'Auth integration tests NOT found'
);

const brandIntegrationTest = path.join(__dirname, '../../backend/tests/integration/brand.integration.test.js');
check(
  fileExists(brandIntegrationTest),
  'Brand integration tests exist',
  'Brand integration tests NOT found'
);

const fileStorageIntegrationTest = path.join(__dirname, '../../backend/tests/integration/file-storage.integration.test.js');
check(
  fileExists(fileStorageIntegrationTest),
  'File-storage integration tests exist',
  'File-storage integration tests NOT found'
);

const shopIntegrationTest = path.join(__dirname, '../../backend/tests/integration/shop.integration.test.js');
check(
  fileExists(shopIntegrationTest),
  'Shop integration tests exist',
  'Shop integration tests NOT found'
);

const showIntegrationTest = path.join(__dirname, '../../backend/tests/integration/show.integration.test.js');
check(
  fileExists(showIntegrationTest),
  'Show integration tests exist',
  'Show integration tests NOT found'
);

log.section('Documentation');

const implementationComplete = path.join(__dirname, 'IMPLEMENTATION_COMPLETE.md');
check(
  fileExists(implementationComplete),
  'Implementation report exists',
  'Implementation report NOT found'
);

const quickSummary = path.join(__dirname, 'QUICK_SUMMARY.md');
check(
  fileExists(quickSummary),
  'Quick summary exists',
  'Quick summary NOT found'
);

const finalReport = path.join(__dirname, 'FINAL_SESSION_REPORT.md');
check(
  fileExists(finalReport),
  'Final session report exists',
  'Final session report NOT found'
);

// ============================================================
// SUMMARY
// ============================================================

log.section('Validation Summary');

console.log(`Total checks: ${totalChecks}`);
console.log(`${colors.green}Passed: ${passedChecks}${colors.reset}`);
console.log(`${colors.red}Failed: ${failedChecks}${colors.reset}`);
console.log(`${colors.yellow}Warnings: ${warningChecks}${colors.reset}`);

const successRate = ((passedChecks / totalChecks) * 100).toFixed(1);
console.log(`\nSuccess rate: ${successRate}%`);

if (failedChecks === 0) {
  log.success('\n✓ ALL CONFIGURATION CHECKS PASSED!');
  log.info('Your implementation is properly configured.');
  log.info('Next steps:');
  log.info('  1. Start backend: cd backend && npm start');
  log.info('  2. Visit Swagger UI: http://localhost:3001/api-docs');
  log.info('  3. Run tests: cd backend && npm test');
  log.info('  4. Deploy to staging when ready');
  process.exit(0);
} else {
  log.error('\n✗ SOME CONFIGURATION CHECKS FAILED!');
  log.info('Please review the errors above and fix the issues.');
  log.info('Then run this script again to validate.');
  process.exit(1);
}

