const { check } = require('express-validator');
const { User } = require('../config/config.db');

/**
 * Validador para el inicio de sesión.
 */
const validatorLogin = [
  check('correo', 'El correo es obligatorio y debe ser un email válido.').isEmail().trim().normalizeEmail(),
  check('contraseña', 'La contraseña es obligatoria.').notEmpty()
];

/**
 * Validador para el registro de nuevos usuarios.
 * Define las reglas para los campos obligatorios.
 */
const validatorRegister = [
  check('nombre', 'El nombre es obligatorio.').notEmpty().trim(),
  check('apellidos', 'Los apellidos son obligatorios.').notEmpty().trim(),
  check('nick', 'El nick es obligatorio.')
    .notEmpty().trim()
    .custom(async (value) => {
      // bail() no se puede encadenar después de custom, pero el throw new Error() ya detiene la ejecución.
      const user = await User.findOne({ where: { nick: value } });
      if (user) {
        throw new Error('El nick ya está en uso.');
      }
    }),
  check('correo', 'El correo debe ser una dirección de email válida.')
    .isEmail().trim().normalizeEmail()
    .custom(async (value) => {
      // El throw new Error() detiene la cadena de validación para este campo.
      const user = await User.findOne({ where: { correo: value } });
      if (user) {
        throw new Error('El correo electrónico ya está registrado.');
      }
    }),
  check('contraseña', 'La contraseña debe tener al menos 8 caracteres.').isLength({ min: 8 }),
];

module.exports = { validatorLogin, validatorRegister };