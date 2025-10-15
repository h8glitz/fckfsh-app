require('dotenv').config();
const { sequelize, Item, Brand } = require('../models');

(async () => {
  await sequelize.authenticate();
  console.log('✓ DB connected\n');
  
  const item = await Item.findOne({ where: { model3d: { [require('sequelize').Op.ne]: null } } });
  console.log('Item model3d path:', item?.model3d);
  console.log('Item image path:', item?.image);
  
  const brand = await Brand.findOne({ where: { logo: { [require('sequelize').Op.ne]: null } } });
  console.log('Brand logo path:', brand?.logo);
  
  process.exit(0);
})();


