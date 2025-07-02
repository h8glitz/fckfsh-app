const sequelize = require('../config/db');
const { DataTypes } = require('sequelize');

// Миграция для добавления новых полей в таблицы новостей
async function migrateNewsFields() {
  try {
    const transaction = await sequelize.transaction();

    try {
      // Проверяем и добавляем поля в таблицу News
      await sequelize.getQueryInterface().describeTable('News').then(async (tableDefinition) => {
        const columns = [];

        // Проверяем и добавляем поле source
        if (!tableDefinition.source) {
          columns.push(
            sequelize.getQueryInterface().addColumn('News', 'source', {
              type: DataTypes.STRING,
            }, { transaction })
          );
        }

        // Проверяем и добавляем поле sourceUrl
        if (!tableDefinition.sourceUrl) {
          columns.push(
            sequelize.getQueryInterface().addColumn('News', 'sourceUrl', {
              type: DataTypes.STRING,
            }, { transaction })
          );
        }

        // Изменяем поле createdBy, делая его nullable
        if (tableDefinition.createdBy && tableDefinition.createdBy.allowNull === false) {
          columns.push(
            sequelize.getQueryInterface().changeColumn('News', 'createdBy', {
              type: DataTypes.INTEGER,
              allowNull: true
            }, { transaction })
          );
        }

        await Promise.all(columns);
        console.log('Поля в таблице News успешно обновлены');
      });

      // Проверяем и добавляем поля в таблицу NewsNoApprove
      await sequelize.getQueryInterface().describeTable('NewsNoApproves').then(async (tableDefinition) => {
        const columns = [];

        // Проверяем и добавляем поле status
        if (!tableDefinition.status) {
          columns.push(
            sequelize.getQueryInterface().addColumn('NewsNoApproves', 'status', {
              type: DataTypes.STRING,
              defaultValue: 'pending'
            }, { transaction })
          );
        }

        // Проверяем и добавляем поле rejectionReason
        if (!tableDefinition.rejectionReason) {
          columns.push(
            sequelize.getQueryInterface().addColumn('NewsNoApproves', 'rejectionReason', {
              type: DataTypes.TEXT
            }, { transaction })
          );
        }

        // Проверяем и добавляем поле moderatedBy
        if (!tableDefinition.moderatedBy) {
          columns.push(
            sequelize.getQueryInterface().addColumn('NewsNoApproves', 'moderatedBy', {
              type: DataTypes.INTEGER
            }, { transaction })
          );
        }

        // Проверяем и добавляем поле moderatedAt
        if (!tableDefinition.moderatedAt) {
          columns.push(
            sequelize.getQueryInterface().addColumn('NewsNoApproves', 'moderatedAt', {
              type: DataTypes.DATE
            }, { transaction })
          );
        }

        await Promise.all(columns);
        console.log('Поля в таблице NewsNoApproves успешно обновлены');
      });

      await transaction.commit();
      console.log('Миграция полей новостей успешно выполнена');
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  } catch (error) {
    console.error('Ошибка при миграции полей новостей:', error);
  }
}

// Выполняем миграцию, если файл запущен напрямую
if (require.main === module) {
  migrateNewsFields()
    .then(() => {
      console.log('Миграция полей новостей завершена');
      process.exit(0);
    })
    .catch((error) => {
      console.error('Ошибка при выполнении миграции:', error);
      process.exit(1);
    });
}

module.exports = { migrateNewsFields }; 