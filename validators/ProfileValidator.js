const { check } = require('express-validator');
const { Profile } = require('../config/config.db');

/**
 * Validador para la creación de perfiles (nombre es requerido).
 */
const validatorProfileRequire = [
  check('nombre', 'El nombre del perfil es obligatorio.')
    .notEmpty()
    .trim()
    .custom(async (value) => {
      const profile = await Profile.findOne({ where: { nombre: value } });
      if (profile) {
        throw new Error('El nombre del perfil ya está en uso.');
      }
    })
];

/**
 * Validador para la actualización de perfiles (nombre es opcional).
 */
const validatorProfileOptional = [
  check('nombre', 'El nombre del perfil no puede estar vacío si se proporciona.').optional().notEmpty().trim()
];

module.exports = { validatorProfileRequire, validatorProfileOptional };