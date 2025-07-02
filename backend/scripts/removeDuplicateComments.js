const { Comment, User, sequelize } = require('../models');
const { Op } = require('sequelize');

async function removeDuplicateComments() {
  console.log('Начинаем поиск и удаление дублированных комментариев...');
  
  try {
    // Находим потенциальные дубликаты
    const duplicates = await sequelize.query(`
      SELECT 
        c1.id as keep_id,
        c2.id as duplicate_id,
        c1."newsId",
        c1."userId", 
        c1.content,
        c1."createdAt" as keep_created,
        c2."createdAt" as duplicate_created
      FROM "Comments" c1
      INNER JOIN "Comments" c2 ON (
        c1."newsId" = c2."newsId" 
        AND c1."userId" = c2."userId"
        AND c1.content = c2.content
        AND COALESCE(c1."parentId", 0) = COALESCE(c2."parentId", 0)
        AND c1.id < c2.id
        AND ABS(EXTRACT(EPOCH FROM (c2."createdAt" - c1."createdAt"))) < 300
      )
      ORDER BY c1."createdAt", c2."createdAt"
    `, {
      type: sequelize.QueryTypes.SELECT
    });

    console.log(`Найдено ${duplicates.length} потенциальных дубликатов`);

    if (duplicates.length === 0) {
      console.log('Дублированные комментарии не найдены');
      return;
    }

    // Группируем дубликаты для отображения статистики
    const duplicatesByUser = {};
    const duplicateIds = [];

    duplicates.forEach(dup => {
      if (!duplicatesByUser[dup.userId]) {
        duplicatesByUser[dup.userId] = 0;
      }
      duplicatesByUser[dup.userId]++;
      duplicateIds.push(dup.duplicate_id);
    });

    console.log('Статистика дубликатов по пользователям:');
    for (const [userId, count] of Object.entries(duplicatesByUser)) {
      const user = await User.findByPk(userId, { attributes: ['username'] });
      console.log(`  Пользователь ${user?.username || userId}: ${count} дубликатов`);
    }

    // Удаляем дубликаты в транзакции
    const transaction = await sequelize.transaction();
    
    try {
      const deletedCount = await Comment.destroy({
        where: {
          id: {
            [Op.in]: duplicateIds
          }
        },
        transaction
      });

      await transaction.commit();
      
      console.log(`Успешно удалено ${deletedCount} дублированных комментариев`);
      
      // Показываем примеры удаленных дубликатов
      console.log('\nПримеры удаленных дубликатов:');
      duplicates.slice(0, 5).forEach((dup, index) => {
        console.log(`${index + 1}. Комментарий "${dup.content.substring(0, 50)}..." 
           Оригинал: ${dup.keep_created}
           Дубликат: ${dup.duplicate_created} (удален)`);
      });

    } catch (error) {
      await transaction.rollback();
      throw error;
    }

  } catch (error) {
    console.error('Ошибка при удалении дублированных комментариев:', error);
    throw error;
  }
}

// Запуск скрипта, если файл выполняется напрямую
if (require.main === module) {
  removeDuplicateComments()
    .then(() => {
      console.log('Скрипт завершен успешно');
      process.exit(0);
    })
    .catch((error) => {
      console.error('Ошибка выполнения скрипта:', error);
      process.exit(1);
    });
}

module.exports = removeDuplicateComments;