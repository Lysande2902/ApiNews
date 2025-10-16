const express = require('express');
const { get, getById, create, update, destroy } = require('../controllers/NewController');
const { validatorNewRequire, validatorNewOptional } = require('../validators/NewValidator'); // Asumiendo que estos validadores existen
const { handleValidationErrors } = require('../middlewares/validationHandler');
const { authenticateToken } = require('../middlewares/authMiddleware');
const { authorizeNewsAction } = require('../middlewares/newsAuthMiddleware');
const { paginationHandler } = require('../middlewares/paginationHandler');
const api = express.Router();
/**
 * @swagger
 * tags:
 *   name: Noticias
 *   description: API para la gestión de noticias.
 */

/**
 * @swagger
 * components:
 *   schemas:
 *     Noticia:
 *       type: object
 *       properties:
 *         id:
 *           type: integer
 *           description: ID autoincremental de la noticia.
 *           example: 1
 *         titulo:
 *           type: string
 *           description: Título de la noticia.
 *           example: "Anuncian nuevo framework de JavaScript"
 *         descripcion:
 *           type: string
 *           description: Un resumen o descripción corta de la noticia.
 *           example: "La comunidad de desarrollo celebra el lanzamiento de 'JS-Next', que promete mayor rendimiento."
 *         contenido:
 *           type: string
 *           description: El cuerpo completo de la noticia.
 *           example: "El día de hoy, la fundación OpenDev ha anunciado el lanzamiento oficial de 'JS-Next'..."
 *         fecha_publicacion:
 *           type: string
 *           format: date-time
 *           description: Fecha y hora de publicación de la noticia.
 *           example: "2024-05-21T10:00:00.000Z"
 *         imagen:
 *           type: string
 *           description: URL de la imagen principal de la noticia.
 *           example: "https://example.com/images/js-next.png"
 *         activo:
 *           type: boolean
 *           description: Indica si la noticia está activa o no.
 *           example: true
 *         categoria:
 *           type: object
 *           properties:
 *             id:
 *               type: integer
 *               example: 1
 *             nombre:
 *               type: string
 *               example: "Tecnología"
 *         estado:
 *           type: object
 *           properties:
 *             id:
 *               type: integer
 *               example: 1
 *             nombre:
 *               type: string
 *               example: "Publicado"
 *         usuario:
 *           type: object
 *           properties:
 *             id:
 *               type: integer
 *               example: 1
 *             nick:
 *               type: string
 *               example: "jperez"
 *
 *     NoticiaInput:
 *       type: object
 *       required:
 *         - titulo
 *         - descripcion
 *         - contenido
 *         - fecha_publicacion
 *         - imagen
 *         - categoria_id
 *         - estado_id
 *       properties:
 *         titulo:
 *           type: string
 *           example: "Anuncian nuevo framework de JavaScript"
 *         descripcion:
 *           type: string
 *           example: "La comunidad de desarrollo celebra el lanzamiento de 'JS-Next'."
 *         contenido:
 *           type: string
 *           example: "El día de hoy, la fundación OpenDev ha anunciado el lanzamiento oficial..."
 *         fecha_publicacion:
 *           type: string
 *           format: date-time
 *           example: "2024-05-21T10:00:00.000Z"
 *         imagen:
 *           type: string
 *           example: "https://example.com/images/js-next.png"
 *         categoria_id:
 *           type: integer
 *           example: 1
 *         estado_id:
 *           type: integer
 *           example: 1
 *         activo:
 *           type: boolean
 *           example: true
 */

/**
 * @swagger
 * /noticias:
 *   get:
 *     summary: Obtiene una lista de todas las noticias.
 *     tags: [Noticias]
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *         description: Número de la página a obtener.
 *       - in: query
 *         name: size
 *         schema:
 *           type: integer
 *           default: 10
 *         description: Número de noticias por página.
 *     responses:
 *       200:
 *         description: Una lista de noticias.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 totalItems:
 *                   type: integer
 *                   example: 100
 *                 totalPages:
 *                   type: integer
 *                   example: 10
 *                 currentPage:
 *                   type: integer
 *                   example: 1
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Noticia'
 */
api.get('/noticias', [paginationHandler], get);

/**
 * @swagger
 * /noticias/{id}:
 *   get:
 *     summary: Obtiene una noticia por su ID.
 *     tags: [Noticias]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: El ID de la noticia.
 *     responses:
 *       200:
 *         description: Detalles de la noticia.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Noticia'
 *       404:
 *         description: Noticia no encontrada.
 */
api.get('/noticias/:id', getById);

/**
 * @swagger
 * /noticias:
 *   post:
 *     summary: Crea una nueva noticia.
 *     tags: [Noticias]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/NoticiaInput'
 *     responses:
 *       201:
 *         description: Noticia creada exitosamente.
 */
api.post('/noticias', [authenticateToken, ...validatorNewRequire, handleValidationErrors], create);
/**
 * @swagger
 * /noticias/{id}:
 *   put:
 *     summary: Actualiza una noticia existente (Autor, Editor o Admin).
 *     tags: [Noticias]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: El ID de la noticia a actualizar.
 *     requestBody:
 *       description: Campos a actualizar de la noticia. Puedes enviar uno o varios.
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               titulo:
 *                 type: string
 *                 example: "Título de la noticia actualizado"
 *               estado_id:
 *                 type: integer
 *                 example: 2
 *     responses:
 *       200:
 *         description: Noticia actualizada exitosamente.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Noticia'
 *       401:
 *         description: No autorizado. Se requiere un token.
 *       403:
 *         description: Prohibido. No tienes permisos para modificar este recurso.
 *       404:
 *         description: Noticia no encontrada.
 */
api.put('/noticias/:id', [authenticateToken, authorizeNewsAction, ...validatorNewOptional, handleValidationErrors], update);
/**
 * @swagger
 * /noticias/{id}:
 *   delete:
 *     summary: Elimina una noticia por su ID (Autor, Editor o Admin).
 *     tags: [Noticias]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: El ID de la noticia a eliminar.
 *     responses:
 *       204:
 *         description: Noticia eliminada exitosamente (sin contenido).
 *       401:
 *         description: No autorizado. Se requiere un token.
 *       403:
 *         description: Prohibido. No tienes permisos para eliminar este recurso.
 *       404:
 *         description: Noticia no encontrada.
 */
api.delete('/noticias/:id', [authenticateToken, authorizeNewsAction], destroy);

module.exports = api;