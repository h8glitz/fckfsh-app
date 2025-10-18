require('dotenv').config();
const { Sequelize } = require('sequelize');
const sequelize = require('./config/db');
const { models } = require('./modules/database');

// Функция для синхронизации моделей с базой данных
const syncModels = async () => {
  try {
    console.log('Проверка соединения с базой данных...');
    await sequelize.authenticate();
    console.log('Соединение с базой данных установлено успешно.');

    console.log('Синхронизация моделей с базой данных...');
    // force: false - обновляет структуру таблиц, если возможно, без потери данных
    await sequelize.sync({ force: false, alter: true });
    console.log('Таблицы успешно созданы');

    process.exit(0);
  } catch (error) {
    console.error('Ошибка при синхронизации моделей:', error);
    process.exit(1);
  }
};

async function initializeDatabase() {
  try {
    // Синхронизация моделей с базой данных
    // force: true - удалит все таблицы и создаст их заново
    await sequelize.sync({ force: false });
    console.log('База данных успешно синхронизирована.');
    
    // Здесь можно добавить создание начальных данных
    
    console.log('Инициализация базы данных завершена.');
  } catch (error) {
    console.error('Ошибка при инициализации базы данных:', error);
  }
}

syncModels();
initializeDatabase(); 
