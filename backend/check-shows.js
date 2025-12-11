const { Show } = require('./modules/database');

async function checkShows() {
  try {
    const shows = await Show.findAll({
      attributes: [
        'id',
        'name',
        'brand',
        'backgroundImage',
        'backgroundImageFileId',
        'brandIcon',
        'brandIconFileId',
      ],
    });

    console.log('\n📊 Shows in database:');
    console.log('=====================');
    
    if (shows.length === 0) {
      console.log('❌ No shows found in database');
    } else {
      shows.forEach((show) => {
        console.log(`\n🎪 Show #${show.id}: ${show.name} (${show.brand})`);
        console.log(`   backgroundImage: ${show.backgroundImage || 'NULL'}`);
        console.log(`   backgroundImageFileId: ${show.backgroundImageFileId || 'NULL'}`);
        console.log(`   brandIcon: ${show.brandIcon || 'NULL'}`);
        console.log(`   brandIconFileId: ${show.brandIconFileId || 'NULL'}`);
      });
    }

    console.log('\n=====================\n');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error checking shows:', error);
    process.exit(1);
  }
}

checkShows();







