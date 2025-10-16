const jwt = require('jsonwebtoken');
const { AuthError } = require('../controllers/customErrors');

/**
 * Middleware de AUTENTICACIÓN.
 * Verifica la presencia y validez de un token JWT en el encabezado de autorización.
 * Si el token es válido, decodifica el payload y lo adjunta a `req.user`.
 *
 * @param {import('express').Request} req - Objeto de solicitud.
 * @param {import('express').Response} res - Objeto de respuesta.
 * @param {import('express').NextFunction} next - Función para pasar al siguiente middleware.
 */
const authenticateToken = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new AuthError('Acceso denegado. Token no proporcionado o con formato incorrecto.');
    }

    const token = authHeader.split(' ')[1];

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    req.user = decoded.usuario;

    next(); // El token es válido, continuar.
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      next(new AuthError('Token expirado. Por favor, inicie sesión de nuevo.'));
    } else {
      next(new AuthError('Token inválido.'));
    }
  }
};

/**
 * Middleware factory para AUTORIZACIÓN basada en roles.
 * Crea un middleware que verifica si el usuario autenticado tiene uno de los roles permitidos.
 * @param {string[]} allowedRoles - Un array de nombres de roles permitidos (ej. ['Administrador', 'Editor']).
 * Este middleware DEBE ejecutarse DESPUÉS de `authenticateToken`.
 *
 * @param {import('express').Request} req - Objeto de solicitud.
 * @param {import('express').Response} res - Objeto de respuesta.
 * @param {import('express').NextFunction} next - Función para pasar al siguiente middleware.
 */
const authorize = (allowedRoles) => {
  return (req, res, next) => {
    if (req.user && allowedRoles.includes(req.user.perfil)) {
      return next(); // El rol del usuario está permitido, continuar.
    }
    // Usamos un AuthError con código 403 Forbidden.
    return next(new AuthError('Acceso denegado. No tienes los permisos necesarios para este recurso.', 403));
  };
};

module.exports = { authenticateToken, authorize };