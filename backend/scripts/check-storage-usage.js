require('dotenv').config();
const { sequelize, File, Item } = require('../models');
const fs = require('fs').promises;
const path = require('path');

(async () => {
  await sequelize.authenticate();
  console.log('✓ DB connected\n');
  
  console.log('='.repeat(60));
  console.log('  STORAGE USAGE CHECK');
  console.log('='.repeat(60) + '\n');

  // Check File table
  const totalFiles = await File.count();
  const s3Files = await File.count({ where: { s3Url: { [require('sequelize').Op.ne]: null } } });
  const localOnlyFiles = await File.count({ where: { s3Url: null } });
  
  console.log('📊 File Storage Statistics:');
  console.log(`  Total files tracked: ${totalFiles}`);
  console.log(`  Files in S3: ${s3Files} (${totalFiles > 0 ? Math.round(s3Files/totalFiles*100) : 0}%)`);
  console.log(`  Local only: ${localOnlyFiles}\n`);

  // Check Items
  const items = await Item.findAll({
    include: [
      { model: File, as: 'modelFile', required: false },
      { model: File, as: 'imageFile', required: false },
    ],
  });

  console.log('🎨 Items Storage:');
  items.forEach(item => {
    console.log(`\n  Item #${item.id} (${item.name}):`);
    console.log(`    Model: ${item.modelFile?.s3Url ? '☁️  S3' : '💾 Local'} - ${item.model3d || 'N/A'}`);
    console.log(`    Image: ${item.imageFile?.s3Url ? '☁️  S3' : '💾 Local'} - ${item.image || 'N/A'}`);
  });

  console.log('\n' + '='.repeat(60));
  console.log('📁 Frontend Files (not in DB):');
  console.log('='.repeat(60) + '\n');
  
  const frontendPublic3D = path.join(__dirname, '../../frontend/public/3D');
  try {
    const files = await fs.readdir(frontendPublic3D);
    console.log(`  Found ${files.length} file(s) in frontend/public/3D:`);
    files.forEach(file => console.log(`    - ${file}`));
  } catch (err) {
    console.log('  No 3D directory found');
  }

  console.log('\n' + '='.repeat(60));
  console.log('📌 Recommendation:');
  console.log('='.repeat(60));
  if (s3Files === totalFiles && totalFiles > 0) {
    console.log('\n  ✅ All tracked files are using S3 storage!');
  } else if (localOnlyFiles > 0) {
    console.log(`\n  ⚠️  ${localOnlyFiles} files are still using local storage`);
  } else {
    console.log('\n  ℹ️  No files tracked yet (File table is empty)');
  }
  
  console.log('\n');
  process.exit(0);
})();


