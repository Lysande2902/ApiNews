const express = require('express');
const { get, getById, create, update, destroy } = require('../controllers/CategoryController');
const { validatorCategoryRequire, validatorCategoryOptional } = require('../validators/CategoryValidator');
const { handleValidationErrors } = require('../middlewares/validationHandler');
const { authenticateToken, authorize } = require('../middlewares/authMiddleware');

const api = express.Router();

/**
 * @swagger
 * tags:
 *   name: Categorías
 *   description: API para la gestión de categorías de noticias.
 */

/**
 * @swagger
 * components:
 *   schemas:
 *     Categoria:
 *       type: object
 *       properties:
 *         id:
 *           type: integer
 *           description: ID autoincremental de la categoría.
 *           example: 1
 *         nombre:
 *           type: string
 *           description: Nombre de la categoría.
 *           example: "Deportes"
 *         descripcion:
 *           type: string
 *           description: Descripción de la categoría.
 *           example: "Noticias relacionadas con el mundo del deporte."
 *         activo:
 *           type: boolean
 *           description: Indica si la categoría está activa.
 *           example: true
 *
 *     CategoriaInput:
 *       type: object
 *       required:
 *         - nombre
 *         - descripcion
 *       properties:
 *         nombre:
 *           type: string
 *           example: "Tecnología"
 *         descripcion:
 *           type: string
 *           example: "Últimas noticias sobre gadgets y software."
 *         activo:
 *           type: boolean
 *           example: true
 */

/**
 * @swagger
 * /categorias:
 *   get:
 *     summary: Obtiene una lista de todas las categorías.
 *     tags: [Categorías]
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
 *         description: Número de categorías por página.
 *     responses:
 *       200:
 *         description: Una lista de categorías.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 totalItems:
 *                   type: integer
 *                   example: 20
 *                 totalPages:
 *                   type: integer
 *                   example: 2
 *                 currentPage:
 *                   type: integer
 *                   example: 1
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Categoria'
 */
api.get('/categorias', get);

/**
 * @swagger
 * /categorias/{id}:
 *   get:
 *     summary: Obtiene una categoría por su ID.
 *     tags: [Categorías]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: El ID de la categoría.
 *     responses:
 *       200:
 *         description: Detalles de la categoría.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Categoria'
 *       404:
 *         description: Categoría no encontrada.
 */
api.get('/categorias/:id', getById);

/**
 * @swagger
 * /categorias:
 *   post:
 *     summary: Crea una nueva categoría (Solo Administradores).
 *     tags: [Categorías]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CategoriaInput'
 *     responses:
 *       201:
 *         description: Categoría creada exitosamente.
 *       400:
 *         description: Error de validación (ej. nombre duplicado).
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorValidation'
 *       401:
 *         description: No autorizado. Se requiere un token.
 *       403:
 *         description: Prohibido. Se requieren permisos de Administrador.
 */
api.post('/categorias', [authenticateToken, authorize(['Administrador']), validatorCategoryRequire, handleValidationErrors], create);

/**
 * @swagger
 * /categorias/{id}:
 *   put:
 *     summary: Actualiza una categoría existente (Solo Administradores).
 *     tags: [Categorías]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: El ID de la categoría a actualizar.
 *     requestBody:
 *       description: Campos a actualizar de la categoría.
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               descripcion:
 *                 type: string
 *                 example: "Todo sobre el deporte nacional e internacional."
 *     responses:
 *       200:
 *         description: Categoría actualizada exitosamente.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Categoria'
 *       400:
 *         description: Error de validación.
 *       401:
 *         description: No autorizado. Se requiere un token.
 *       403:
 *         description: Prohibido. Se requieren permisos de Administrador.
 *       404:
 *         description: Categoría no encontrada.
 */
api.put('/categorias/:id', [authenticateToken, authorize(['Administrador']), validatorCategoryOptional, handleValidationErrors], update);

/**
 * @swagger
 * /categorias/{id}:
 *   delete:
 *     summary: Elimina una categoría por su ID (Solo Administradores).
 *     tags: [Categorías]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: El ID de la categoría a eliminar.
 *     responses:
 *       204:
 *         description: Categoría eliminada exitosamente (sin contenido).
 *       401:
 *         description: No autorizado. Se requiere un token.
 *       403:
 *         description: Prohibido. Se requieren permisos de Administrador.
 *       404:
 *         description: Categoría no encontrada.
 */
api.delete('/categorias/:id', [authenticateToken, authorize(['Administrador'])], destroy);

module.exports = api;