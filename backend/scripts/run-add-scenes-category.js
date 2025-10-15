const { sequelize } = require('../models');

async function migrate() {
  try {
    console.log('Adding "scenes" to enum_files_category...');
    
    await sequelize.query("ALTER TYPE enum_files_category ADD VALUE IF NOT EXISTS 'scenes';");
    
    console.log('✅ Migration completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Migration failed:', error.message);
    process.exit(1);
  }
}

migrate();

