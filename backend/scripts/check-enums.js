const {sequelize} = require('../models');

sequelize.query("SELECT t.typname FROM pg_type t WHERE t.typname LIKE '%files%';")
  .then(r => { 
    console.log('File ENUMs:');
    r[0].forEach(row => console.log('  -', row.typname));
    process.exit(0);
  })
  .catch(e => {
    console.error(e);
    process.exit(1);
  });

