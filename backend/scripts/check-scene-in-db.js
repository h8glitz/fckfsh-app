const {File} = require('../models');

File.findOne({where: {originalName: 'Scene.glb'}}).then(f => { 
  if(f) { 
    console.log('Scene.glb found in DB:');
    console.log('  s3Key:', f.s3Key);
    console.log('  category:', f.category);
    console.log('  ownerType:', f.ownerType);
    console.log('  ownerId:', f.ownerId);
  } else { 
    console.log('Scene.glb NOT found in DB!');
    console.log('Need to create record.');
  } 
  process.exit(0); 
});

