const { check } = require('express-validator');
const { Category } = require('../config/config.db');

/**
 * Validador para la creación de categorías (nombre y descripción son requeridos).
 */
const validatorCategoryRequire = [
  check('nombre', 'El nombre de la categoría es obligatorio.')
    .notEmpty()
    .trim()
    .custom(async (value) => {
      const category = await Category.findOne({ where: { nombre: value } });
      if (category) {
        throw new Error('El nombre de la categoría ya está en uso.');
      }
    }),
  check('descripcion', 'La descripción es obligatoria.')
    .notEmpty()
    .trim()
];

/**
 * Validador para la actualización de categorías (campos opcionales).
 */
const validatorCategoryOptional = [
  check('nombre', 'El nombre de la categoría no puede estar vacío si se proporciona.').optional().notEmpty().trim(),
  check('descripcion', 'La descripción no puede estar vacía si se proporciona.').optional().notEmpty().trim()
];

module.exports = { validatorCategoryRequire, validatorCategoryOptional };