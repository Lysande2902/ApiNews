const { NotFoundError } = require('./customErrors');
const logger = require('../config/logger');

/**
 * @fileoverview Middleware global para el manejo de errores.
 *
 * Este middleware captura cualquier error que ocurra en las rutas de la aplicación,
 * lo registra en la consola y envía una respuesta estandarizada.
 */

/**
 * Manejador de errores global para Express.
 * @param {Error} err - El objeto de error.
 * @param {import('express').Request} req - El objeto de solicitud de Express.
 * @param {import('express').Response} res - El objeto de respuesta de Express.
 * @param {import('express').NextFunction} next - La función para pasar al siguiente middleware.
 */
const errorHandler = (err, req, res, next) => {
  // Registra el error utilizando Winston.
  logger.error(err);

  // Errores personalizados
  if (err.statusCode) {
    return res.status(err.statusCode).json({
      error: err.name,
      details: [err.message]
    });
  }

  // Error de restricción de unicidad de Sequelize
  if (err.name === 'SequelizeUniqueConstraintError') {
    return res.status(409).json({
      error: 'Conflicto de Datos',
      details: err.errors.map(e => `El campo '${e.path}' con valor '${e.value}' ya existe.`)
    });
  }

  // Error de clave foránea de Sequelize
  if (err.name === 'SequelizeForeignKeyConstraintError') {
    return res.status(400).json({
      error: 'Error de Referencia',
      details: [`El recurso referenciado con la clave foránea '${err.fields.join(', ')}' no existe.`]
    });
  }

  // Error de validación de Sequelize
  if (err.name === 'SequelizeValidationError') {
    return res.status(422).json({
        error: 'Error de Validación',
        details: err.errors.map(e => e.message)
    });
  }

  // Error de base de datos de Sequelize (ej. tipo de dato incorrecto)
  if (err.name === 'SequelizeDatabaseError') {
    return res.status(400).json({
      error: 'Error de Base de Datos',
      details: [err.message]
    });
  }

  // Envía una respuesta genérica de error 500
  res.status(500).json({
    error: 'Error Interno del Servidor',
    details: [err.message || 'Ha ocurrido un error inesperado.']
  });
};

module.exports = errorHandler;