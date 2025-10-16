const { check } = require('express-validator');

/**
 * Validador para la creación de noticias (campos requeridos).
 */
const validatorNewRequire = [
  check('titulo', 'El título es obligatorio.').notEmpty().trim(),
  check('descripcion', 'La descripción es obligatoria.').notEmpty().trim(),
  check('contenido', 'El contenido es obligatorio.').notEmpty().trim(),
  check('fecha_publicacion', 'La fecha de publicación es obligatoria y debe ser una fecha válida.').isISO8601().toDate(),
  check('imagen', 'La URL de la imagen es obligatoria y debe ser una URL válida.').isURL(),
  check('categoria_id', 'El ID de la categoría es obligatorio y debe ser un entero.').isInt(),
  check('estado_id', 'El ID del estado es obligatorio y debe ser un entero.').isInt(),
];

/**
 * Validador para la actualización de noticias (campos opcionales).
 */
const validatorNewOptional = [
  check('titulo').optional().notEmpty().trim(),
  check('descripcion').optional().notEmpty().trim(),
  check('contenido').optional().notEmpty().trim(),
  check('fecha_publicacion').optional().isISO8601().toDate(),
  check('imagen').optional().isURL(),
  check('categoria_id').optional().isInt(),
  check('estado_id').optional().isInt(),
];

module.exports = { validatorNewRequire, validatorNewOptional };