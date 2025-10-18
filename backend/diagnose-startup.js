/**
 * Diagnostic Script for Server Startup
 * Tests each step of server initialization
 */

console.log('=== Server Startup Diagnostic ===\n');

// Step 1: Test dotenv
console.log('Step 1: Loading environment variables...');
try {
  require('dotenv').config();
  console.log('✅ Dotenv loaded successfully');
  console.log('   - NODE_ENV:', process.env.NODE_ENV || 'not set');
  console.log('   - PORT:', process.env.PORT || 'not set');
  console.log('   - SENTRY_DSN:', process.env.SENTRY_DSN ? 'configured' : 'NOT SET');
} catch (error) {
  console.error('❌ Dotenv failed:', error.message);
  process.exit(1);
}

// Step 2: Test instrument.js import
console.log('\nStep 2: Loading Sentry instrument.js...');
try {
  require('./instrument.js');
  console.log('✅ Sentry instrument loaded successfully');
} catch (error) {
  console.error('❌ Sentry instrument failed:', error.message);
  console.error('   Stack:', error.stack);
  process.exit(1);
}

// Step 3: Test Sentry module
console.log('\nStep 3: Testing Sentry module...');
try {
  const Sentry = require('@sentry/node');
  console.log('✅ Sentry module loaded successfully');
} catch (error) {
  console.error('❌ Sentry module failed:', error.message);
  process.exit(1);
}

// Step 4: Test Express
console.log('\nStep 4: Testing Express...');
try {
  const express = require('express');
  const app = express();
  console.log('✅ Express loaded successfully');
} catch (error) {
  console.error('❌ Express failed:', error.message);
  process.exit(1);
}

// Step 5: Test Winston
console.log('\nStep 5: Testing Winston logger...');
try {
  const logger = require('./config/winston');
  logger.info('Winston test message');
  console.log('✅ Winston loaded successfully');
} catch (error) {
  console.error('❌ Winston failed:', error.message);
  console.error('   Stack:', error.stack);
  process.exit(1);
}

// Step 6: Test database connection
console.log('\nStep 6: Testing database connection...');
try {
  const { sequelize } = require('./modules/database');
  sequelize.authenticate()
    .then(() => {
      console.log('✅ Database connection successful');
      console.log('\n=== All diagnostics passed! ===');
      console.log('Server should be able to start normally.');
      process.exit(0);
    })
    .catch((error) => {
      console.error('❌ Database connection failed:', error.message);
      process.exit(1);
    });
} catch (error) {
  console.error('❌ Database module failed:', error.message);
  console.error('   Stack:', error.stack);
  process.exit(1);
}


