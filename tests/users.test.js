const request = require('supertest');
const app = require('../app');
const { initializeTestEnvironment } = require('./test.helpers');

let adminToken;
let contributorToken, editorToken;
let adminUser, contributorUser, editorUser, models;
let createdUserId;

// Hook para configurar la base de datos y crear datos iniciales antes de todas las pruebas
beforeAll(async () => {
  const testEnv = await initializeTestEnvironment();
  adminToken = testEnv.adminToken;
  contributorToken = testEnv.contributorToken;
  editorToken = testEnv.editorToken;
  adminUser = testEnv.adminUser;
  contributorUser = testEnv.contributorUser;
  editorUser = testEnv.editorUser;
  models = testEnv.models;
});

describe('Flujo de Gestión de Usuarios - /api/usuarios (Admin)', () => {

  // --- Pruebas de Autorización ---
  describe('Pruebas de Acceso', () => {
    it('debería RECHAZAR el acceso a un Contribuidor', async () => {
      const res = await request(app)
        .get('/api/usuarios')
        .set('Authorization', `Bearer ${contributorToken}`);

      expect(res.statusCode).toEqual(403);
      expect(res.body.details[0]).toContain('No tienes los permisos necesarios');
    });

    it('debería RECHAZAR el acceso a un usuario no autenticado', async () => {
      const res = await request(app).get('/api/usuarios');
      expect(res.statusCode).toEqual(401);
    });

    it('debería PERMITIR el acceso a un Administrador', async () => {
      const res = await request(app)
        .get('/api/usuarios')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.statusCode).toEqual(200);
    });
  });

  // --- Pruebas del CRUD ---
  describe('Operaciones CRUD por Administrador', () => {
    it('POST /usuarios - debería crear un nuevo usuario', async () => {
      const newUser = {
        nombre: 'Nuevo',
        apellidos: 'Usuario',
        nick: 'nuevousuario',
        correo: 'nuevo@example.com', // Asegúrate de que este correo no esté ya en uso
        contraseña: 'Password123',
        perfil_id: 2, // Contribuidor
      };

      const res = await request(app)
        .post('/api/usuarios')
        .set('Authorization', `Bearer ${adminToken}`)
        .send(newUser);

      expect(res.statusCode).toEqual(201);
      expect(res.body.correo).toBe(newUser.correo);
      createdUserId = res.body.id; // Guardamos el ID para las siguientes pruebas
    });

    it('GET /usuarios - debería listar todos los usuarios', async () => {
      const res = await request(app)
        .get('/api/usuarios')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.statusCode).toEqual(200);
      expect(res.body.data.length).toBe(4); // Admin, Contribuidor, Editor y el recién creado
    });

    it('GET /usuarios/:id - debería obtener un usuario específico', async () => {
      const res = await request(app)
        .get(`/api/usuarios/${createdUserId}`)
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.statusCode).toEqual(200);
      expect(res.body.id).toBe(createdUserId);
      expect(res.body.nick).toBe('nuevousuario');
    });

    it('PUT /usuarios/:id - debería actualizar un usuario', async () => {
      const updatedData = { nick: 'nuevousuario_actualizado' };

      const res = await request(app)
        .put(`/api/usuarios/${createdUserId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send(updatedData);

      expect(res.statusCode).toEqual(200);
      expect(res.body.nick).toBe(updatedData.nick);
    });

    it('DELETE /usuarios/:id - debería eliminar un usuario', async () => {
      const res = await request(app)
        .delete(`/api/usuarios/${createdUserId}`)
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.statusCode).toEqual(204);

      // Verificamos que el usuario ya no existe
      const getRes = await request(app)
        .get(`/api/usuarios/${createdUserId}`)
        .set('Authorization', `Bearer ${adminToken}`);

      expect(getRes.statusCode).toEqual(404);
    });

    it('DELETE /usuarios/:id - no debería permitir a un admin eliminarse a sí mismo (lógica de negocio)', async () => {
      // Esta es una prueba de una regla de negocio importante.
      // Asumimos que tu UserController tiene esta lógica. Si no, es una buena mejora.
      const res = await request(app)
        .delete(`/api/usuarios/${adminUser.id}`)
        .set('Authorization', `Bearer ${adminToken}`);

      // Esperamos un 400 Bad Request o 403 Forbidden, dependiendo de tu implementación.
      // Por ejemplo, si implementas esta lógica en el controlador:
      // if (req.user.id === parseInt(req.params.id, 10)) { throw new BadRequestError('Un administrador no puede eliminarse a sí mismo.'); }
      expect(res.statusCode).not.toEqual(204);
    });
  });
});