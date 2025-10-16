const { validationResult } = require('express-validator');

/**
 * Middleware para manejar los resultados de las validaciones de express-validator.
 * Centraliza la lógica de errores de validación para mantener los controladores limpios.
 * @param {import('express').Request} req - El objeto de solicitud de Express.
 * @param {import('express').Response} res - El objeto de respuesta de Express.
 * @param {import('express').NextFunction} next - La función para pasar al siguiente middleware.
 */
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(422).json({
      error: 'Error de validación',
      details: errors.array().map(e => e.msg) // Estandariza la salida a un array de mensajes
    });
  }
  next();
};

module.exports = { handleValidationErrors };