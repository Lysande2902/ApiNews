const request = require('supertest');
const app = require('../app');
const { connection, Profile, User, Category, State, New } = require('../config/config.db');

/**
 * Crea usuarios de prueba (Admin y Contribuidor) y obtiene sus tokens de autenticación.
 * Esta función está diseñada para ser llamada dentro de un hook `beforeAll` en los archivos de prueba.
 *
 * @param {object} models - El objeto de modelos de Sequelize ya inicializado.
 * @returns {Promise<{adminToken: string, contributorToken: string, editorToken: string}>} Un objeto con los tokens de autenticación.
 */
const setupUsersAndTokens = async (models) => {
  // 1. Crear Perfiles (usando bulkCreate para evitar errores de restricción)
  const [adminProfile] = await Profile.findOrCreate({
    where: { id: 1 },
    defaults: { nombre: 'Administrador' }
  });
  const [contributorProfile] = await Profile.findOrCreate({
    where: { id: 2 },
    defaults: { nombre: 'Contribuidor' }
  });
  const [editorProfile] = await Profile.findOrCreate({
    where: { id: 3 },
    defaults: { nombre: 'Editor' }
  });

  // 2. Crear Usuarios
  await User.findOrCreate({
    where: { correo: 'admin@example.com' },
    defaults: {
      nombre: 'Admin', apellidos: 'User', nick: 'adminuser',
      contraseña: 'Password123', perfil_id: adminProfile.id
    }
  });
  await User.findOrCreate({
    where: { correo: 'contrib@example.com' },
    defaults: {
      nombre: 'Contributor', apellidos: 'User', nick: 'contribuser',
      contraseña: 'Password123', perfil_id: contributorProfile.id
    }
  });
  await User.findOrCreate({
    where: { correo: 'editor@example.com' },
    defaults: {
      nombre: 'Editor', apellidos: 'User', nick: 'editoruser',
      contraseña: 'Password123', perfil_id: editorProfile.id
    }
  });

  // 3. Iniciar sesión con ambos usuarios para obtener sus tokens
  const adminLoginRes = await request(app).post('/api/auth/login').send({ correo: 'admin@example.com', contraseña: 'Password123' });
  const contributorLoginRes = await request(app).post('/api/auth/login').send({ correo: 'contrib@example.com', contraseña: 'Password123' });
  const editorLoginRes = await request(app).post('/api/auth/login').send({ correo: 'editor@example.com', contraseña: 'Password123' });

  return { adminToken: adminLoginRes.body.accessToken, contributorToken: contributorLoginRes.body.accessToken, editorToken: editorLoginRes.body.accessToken };
};

/**
 * Inicializa el entorno de pruebas completo.
 * Limpia la base de datos y crea los usuarios y tokens necesarios.
 * También crea entidades comunes como una categoría y un estado de prueba, y devuelve los modelos.
 * @returns {Promise<object>} Un objeto con los tokens y las entidades de prueba.
 */
const initializeTestEnvironment = async () => {
  // La base de datos ya está sincronizada por jest.setup.js
  const models = { Profile, User, Category, State, New }; // eslint-disable-line
  const tokens = await setupUsersAndTokens(models);

  const [testCategory] = await Category.findOrCreate({
    where: { nombre: 'Categoría de Prueba' },
    defaults: { descripcion: 'Descripción de prueba' }
  });
  const [testState] = await State.findOrCreate({
    where: { nombre: 'Estado de Prueba' },
    defaults: { abreviacion: 'PRB' }
  });

  // Obtenemos los usuarios creados para poder usarlos en las pruebas
  const adminUser = await User.findOne({ where: { nick: 'adminuser' } });
  const contributorUser = await User.findOne({ where: { nick: 'contribuser' } });

  return {
    ...tokens,
    models, // Devolvemos los modelos para que las pruebas los usen
    testCategory,
    testState,
    adminUser,
    contributorUser,
    editorUser: await User.findOne({ where: { nick: 'editoruser' } }),
  };
};


module.exports = { initializeTestEnvironment, setupUsersAndTokens };