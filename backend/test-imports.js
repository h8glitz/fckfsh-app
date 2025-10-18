/**
 * Test script to find which import is causing the crash
 */

console.log('Step 1: Starting import test...');

try {
  console.log('Step 2: Loading dotenv...');
  require('dotenv').config();
  console.log('✅ dotenv loaded');
} catch (e) {
  console.error('❌ dotenv failed:', e.message);
  process.exit(1);
}

try {
  console.log('Step 3: Loading instrument.js...');
  require('./instrument.js');
  console.log('✅ instrument.js loaded');
} catch (e) {
  console.error('❌ instrument.js failed:', e.message);
  console.error('Stack:', e.stack);
  process.exit(1);
}

try {
  console.log('Step 4: Loading @sentry/node...');
  const Sentry = require('@sentry/node');
  console.log('✅ @sentry/node loaded');
} catch (e) {
  console.error('❌ @sentry/node failed:', e.message);
  process.exit(1);
}

try {
  console.log('Step 5: Loading express...');
  const express = require('express');
  console.log('✅ express loaded');
} catch (e) {
  console.error('❌ express failed:', e.message);
  process.exit(1);
}

try {
  console.log('Step 6: Loading routes...');
  const routes = require('./routes');
  console.log('✅ routes loaded');
} catch (e) {
  console.error('❌ routes failed:', e.message);
  console.error('Stack:', e.stack);
  process.exit(1);
}

try {
  console.log('Step 7: Loading database...');
  const { sequelize } = require('./modules/database');
  console.log('✅ database loaded');
} catch (e) {
  console.error('❌ database failed:', e.message);
  console.error('Stack:', e.stack);
  process.exit(1);
}

try {
  console.log('Step 8: Loading shared utils...');
  const { jwtHelper, telegramBot } = require('./modules/shared').utils;
  console.log('✅ shared utils loaded');
} catch (e) {
  console.error('❌ shared utils failed:', e.message);
  console.error('Stack:', e.stack);
  process.exit(1);
}

console.log('\n✅ All imports successful!');
console.log('Server should be able to start.');


