// config/config.db.js
const { Sequelize } = require('sequelize');
require('dotenv').config();

const env = process.env.NODE_ENV || 'development';
let connection;
 
connection = new Sequelize(
  process.env.DB_NAME,
  process.env.DB_USER,
  process.env.DB_PASS,
  {
    host: process.env.DB_HOST || 'localhost',
    dialect: process.env.DB_DIALECT || 'mysql',
    logging: console.log,
    define: {
      timestamps: true,
      underscored: false
    },
  }
);

async function testConnection(){
  try {
    await connection.authenticate();
    if (env !== 'test') {
      console.log('✅ Conexión establecida con la base de datos');
    }
  } catch (err) {
    console.error('❌ Error al conectar con la base de datos:', err.message || err);
    throw err; // Relanzar el error para que el proceso de prueba falle si no puede conectar
  }
}

const loadModels = require('../models');
const models = loadModels(connection);

module.exports = {
  connection,
  testConnection,
  ...models
};