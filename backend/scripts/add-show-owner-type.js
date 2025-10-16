const { sequelize } = require('../models');

async function migrate() {
  try {
    console.log('Adding "show" to enum_files_ownerType...');
    
    await sequelize.query('ALTER TYPE "enum_files_ownerType" ADD VALUE IF NOT EXISTS \'show\';');
    
    console.log('✅ Migration completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Migration failed:', error.message);
    process.exit(1);
  }
}

migrate();

