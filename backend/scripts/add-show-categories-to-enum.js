const { sequelize } = require('../models');

async function migrate() {
  try {
    console.log('Adding show categories to enum_files_category...');
    
    await sequelize.query("ALTER TYPE enum_files_category ADD VALUE IF NOT EXISTS 'show_backgrounds';");
    console.log('  ✓ Added show_backgrounds');
    
    await sequelize.query("ALTER TYPE enum_files_category ADD VALUE IF NOT EXISTS 'show_brand_icons';");
    console.log('  ✓ Added show_brand_icons');
    
    await sequelize.query("ALTER TYPE enum_files_category ADD VALUE IF NOT EXISTS 'show_ui_icons';");
    console.log('  ✓ Added show_ui_icons');
    
    console.log('\n✅ Migration completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Migration failed:', error.message);
    process.exit(1);
  }
}

migrate();

