const express = require('express');
const { get, getById, create, update, destroy } = require('../controllers/StateController');
const { validatorStateRequire, validatorStateOptional } = require('../validators/StateValidator');
const { handleValidationErrors } = require('../middlewares/validationHandler');
const { authenticateToken, authorize } = require('../middlewares/authMiddleware');
 
const api = express.Router();

/**
 * @swagger
 * tags:
 *   name: Estados
 *   description: API para la gestión de los estados de las noticias (ej. Publicado, Borrador).
 */

/**
 * @swagger
 * components:
 *   schemas:
 *     Estado:
 *       type: object
 *       properties:
 *         id:
 *           type: integer
 *           description: ID autoincremental del estado.
 *           example: 1
 *         nombre:
 *           type: string
 *           description: Nombre del estado.
 *           example: "Publicado"
 *         abreviacion:
 *           type: string
 *           description: Abreviación del estado.
 *           example: "PUB"
 *
 *     EstadoInput:
 *       type: object
 *       required:
 *         - nombre
 *         - abreviacion
 *       properties:
 *         nombre:
 *           type: string
 *           example: "En Revisión"
 *         abreviacion:
 *           type: string
 *           example: "REV"
 */

/**
 * @swagger
 * /estados:
 *   get:
 *     summary: Obtiene una lista de todos los estados.
 *     tags: [Estados]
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
 *         description: Número de estados por página.
 *     responses:
 *       200:
 *         description: Una lista de estados.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 totalItems:
 *                   type: integer
 *                   example: 4
 *                 totalPages:
 *                   type: integer
 *                   example: 1
 *                 currentPage:
 *                   type: integer
 *                   example: 1
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Estado'
 */
api.get('/estados', get);

/**
 * @swagger
 * /estados/{id}:
 *   get:
 *     summary: Obtiene un estado por su ID.
 *     tags: [Estados]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: El ID del estado.
 *     responses:
 *       200:
 *         description: Detalles del estado.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Estado'
 *       404:
 *         description: Estado no encontrado.
 */
api.get('/estados/:id', getById);

/**
 * @swagger
 * /estados:
 *   post:
 *     summary: Crea un nuevo estado (Solo Administradores).
 *     tags: [Estados]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/EstadoInput'
 *     responses:
 *       201:
 *         description: Estado creado exitosamente.
 *       400:
 *         description: Error de validación.
 *       401:
 *         description: No autorizado. Se requiere un token.
 *       403:
 *         description: Prohibido. Se requieren permisos de Administrador.
 */
api.post('/estados', [authenticateToken, authorize(['Administrador']), validatorStateRequire, handleValidationErrors], create);

/**
 * @swagger
 * /estados/{id}:
 *   put:
 *     summary: Actualiza un estado existente (Solo Administradores).
 *     tags: [Estados]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: El ID del estado a actualizar.
 *     requestBody:
 *       description: Campos a actualizar del estado.
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               nombre:
 *                 type: string
 *                 example: "Archivado"
 *     responses:
 *       200:
 *         description: Estado actualizado exitosamente.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Estado'
 *       400:
 *         description: Error de validación.
 *       401:
 *         description: No autorizado. Se requiere un token.
 *       403:
 *         description: Prohibido. Se requieren permisos de Administrador.
 *       404:
 *         description: Estado no encontrado.
 */
api.put('/estados/:id', [authenticateToken, authorize(['Administrador']), validatorStateOptional, handleValidationErrors], update);

/**
 * @swagger
 * /estados/{id}:
 *   delete:
 *     summary: Elimina un estado por su ID (Solo Administradores).
 *     tags: [Estados]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: El ID del estado a eliminar.
 *     responses:
 *       204:
 *         description: Estado eliminado exitosamente (sin contenido).
 *       401:
 *         description: No autorizado. Se requiere un token de autenticación válido.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorAuth'
 *       403:
 *         description: Prohibido. El usuario no tiene permisos de Administrador.
 *       404:
 *         description: Estado no encontrado.
 */
api.delete('/estados/:id', [authenticateToken, authorize(['Administrador'])], destroy);

module.exports = api;