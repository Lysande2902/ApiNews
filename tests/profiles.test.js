const request = require('supertest');
const app = require('../app');
const { sequelizeTest, setupTestDB } = require('./config.db.setup.js');
const { initializeTestEnvironment } = require('./test.helpers');

let adminToken;
let contributorToken;
let editorToken;

// Hook para configurar la base de datos y crear datos iniciales antes de todas las pruebas
beforeAll(async () => {
  const tokens = await initializeTestEnvironment();
  adminToken = tokens.adminToken;
  contributorToken = tokens.contributorToken;
  editorToken = tokens.editorToken;
});

describe('Rutas de Perfiles - /api/perfiles', () => {

  describe('POST /perfiles (Crear)', () => {
    it('debería RECHAZAR la creación a un usuario no administrador (403)', async () => {
      const res = await request(app)
        .post('/api/perfiles')
        .set('Authorization', `Bearer ${contributorToken}`)
        .send({ nombre: `Perfil de Prueba ${Date.now()}` });
      expect(res.statusCode).toBe(403);
    });

    it('debería RECHAZAR la creación a un usuario no autenticado (401)', async () => {
      const res = await request(app)
        .post('/api/perfiles')
        .send({ nombre: `Perfil de Prueba ${Date.now()}` });
      expect(res.statusCode).toBe(401);
    });

    it('debería PERMITIR la creación a un administrador (201)', async () => {
      const uniqueName = `Perfil Creado por Admin ${Date.now()}`;
      const res = await request(app)
        .post('/api/perfiles')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ nombre: uniqueName });
      
      expect(res.statusCode).toBe(201);
      expect(res.body.nombre).toBe(uniqueName);
    });
  });

  describe('PUT /perfiles/:id (Actualizar)', () => {
    let profileToUpdate;
    beforeEach(async () => {
      // Creamos un perfil nuevo antes de cada prueba de actualización
      const uniqueName = `Perfil para Actualizar ${Date.now()}`;
      const res = await request(app)
        .post('/api/perfiles')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ nombre: uniqueName });
      profileToUpdate = res.body;
    });

    it('debería RECHAZAR la actualización a un usuario no administrador (403)', async () => {
      const res = await request(app)
        .put(`/api/perfiles/${profileToUpdate.id}`)
        .set('Authorization', `Bearer ${contributorToken}`)
        .send({ nombre: 'Intento de Actualización' });
      expect(res.statusCode).toBe(403);
    });

    it('debería RECHAZAR la actualización a un usuario no autenticado (401)', async () => {
      const res = await request(app)
        .put(`/api/perfiles/${profileToUpdate.id}`)
        .send({ nombre: 'Intento de Actualización' });
      expect(res.statusCode).toBe(401);
    });

    it('debería PERMITIR la actualización a un administrador (200)', async () => {
      const updatedName = `Perfil Actualizado por Admin ${Date.now()}`;
      const res = await request(app)
        .put(`/api/perfiles/${profileToUpdate.id}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ nombre: updatedName });
      
      expect(res.statusCode).toBe(200);
      expect(res.body.nombre).toBe(updatedName);
    });
  });

  describe('DELETE /perfiles/:id (Eliminar)', () => {
    let profileToDelete;
    beforeEach(async () => {
      // Creamos un perfil nuevo antes de cada prueba de eliminación
      const uniqueName = `Perfil para Eliminar ${Date.now()}`;
      const res = await request(app)
        .post('/api/perfiles')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ nombre: uniqueName });
      profileToDelete = res.body;
    });

    it('debería RECHAZAR la eliminación a un usuario no administrador (403)', async () => {
      const res = await request(app)
        .delete(`/api/perfiles/${profileToDelete.id}`)
        .set('Authorization', `Bearer ${contributorToken}`);
      expect(res.statusCode).toBe(403);
    });

    it('debería RECHAZAR la eliminación a un usuario no autenticado (401)', async () => {
      const res = await request(app)
        .delete(`/api/perfiles/${profileToDelete.id}`);
      expect(res.statusCode).toBe(401);
    });

    it('debería PERMITIR la eliminación a un administrador (204)', async () => {
      const res = await request(app)
        .delete(`/api/perfiles/${profileToDelete.id}`)
        .set('Authorization', `Bearer ${adminToken}`);
      
      expect(res.statusCode).toBe(204);
    });
  });
});