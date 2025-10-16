// jest.config.js
module.exports = {
  // El archivo que se ejecutará una vez antes de toda la suite de pruebas
  setupFilesAfterEnv: ['./tests/jest.setup.js'],
  // El entorno de prueba que se usará para todas las pruebas
  testEnvironment: 'node',
};