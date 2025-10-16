const request = require('supertest');
const app = require('../app');
const { sequelizeTest, setupTestDB } = require('./config.db.setup.js');
const { initializeTestEnvironment } = require('./test.helpers');

let adminToken, contributorToken, editorToken, models;
let adminUser, contributorUser;
let testCategory, testState;
let newsByContributor, newsByAdmin;

// Hook para configurar la base de datos y crear datos iniciales antes de todas las pruebas
beforeAll(async () => {
  const testEnv = await initializeTestEnvironment();
  adminToken = testEnv.adminToken;
  contributorToken = testEnv.contributorToken;
  editorToken = testEnv.editorToken;
  testCategory = testEnv.testCategory;
  testState = testEnv.testState;
  models = testEnv.models;

  // Obtenemos los usuarios para conocer sus IDs
  const { User, New } = models;
  adminUser = await User.findOne({ where: { nick: 'adminuser' } });
  contributorUser = await User.findOne({ where: { nick: 'contribuser' } });

  // Creamos una noticia para cada usuario
  newsByContributor = await New.create({
    titulo: 'Noticia del Contribuidor',
    descripcion: 'Descripción de la noticia del contribuidor.',
    contenido: 'Contenido completo de la noticia del contribuidor.',
    fecha_publicacion: new Date(),
    imagen: 'http://example.com/image1.png',
    categoria_id: testCategory.id,
    estado_id: testState.id,
    usuario_id: contributorUser.id,
  });

  newsByAdmin = await New.create({
    titulo: 'Noticia del Administrador',
    descripcion: 'Descripción de la noticia del admin.',
    contenido: 'Contenido completo de la noticia del administrador.',
    fecha_publicacion: new Date(),
    imagen: 'http://example.com/image2.png',
    categoria_id: testCategory.id,
    estado_id: testState.id,
    usuario_id: adminUser.id,
  });
});

describe('Rutas de Noticias - Permisos de Edición y Eliminación', () => {

  // --- Pruebas para PUT /noticias/:id (Actualizar) ---
  describe('PUT /noticias/:id', () => {
    it('debería PERMITIR a un contribuidor actualizar su PROPIA noticia (200)', async () => {
      const res = await request(app)
        .put(`/api/noticias/${newsByContributor.id}`)
        .set('Authorization', `Bearer ${contributorToken}`)
        .send({ titulo: 'Título Actualizado por Autor' });

      expect(res.statusCode).toBe(200);
      expect(res.body.titulo).toBe('Título Actualizado por Autor');
    });

    it('debería RECHAZAR a un contribuidor actualizar una noticia AJENA (403)', async () => {
      const res = await request(app)
        .put(`/api/noticias/${newsByAdmin.id}`)
        .set('Authorization', `Bearer ${contributorToken}`)
        .send({ titulo: 'Intento de Hackeo' });

      expect(res.statusCode).toBe(403);
    });

    it('debería PERMITIR a un administrador actualizar una noticia AJENA (200)', async () => {
      const res = await request(app)
        .put(`/api/noticias/${newsByContributor.id}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ titulo: 'Título Actualizado por Admin' });

      expect(res.statusCode).toBe(200);
      expect(res.body.titulo).toBe('Título Actualizado por Admin');
    });

    it('debería RECHAZAR a un usuario no autenticado actualizar cualquier noticia (401)', async () => {
        const res = await request(app)
          .put(`/api/noticias/${newsByContributor.id}`)
          .send({ titulo: 'Intento sin token' });
  
        expect(res.statusCode).toBe(401);
      });

  });

  // --- Pruebas para DELETE /noticias/:id (Eliminar) ---
  describe('DELETE /noticias/:id', () => {
    it('debería RECHAZAR a un contribuidor eliminar una noticia AJENA (403)', async () => {
      const res = await request(app)
        .delete(`/api/noticias/${newsByAdmin.id}`)
        .set('Authorization', `Bearer ${contributorToken}`);

      expect(res.statusCode).toBe(403);
    });

    it('debería PERMITIR a un administrador eliminar una noticia AJENA (204)', async () => {
      // El admin elimina la noticia del contribuidor
      const res = await request(app)
        .delete(`/api/noticias/${newsByContributor.id}`)
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.statusCode).toBe(204);

      // Verificamos que la noticia del contribuidor fue eliminada
      const deletedNewsRes = await request(app).get(`/api/noticias/${newsByContributor.id}`);
      expect(deletedNewsRes.statusCode).toBe(404);

      // Y, crucialmente, verificamos que la noticia del administrador NO fue eliminada
      const adminNewsRes = await request(app).get(`/api/noticias/${newsByAdmin.id}`);
      expect(adminNewsRes.statusCode).toBe(200);
    });

    it('debería PERMITIR a un contribuidor eliminar su PROPIA noticia (204)', async () => {
        // Para esta prueba, creamos una nueva noticia para el contribuidor
        const newNews = await models.New.create({
            titulo: 'Noticia para ser eliminada', descripcion: '...', contenido: 'Contenido de la noticia a eliminar.',
            fecha_publicacion: new Date(), imagen: 'http://example.com/image3.png',
            categoria_id: 1, estado_id: 1, usuario_id: contributorUser.id,
        });

        const res = await request(app)
            .delete(`/api/noticias/${newNews.id}`)
            .set('Authorization', `Bearer ${contributorToken}`);

        expect(res.statusCode).toBe(204);
    });

    it('debería RECHAZAR a un usuario no autenticado eliminar cualquier noticia (401)', async () => {
        const res = await request(app)
          .delete(`/api/noticias/${newsByAdmin.id}`);
  
        expect(res.statusCode).toBe(401);
    });
  });
});