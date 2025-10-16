const { Sequelize } = require('sequelize');

// Configuración para una base de datos en memoria (SQLite) para pruebas rápidas.
// No requiere un servidor de base de datos corriendo. Esta instancia es exclusiva para las pruebas.
const sequelizeTest = new Sequelize('sqlite::memory', { logging: false });

const setupTestDB = async () => {
  try {
    await sequelizeTest.authenticate();
    
    // Importa y define los modelos usando la instancia de sequelize de prueba
    const loadModels = require('../models');
    loadModels(sequelizeTest);
    await sequelizeTest.sync({ force: true }); // `force: true` para recrear la BD antes de cada test run
  } catch (error) {
    console.error('No se pudo configurar la base de datos de prueba:', error);
  }
};

module.exports = { sequelizeTest, setupTestDB };