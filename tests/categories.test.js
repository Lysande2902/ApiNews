const request = require('supertest');
const app = require('../app');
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

describe('Rutas de Categorías - /api/categorias', () => {

  describe('POST /categorias (Crear)', () => {
    it('debería RECHAZAR la creación a un usuario no administrador (403)', async () => {
      const res = await request(app)
        .post('/api/categorias')
        .set('Authorization', `Bearer ${contributorToken}`)
        .send({ nombre: 'Categoría de Prueba', descripcion: 'Descripción de prueba' });
      expect(res.statusCode).toBe(403);
    });

    it('debería RECHAZAR la creación a un usuario no autenticado (401)', async () => {
      const res = await request(app)
        .post('/api/categorias')
        .send({ nombre: 'Categoría de Prueba', descripcion: 'Descripción de prueba' });
      expect(res.statusCode).toBe(401);
    });

    it('debería PERMITIR la creación a un administrador (201)', async () => {
      const uniqueName = `Categoría Creada por Admin ${Date.now()}`;
      const res = await request(app)
        .post('/api/categorias')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ nombre: uniqueName, descripcion: 'Descripción inicial' }); // Aseguramos que el body se envía
      
      expect(res.statusCode).toBe(201);
      expect(res.body.nombre).toBe(uniqueName);
    });
  });

  describe('PUT /categorias/:id (Actualizar)', () => {
    let categoryToUpdate;
    beforeEach(async () => {
      // Creamos una categoría nueva antes de cada prueba de actualización
      const uniqueName = `Categoría para Actualizar ${Date.now()}`;
      const res = await request(app)
        .post('/api/categorias')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ nombre: uniqueName, descripcion: 'Descripción para actualizar' });
      categoryToUpdate = res.body;
    });

    it('debería RECHAZAR la actualización a un usuario no administrador (403)', async () => {
      const res = await request(app)
        .put(`/api/categorias/${categoryToUpdate.id}`)
        .set('Authorization', `Bearer ${contributorToken}`)
        .send({ nombre: 'Intento de Actualización' });
      expect(res.statusCode).toBe(403);
    });

    it('debería RECHAZAR la actualización a un usuario no autenticado (401)', async () => {
      const res = await request(app)
        .put(`/api/categorias/${categoryToUpdate.id}`)
        .send({ nombre: 'Intento de Actualización' });
      expect(res.statusCode).toBe(401);
    });

    it('debería PERMITIR la actualización a un administrador (200)', async () => {
      const updatedName = `Categoría Actualizada por Admin ${Date.now()}`;
      const res = await request(app)
        .put(`/api/categorias/${categoryToUpdate.id}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ nombre: updatedName });
      
      expect(res.statusCode).toBe(200);
      expect(res.body.nombre).toBe(updatedName);
    });
  });

  describe('DELETE /categorias/:id (Eliminar)', () => {
    let categoryToDelete;
    beforeEach(async () => {
      // Creamos una categoría nueva antes de cada prueba de eliminación
      const uniqueName = `Categoría para Eliminar ${Date.now()}`;
      const res = await request(app)
        .post('/api/categorias')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ nombre: uniqueName, descripcion: 'Descripción para eliminar' });
      categoryToDelete = res.body;
    });

    it('debería RECHAZAR la eliminación a un usuario no administrador (403)', async () => {
      const res = await request(app)
        .delete(`/api/categorias/${categoryToDelete.id}`)
        .set('Authorization', `Bearer ${contributorToken}`);
      expect(res.statusCode).toBe(403);
    });

    it('debería RECHAZAR la eliminación a un usuario no autenticado (401)', async () => {
      const res = await request(app)
        .delete(`/api/categorias/${categoryToDelete.id}`);
      expect(res.statusCode).toBe(401);
    });

    it('debería PERMITIR la eliminación a un administrador (204)', async () => {
      const res = await request(app)
        .delete(`/api/categorias/${categoryToDelete.id}`)
        .set('Authorization', `Bearer ${adminToken}`);
      
      expect(res.statusCode).toBe(204);
    });
  });
});