#!/usr/bin/env node
/**
 * Credential Generation Helper Script
 * 
 * Generates cryptographically secure credentials for P0 security requirements.
 * 
 * Usage:
 *   node scripts/generate-credentials.js
 * 
 * ⚠️ Security Notice:
 * - DO NOT commit generated credentials to Git
 * - Store credentials in backend/.env (gitignored)
 * - Update credential rotation log with dates
 * - Test each credential after updating
 * 
 * Related Tasks: T018-T021 (Phase 3.3)
 */

const crypto = require('crypto');

/**
 * Generate cryptographically secure password
 * @param {number} length - Password length (default: 32)
 * @returns {string} Base64-encoded password
 */
function generatePassword(length = 32) {
  return crypto.randomBytes(length).toString('base64').slice(0, length);
}

/**
 * Generate JWT secret (hex format)
 * @param {number} bytes - Number of bytes (default: 64)
 * @returns {string} Hex-encoded secret
 */
function generateJwtSecret(bytes = 64) {
  return crypto.randomBytes(bytes).toString('hex');
}

/**
 * Generate random alphanumeric string
 * @param {number} length - String length
 * @returns {string} Alphanumeric string
 */
function generateAlphanumeric(length = 32) {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let result = '';
  for (let i = 0; i < length; i++) {
    result += chars.charAt(crypto.randomInt(chars.length));
  }
  return result;
}

/**
 * Main execution
 */
function main() {
  console.log('🔐 P0 Credential Generation Helper');
  console.log('=' .repeat(60));
  console.log('\n⚠️  SECURITY NOTICE:');
  console.log('- DO NOT commit these credentials to Git');
  console.log('- Store in backend/.env (gitignored)');
  console.log('- Update credential rotation log');
  console.log('- Test after updating each credential\n');
  console.log('=' .repeat(60));
  
  // T018: Database Password
  console.log('\n📊 T018: Database Password (32 chars, mixed case, numbers, symbols)');
  const dbPassword = generatePassword(32);
  console.log(`DB_PASSWORD="${dbPassword}"`);
  console.log(`DATABASE_URL="postgresql://postgres:${dbPassword}@localhost:5432/fckfsh_db"`);
  console.log('\n✅ Test: psql -U postgres -d fckfsh_db');
  
  // T019: S3 Credentials
  console.log('\n\n☁️  T019: S3 Credentials');
  console.log('⚠️  Generate in Cloud.ru console: https://cloud.ru/console');
  console.log('Navigate to: Object Storage → Access Keys → Create Key');
  console.log('After generation, update:');
  console.log('S3_ACCESS_KEY_ID="<from-cloud-ru-console>"');
  console.log('S3_SECRET_ACCESS_KEY="<from-cloud-ru-console>"');
  console.log('\n✅ Test: npm run test:s3-upload (or check backend/scripts/check-file-in-s3.js)');
  
  // T020: Telegram Bot Token
  console.log('\n\n📱 T020: Telegram Bot Token');
  console.log('⚠️  Generate with @BotFather: https://t.me/BotFather');
  console.log('Commands: /newbot or /token (to regenerate)');
  console.log('After generation, update:');
  console.log('TELEGRAM_BOT_TOKEN="<from-botfather>"');
  console.log('\n✅ Test: curl -X POST https://api.telegram.org/bot<TOKEN>/getMe');
  
  // T021: JWT Secret
  console.log('\n\n🔑 T021: JWT Secret (64 bytes hex = 128 chars)');
  const jwtSecret = generateJwtSecret(64);
  console.log(`JWT_SECRET="${jwtSecret}"`);
  console.log('\n✅ Test: Restart server and try login endpoint');
  
  // Additional security tokens
  console.log('\n\n🔒 Additional Security Tokens (Optional)');
  console.log('For webhook verification, API keys, etc.:');
  console.log(`WEBHOOK_SECRET="${generateAlphanumeric(32)}"`);
  console.log(`API_KEY="${generateAlphanumeric(40)}"`);
  
  // Credential rotation reminder
  console.log('\n\n📅 Credential Rotation Schedule');
  console.log('=' .repeat(60));
  const today = new Date().toISOString().split('T')[0];
  console.log(`Current date: ${today}`);
  console.log('Next rotation (90 days): ' + new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]);
  console.log('\nAdd to backend/.env (DO NOT COMMIT):');
  console.log('# Credential rotation tracking:');
  console.log(`# Last rotated: ${today}`);
  console.log('# Next rotation: <90-days-from-now>');
  console.log('=' .repeat(60));
  
  console.log('\n\n✅ Next Steps:');
  console.log('1. Copy generated credentials to backend/.env');
  console.log('2. For S3 & Telegram: Follow console/BotFather instructions');
  console.log('3. Test each credential individually');
  console.log('4. Document rotation date in credential log (not in Git)');
  console.log('5. Verify old credentials are removed from Git history (T022)');
  console.log('\n');
}

// Run if called directly
if (require.main === module) {
  main();
}

module.exports = {
  generatePassword,
  generateJwtSecret,
  generateAlphanumeric,
};

