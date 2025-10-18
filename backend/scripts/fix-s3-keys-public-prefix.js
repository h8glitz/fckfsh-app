/**
 * Fix S3 keys that have 'public/' prefix
 * This script removes the 'public/' prefix from s3Key in the File table
 * 
 * Run: node scripts/fix-s3-keys-public-prefix.js
 */

const { File } = require('../models');
const { Op } = require('sequelize');

async function fixPublicPrefixInS3Keys() {
  console.log('Starting S3 key prefix fix...\n');

  try {
    // Find all files with 'public/' prefix in s3Key
    const filesWithPublicPrefix = await File.findAll({
      where: {
        s3Key: {
          [Op.like]: 'public/%',
        },
      },
    });

    console.log(`Found ${filesWithPublicPrefix.length} files with 'public/' prefix\n`);

    if (filesWithPublicPrefix.length === 0) {
      console.log('✅ No files to fix. All s3Keys are correct.');
      process.exit(0);
    }

    let successCount = 0;
    let errorCount = 0;

    for (const file of filesWithPublicPrefix) {
      const oldKey = file.s3Key;
      const newKey = oldKey.replace(/^public\//, '');

      try {
        await file.update({ s3Key: newKey });
        console.log(`✅ Fixed: ${oldKey} → ${newKey}`);
        successCount++;
      } catch (error) {
        console.error(`❌ Error fixing ${oldKey}:`, error.message);
        errorCount++;
      }
    }

    console.log('\n=== Summary ===');
    console.log(`✅ Successfully fixed: ${successCount}`);
    console.log(`❌ Errors: ${errorCount}`);
    console.log(`📊 Total processed: ${filesWithPublicPrefix.length}`);

    process.exit(0);
  } catch (error) {
    console.error('Fatal error:', error);
    process.exit(1);
  }
}

// Run the fix
fixPublicPrefixInS3Keys();

