// index.js
require('dotenv').config(); // Carga las variables de entorno desde .env
const app = require('./app'); // 1. Importa la app de Express ya configurada
const { connection, testConnection } = require('./config/config.db');

const logger = require('./config/logger');
const PORT = process.env.PORT || 3000;

async function initializeDatabase() {
  await testConnection();
  
  // En desarrollo, aún puedes usar sync si lo deseas, pero en producción,
  // la base de datos se gestionará con migraciones.
  if (process.env.NODE_ENV !== 'production') {
    await connection.sync({ alter: true }); // Cambiar a 'alter: true' para desarrollo normal
    logger.info('✅ Modelos sincronizados con la base de datos (modo desarrollo).');
  }
}

async function start(){
  await initializeDatabase();
  app.listen(PORT, () => {
    logger.info(`🚀 Servidor escuchando en el puerto ${PORT}`);
    logger.info(`📄 Documentación de Swagger disponible en http://localhost:${PORT}/api-docs`);
  });
}

start().catch(err => {
  console.error('Error al inicializar la app:', err);
  logger.error('Error al inicializar la app:', { error: err });
});