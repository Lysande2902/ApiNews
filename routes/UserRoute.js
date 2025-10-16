const express = require('express');
const { get, getById, create, update, destroy } = require('../controllers/UserController');
const { validatorUserRequire, validatorUserOptional } = require('../validators/UserValidator');
const { handleValidationErrors } = require('../middlewares/validationHandler');
const { authenticateToken, authorize } = require('../middlewares/authMiddleware');
const api = express.Router();

/**
 * @swagger
 * tags:
 *   name: Usuarios
 *   description: API para la gestión de usuarios.
 */

/**
 * @swagger
 * components:
 *   schemas:
 *     Usuario:
 *       type: object
 *       properties:
 *         id:
 *           type: integer
 *           description: ID autoincremental del usuario.
 *           example: 1
 *         nick:
 *           type: string
 *           description: Nickname único del usuario.
 *           example: "jperez"
 *         nombre:
 *           type: string
 *           description: Nombre del usuario.
 *           example: "Juan"
 *         apellidos:
 *           type: string
 *           description: Apellidos del usuario.
 *           example: "Pérez"
 *         correo:
 *           type: string
 *           format: email
 *           description: Correo electrónico del usuario.
 *           example: "juan.perez@example.com"
 *         perfil:
 *           type: object
 *           properties:
 *             id:
 *               type: integer
 *               example: 1
 *             nombre:
 *               type: string
 *               example: "Administrador"
 *
 *     UsuarioInput:
 *       type: object
 *       required:
 *         - perfil_id
 *         - nombre
 *         - apellidos
 *         - nick
 *         - correo
 *         - contraseña
 *       properties:
 *         perfil_id:
 *           type: integer
 *           description: ID del perfil a asignar al usuario.
 *           example: 1
 *         nombre:
 *           type: string
 *           example: "Ana"
 *         apellidos:
 *           type: string
 *           example: "García"
 *         nick:
 *           type: string
 *           example: "agarcia"
 *         correo:
 *           type: string
 *           format: email
 *           example: "ana.garcia@example.com"
 *         contraseña:
 *           type: string
 *           format: password
 *           example: "ClaveSegura123!"
 */

/**
 * @swagger
 * /usuarios:
 *   get:
 *     summary: Obtiene una lista de todos los usuarios.
 *     tags: [Usuarios]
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
 *         description: Número de usuarios por página.
 *     responses:
 *       200:
 *         description: Una lista de usuarios.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 totalItems:
 *                   type: integer
 *                   example: 50
 *                 totalPages:
 *                   type: integer
 *                   example: 5
 *                 currentPage:
 *                   type: integer
 *                   example: 1
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Usuario' 
 */
api.get('/usuarios', [authenticateToken, authorize(['Administrador'])], get);

/**
 * @swagger
 * /usuarios/{id}:
 *   get:
 *     summary: Obtiene un usuario por su ID.
 *     tags: [Usuarios (Admin)]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: El ID del usuario.
 *     responses:
 *       200:
 *         description: Detalles del usuario.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Usuario'
 *       404:
 *         description: Usuario no encontrado.
 */
api.get('/usuarios/:id', [authenticateToken, authorize(['Administrador'])], getById);

/**
 * @swagger
 * /usuarios:
 *   post:
 *     summary: Crea un nuevo usuario (solo administradores).
 *     tags: [Usuarios (Admin)]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/UsuarioInput'
 *     responses:
 *       201:
 *         description: Usuario creado exitosamente.
 */
api.post('/usuarios', [authenticateToken, authorize(['Administrador']), validatorUserRequire, handleValidationErrors], create);

/**
 * @swagger
 * /usuarios/{id}:
 *   put:
 *     summary: Actualiza un usuario existente (solo administradores).
 *     tags: [Usuarios (Admin)]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: El ID del usuario a actualizar.
 *     requestBody:
 *       description: Campos a actualizar del usuario. La contraseña no se puede actualizar por esta vía.
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               nick:
 *                 type: string
 *                 example: "anagarcia_updated"
 *               nombre:
 *                 type: string
 *                 example: "Ana María"
 *     responses:
 *       200:
 *         description: Usuario actualizado exitosamente.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Usuario'
 *       404:
 *         description: Usuario no encontrado.
 */
api.put('/usuarios/:id', [authenticateToken, authorize(['Administrador']), validatorUserOptional, handleValidationErrors], update);

/**
 * @swagger
 * /usuarios/{id}:
 *   delete:
 *     summary: Elimina un usuario por su ID (solo administradores).
 *     tags: [Usuarios (Admin)]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: El ID del usuario a eliminar.
 *     responses:
 *       204:
 *         description: Usuario eliminado exitosamente (sin contenido).
 *       404:
 *         description: Usuario no encontrado.
 */
api.delete('/usuarios/:id', [authenticateToken, authorize(['Administrador'])], destroy);

module.exports = api;
