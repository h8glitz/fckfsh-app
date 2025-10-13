/**
 * Migration: Add maxMembers column to Brands table
 * Run: node backend/migrations/add-maxMembers.js
 */

const { sequelize } = require('../models');

async function runMigration() {
  try {
    console.log('Starting migration: Adding maxMembers column to Brands table...');
    
    await sequelize.query(`
      ALTER TABLE "Brands" 
      ADD COLUMN IF NOT EXISTS "maxMembers" INTEGER DEFAULT 10;
    `);
    
    console.log('✅ Migration completed successfully!');
    console.log('   Column "maxMembers" added to "Brands" table');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Migration failed:', error.message);
    process.exit(1);
  }
}

runMigration();

