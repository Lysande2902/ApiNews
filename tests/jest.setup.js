// c:\Users\acer\Codigos\tests\jest.setup.js
const dotenv = require('dotenv');
dotenv.config({ path: '.env.test' });

// Aumentamos el tiempo de espera de Jest para operaciones asíncronas como la limpieza de la BD.
jest.setTimeout(30000);

const { connection } = require('../config/config.db');

// Este bloque se ejecuta una vez antes de que comiencen todos los tests en este archivo.
beforeAll(async () => {
  try {
    // Sincroniza la base de datos, borrando y recreando las tablas.
    // Es la forma más segura de garantizar un estado limpio.
    await connection.sync({ force: true });
    console.log('✅ Base de datos de prueba reiniciada.');
  } catch (error) {
    console.error('❌ Error reiniciando la base de datos de prueba:', error);
    process.exit(1); // Detiene las pruebas si la BD no se puede preparar.
  }
});

// Este bloque se ejecuta una vez después de que todos los tests hayan terminado.
afterAll(async () => {
  try {
    // Cierra la conexión a la base de datos para que el proceso de Jest pueda terminar limpiamente.
    await connection.close();
    console.log('🔌 Conexión a la base de datos de prueba cerrada.');
  } catch (error) {
    console.error('❌ Error cerrando la conexión de la base de datos de prueba:', error);
  }
});