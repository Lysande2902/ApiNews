const { check } = require('express-validator');
const { User, Profile } = require('../config/config.db');
const { Op } = require('sequelize');

/**
 * Validador para la creación de usuarios.
 * Define las reglas para los campos obligatorios al crear un nuevo usuario.
 */
const validatorUserRequire = [
  check('perfil_id')
    .exists().withMessage('El ID del perfil es obligatorio.')
    .isInt().withMessage('El ID del perfil debe ser un número.')
    .custom(async (value) => {
      const profile = await Profile.findByPk(value);
      if (!profile) throw new Error('El perfil con el ID especificado no existe.');
    }),
  check('nombre', 'El nombre es obligatorio.').notEmpty().trim(),
  check('apellidos', 'Los apellidos son obligatorios.').notEmpty().trim(),
  check('nick', 'El nick es obligatorio.')
    .notEmpty().trim()
    .custom(async (value) => {
      const user = await User.findOne({ where: { nick: value } });
      if (user) {
        throw new Error('El nick ya está en uso.');
      }
    }),
  check('correo', 'El correo debe ser una dirección de email válida.')
    .isEmail().trim().normalizeEmail()
    .custom(async (value) => {
      const user = await User.findOne({ where: { correo: value } });
      if (user) {
        throw new Error('El correo electrónico ya está registrado.');
      }
    }),
  check('contraseña', 'La contraseña debe tener al menos 8 caracteres.').isLength({ min: 8 }),
];

/**
 * Validador para la actualización de usuarios.
 * Define reglas opcionales para los campos que se pueden actualizar.
 * La contraseña no se debe actualizar por esta vía por seguridad.
 */
const validatorUserOptional = [
  check('perfil_id')
    .optional().isInt().withMessage('El ID del perfil debe ser un número.')
    .custom(async (value) => {
      const profile = await Profile.findByPk(value);
      if (!profile) throw new Error('El perfil con el ID especificado no existe.');
    }),
  check('nombre', 'El nombre no puede estar vacío.').optional().notEmpty().trim(),
  check('apellidos', 'Los apellidos no pueden estar vacíos.').optional().notEmpty().trim(),
  check('nick', 'El nick no puede estar vacío.')
    .optional().notEmpty().trim()
    .custom(async (value, { req }) => {
      const user = await User.findOne({
        where: {
          nick: value,
          id: { [Op.ne]: req.params.id }, // [Op.ne] significa "not equal"
        },
      });
      if (user) throw new Error('El nick ya está en uso por otro usuario.');
    }),
  check('correo')
    .optional().isEmail().withMessage('El correo debe ser una dirección de email válida.').trim().normalizeEmail()
    .custom(async (value, { req }) => {
      const user = await User.findOne({
        where: {
          correo: value,
          id: { [Op.ne]: req.params.id },
        },
      });
      if (user) throw new Error('El correo electrónico ya está en uso por otro usuario.');
    }),
];

module.exports = { validatorUserRequire, validatorUserOptional };