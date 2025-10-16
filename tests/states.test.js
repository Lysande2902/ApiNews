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

describe('Rutas de Estados - /api/estados', () => {

  describe('POST /estados (Crear)', () => {
    it('debería RECHAZAR la creación a un usuario no administrador (403)', async () => {
      const res = await request(app)
        .post('/api/estados')
        .set('Authorization', `Bearer ${contributorToken}`)
        .send({ nombre: 'Estado de Prueba', abreviacion: 'PRB' });
      expect(res.statusCode).toBe(403);
    });

    it('debería RECHAZAR la creación a un usuario no autenticado (401)', async () => {
      const res = await request(app)
        .post('/api/estados')
        .send({ nombre: 'Estado de Prueba', abreviacion: 'PRB' });
      expect(res.statusCode).toBe(401);
    });

    it('debería PERMITIR la creación a un administrador (201)', async () => {
      const uniqueName = `Estado Creado por Admin ${Date.now()}`;
      const res = await request(app)
        .post('/api/estados')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ nombre: uniqueName, abreviacion: `A${Date.now() % 10000}` });
      
      expect(res.statusCode).toBe(201);
      expect(res.body.nombre).toBe(uniqueName);
    });
  });

  describe('PUT /estados/:id (Actualizar)', () => {
    let stateToUpdate;
    beforeEach(async () => {
      // Creamos un estado nuevo antes de cada prueba de actualización
      const uniqueName = `Estado para Actualizar ${Date.now()}`;
      const res = await request(app)
        .post('/api/estados')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ nombre: uniqueName, abreviacion: `U${Date.now() % 10000}` });
      stateToUpdate = res.body;
    });

    it('debería RECHAZAR la actualización a un usuario no administrador (403)', async () => {
      const res = await request(app)
        .put(`/api/estados/${stateToUpdate.id}`)
        .set('Authorization', `Bearer ${contributorToken}`)
        .send({ nombre: 'Intento de Actualización' });
      expect(res.statusCode).toBe(403);
    });

    it('debería RECHAZAR la actualización a un usuario no autenticado (401)', async () => {
      const res = await request(app)
        .put(`/api/estados/${stateToUpdate.id}`)
        .send({ nombre: 'Intento de Actualización' });
      expect(res.statusCode).toBe(401);
    });

    it('debería PERMITIR la actualización a un administrador (200)', async () => {
      const updatedName = `Estado Actualizado por Admin ${Date.now()}`;
      const res = await request(app)
        .put(`/api/estados/${stateToUpdate.id}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ nombre: updatedName });
      
      expect(res.statusCode).toBe(200);
      expect(res.body.nombre).toBe(updatedName);
    });
  });

  describe('DELETE /estados/:id (Eliminar)', () => {
    let stateToDelete;
    beforeEach(async () => {
      // Creamos un estado nuevo antes de cada prueba de eliminación
      const uniqueName = `Estado para Eliminar ${Date.now()}`;
      const res = await request(app)
        .post('/api/estados')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ nombre: uniqueName, abreviacion: `D${Date.now() % 10000}` });
      stateToDelete = res.body;
    });

    it('debería RECHAZAR la eliminación a un usuario no administrador (403)', async () => {
      const res = await request(app)
        .delete(`/api/estados/${stateToDelete.id}`)
        .set('Authorization', `Bearer ${contributorToken}`);
      expect(res.statusCode).toBe(403);
    });

    it('debería RECHAZAR la eliminación a un usuario no autenticado (401)', async () => {
      const res = await request(app)
        .delete(`/api/estados/${stateToDelete.id}`);
      expect(res.statusCode).toBe(401);
    });

    it('debería PERMITIR la eliminación a un administrador (204)', async () => {
      const res = await request(app)
        .delete(`/api/estados/${stateToDelete.id}`)
        .set('Authorization', `Bearer ${adminToken}`);
      
      expect(res.statusCode).toBe(204);
    });
  });
});