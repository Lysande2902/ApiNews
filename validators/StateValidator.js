// validators/StateValidator.js
const { check } = require('express-validator');
const { State } = require('../config/config.db'); // Usar el punto de entrada centralizado
const { Op } = require('sequelize');

/**
 * Validador para la creación de estados.
 * Requiere que 'nombre' y 'abreviacion' existan y no estén vacíos.
 * Valida que el nombre y la abreviación no existan previamente.
 */
const validatorStateRequire = [
  check('nombre', 'El nombre del estado es obligatorio.')
    .notEmpty().trim()
    .custom(async (value) => {
      const state = await State.findOne({ where: { nombre: value } });
      if (state) throw new Error('Ya existe un estado con este nombre.');
    }),
  check('abreviacion', 'La abreviación del estado es obligatoria.')
    .notEmpty().trim()
    .custom(async (value) => {
      const state = await State.findOne({ where: { abreviacion: value } });
      if (state) throw new Error('Ya existe un estado con esta abreviación.');
    }),
];

/**
 * Validador para la actualización de estados.
 * Valida los campos 'nombre' y 'abreviacion' solo si se proporcionan en la solicitud.
 * Valida que el nuevo valor no esté en uso por otro estado.
 */
const validatorStateOptional = [
  check('nombre', 'El nombre del estado no puede estar vacío.')
    .optional().notEmpty().trim()
    .custom(async (value, { req }) => {
      const state = await State.findOne({ where: { nombre: value, id: { [Op.ne]: req.params.id } } });
      if (state) throw new Error('El nombre ya está en uso por otro estado.');
    }),
  check('abreviacion', 'La abreviación del estado no puede estar vacía.')
    .optional().notEmpty().trim()
    .custom(async (value, { req }) => {
      const state = await State.findOne({ where: { abreviacion: value, id: { [Op.ne]: req.params.id } } });
      if (state) throw new Error('La abreviación ya está en uso por otro estado.');
    }),
];

module.exports = { validatorStateRequire, validatorStateOptional };