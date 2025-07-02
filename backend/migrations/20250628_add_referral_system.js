const { DataTypes } = require('sequelize');

module.exports = {
  up: async (queryInterface, Sequelize) => {
    // Добавляем новые поля в таблицу Users
    await queryInterface.addColumn('Users', 'referralCode', {
      type: DataTypes.STRING,
      unique: true,
      allowNull: true,
    });

    await queryInterface.addColumn('Users', 'referredBy', {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'Users',
        key: 'id'
      }
    });

    await queryInterface.addColumn('Users', 'totalReferralEarnings', {
      type: DataTypes.INTEGER,
      defaultValue: 0,
    });

    await queryInterface.addColumn('Users', 'lastReferralPayoutDate', {
      type: DataTypes.DATE,
      allowNull: true,
    });

    // Добавляем новое поле в таблицу Friends
    await queryInterface.addColumn('Friends', 'isReferral', {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    });

    // Обновляем enum для типов транзакций
    await queryInterface.sequelize.query(`
      ALTER TYPE "enum_Transactions_type" ADD VALUE 'referral_bonus';
    `);

    // Изменяем значение по умолчанию для статуса друзей
    await queryInterface.changeColumn('Friends', 'status', {
      type: DataTypes.ENUM('pending', 'accepted', 'rejected', 'blocked'),
      defaultValue: 'accepted',
    });
  },

  down: async (queryInterface, Sequelize) => {
    // Удаляем добавленные поля из таблицы Users
    await queryInterface.removeColumn('Users', 'referralCode');
    await queryInterface.removeColumn('Users', 'referredBy');
    await queryInterface.removeColumn('Users', 'totalReferralEarnings');
    await queryInterface.removeColumn('Users', 'lastReferralPayoutDate');

    // Удаляем добавленное поле из таблицы Friends
    await queryInterface.removeColumn('Friends', 'isReferral');

    // Возвращаем значение по умолчанию для статуса друзей
    await queryInterface.changeColumn('Friends', 'status', {
      type: DataTypes.ENUM('pending', 'accepted', 'rejected', 'blocked'),
      defaultValue: 'pending',
    });

    // Примечание: удаление значения из enum в PostgreSQL сложнее,
    // поэтому оставляем 'referral_bonus' в enum
  }
};