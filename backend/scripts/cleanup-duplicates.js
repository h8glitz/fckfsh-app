const { Item, sequelize } = require('../models');

async function cleanupDuplicateItems() {
  console.log('Начинаем очистку дубликатов предметов...');
  
  try {
    // Находим все дубликаты
    const duplicates = await sequelize.query(`
      SELECT name, COUNT(*) as count, array_agg(id) as ids
      FROM "Items" 
      GROUP BY name 
      HAVING COUNT(*) > 1
      ORDER BY name;
    `, { type: sequelize.QueryTypes.SELECT });

    if (duplicates.length === 0) {
      console.log('Дубликатов не найдено.');
      return;
    }

    console.log(`Найдено ${duplicates.length} групп дубликатов:`);
    
    let totalDeleted = 0;
    
    for (const duplicate of duplicates) {
      console.log(`- "${duplicate.name}": ${duplicate.count} экземпляров`);
      
      // Оставляем только первый (с минимальным ID), остальные удаляем
      const idsToDelete = duplicate.ids.slice(1); // Все кроме первого
      
      if (idsToDelete.length > 0) {
        await Item.destroy({
          where: {
            id: idsToDelete
          }
        });
        
        totalDeleted += idsToDelete.length;
        console.log(`  Удалено ${idsToDelete.length} дубликатов`);
      }
    }
    
    console.log(`\nВсего удалено дубликатов: ${totalDeleted}`);
    console.log('Очистка завершена успешно!');
    
  } catch (error) {
    console.error('Ошибка при очистке дубликатов:', error);
    throw error;
  }
}

// Запуск скрипта, если файл вызван напрямую
if (require.main === module) {
  cleanupDuplicateItems()
    .then(() => {
      console.log('Скрипт завершен.');
      process.exit(0);
    })
    .catch((error) => {
      console.error('Скрипт завершен с ошибкой:', error);
      process.exit(1);
    });
}

module.exports = { cleanupDuplicateItems };