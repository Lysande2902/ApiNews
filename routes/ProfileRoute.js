const express = require('express');
const { get, getById, create, update, destroy } = require('../controllers/ProfileController');
const { validatorProfileRequire, validatorProfileOptional } = require('../validators/ProfileValidator');
const { handleValidationErrors } = require('../middlewares/validationHandler');
const { authenticateToken, authorize } = require('../middlewares/authMiddleware');
 
const api = express.Router();

/**
 * @swagger
 * tags:
 *   name: Perfiles
 *   description: API para la gestión de perfiles de usuario.
 */

/**
 * @swagger
 * components:
 *   schemas:
 *     Perfil:
 *       type: object
 *       properties:
 *         id:
 *           type: integer
 *           description: ID autoincremental del perfil.
 *           example: 1
 *         nombre:
 *           type: string
 *           description: Nombre del perfil.
 *           example: Administrador
 *       required:
 *         - nombre
 */

/**
 * @swagger
 * /perfiles:
 *   get:
 *     summary: Obtiene una lista de todos los perfiles.
 *     tags: [Perfiles]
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
 *         description: Número de perfiles por página.
 *     responses:
 *       200:
 *         description: Una lista de perfiles.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 totalItems:
 *                   type: integer
 *                   example: 5
 *                 totalPages:
 *                   type: integer
 *                   example: 1
 *                 currentPage:
 *                   type: integer
 *                   example: 1
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Perfil'
 */
api.get('/perfiles', get);

/**
 * @swagger
 * /perfiles/{id}:
 *   get:
 *     summary: Obtiene un perfil por su ID.
 *     tags: [Perfiles]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: El ID del perfil.
 *     responses:
 *       200:
 *         description: Detalles del perfil.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Perfil'
 *       404:
 *         description: Perfil no encontrado.
 */
api.get('/perfiles/:id', getById);

/**
 * @swagger
 * /perfiles:
 *   post:
 *     summary: Crea un nuevo perfil (Solo Administradores).
 *     tags: [Perfiles]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               nombre:
 *                 type: string
 *                 example: Editor
 *     responses:
 *       201:
 *         description: Perfil creado exitosamente.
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
api.post('/perfiles', [authenticateToken, authorize(['Administrador']), ...validatorProfileRequire, handleValidationErrors], create);

/**
 * @swagger
 * /perfiles/{id}:
 *   put:
 *     summary: Actualiza un perfil existente (Solo Administradores).
 *     tags: [Perfiles]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: El ID del perfil a actualizar.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               nombre:
 *                 type: string
 *                 example: Moderador
 *     responses:
 *       200:
 *         description: Perfil actualizado exitosamente.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Perfil'
 *       400:
 *         description: Error de validación.
 *       401:
 *         description: No autorizado. Se requiere un token.
 *       403:
 *         description: Prohibido. Se requieren permisos de Administrador.
 *       404:
 *         description: Perfil no encontrado.
 */
api.put('/perfiles/:id', [authenticateToken, authorize(['Administrador']), ...validatorProfileOptional, handleValidationErrors], update);

/**
 * @swagger
 * /perfiles/{id}:
 *   delete:
 *     summary: Elimina un perfil por su ID (Solo Administradores).
 *     tags: [Perfiles]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: El ID del perfil a eliminar.
 *     responses:
 *       204:
 *         description: Perfil eliminado exitosamente (sin contenido).
 *       401:
 *         description: No autorizado. Se requiere un token.
 *       403:
 *         description: Prohibido. Se requieren permisos de Administrador.
 *       404:
 *         description: Perfil no encontrado.
 */
api.delete('/perfiles/:id', [authenticateToken, authorize(['Administrador'])], destroy);

module.exports = api;
