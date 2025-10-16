const { AuthError } = require('../controllers/customErrors');

/**
 * Middleware de AUTORIZACIÓN específico para Administradores.
 * Verifica si el usuario autenticado tiene el rol de 'Administrador'.
 * Este middleware DEBE ejecutarse DESPUÉS de `authenticateToken`.
 *
 * @param {import('express').Request} req - Objeto de solicitud.
 * @param {import('express').Response} res - Objeto de respuesta.
 * @param {import('express').NextFunction} next - Función para pasar al siguiente middleware.
 */
const authorizeAdmin = (req, res, next) => {
  if (req.user && req.user.perfil === 'Administrador') {
    return next(); // El usuario es Administrador, continuar.
  }
  // Usamos un AuthError con código 403 Forbidden.
  next(new AuthError('Acceso denegado. Se requieren permisos de Administrador.', 403));
};

module.exports = { authorizeAdmin };