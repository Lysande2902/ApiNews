const { New, Category, State, User, Profile } = require('../config/config.db');
const { AuthError, NotFoundError } = require('../controllers/customErrors');

/**
 * Middleware de AUTORIZACIÓN para acciones en noticias.
 * Verifica si el usuario autenticado tiene permisos para modificar o eliminar una noticia específica.
 * Permite la acción si el usuario es el autor de la noticia, un 'Administrador' o un 'Editor'.
 * Este middleware DEBE ejecutarse DESPUÉS de `authenticateToken`.
 *
 * @param {import('express').Request} req - Objeto de solicitud.
 * @param {import('express').Response} res - Objeto de respuesta.
 * @param {import('express').NextFunction} next - Función para pasar al siguiente middleware.
 */
const authorizeNewsAction = async (req, res, next) => {
  try {
    const newsId = req.params.id;
    const user = req.user;
    
    // Definimos las relaciones para obtener la entidad completa
    const relations = [
      { model: Category, attributes: ['id', 'nombre', 'descripcion'], as: 'categoria' },
      { model: State, attributes: ['id', 'nombre', 'abreviacion'], as: 'estado' },
      { model: User, attributes: ['id', 'perfil_id', 'nick', 'nombre'], as: 'usuario', include: [{ model: Profile, attributes: ['id', 'nombre'], as: 'perfil' }] }
    ];
    
    const newsEntity = await New.findByPk(newsId, {
      include: relations,
      rejectOnEmpty: new NotFoundError('Noticia no encontrada')
    });

    const esAutor = newsEntity.usuario_id === user.id;
    const esAdmin = user.perfil === 'Administrador';
    const esEditor = user.perfil === 'Editor';
    
    if (esAutor || esAdmin || esEditor) {
      // Adjuntamos la entidad encontrada al objeto `req` para que el controlador la reutilice.
      req.entity = newsEntity;
      return next();
    }
    
    // Si no tiene permisos, lanzamos el error.
    next(new AuthError('Acceso denegado. No tienes los permisos necesarios para esta acción.', 403));
  } catch (err) {
    next(err);
  }
};

module.exports = { authorizeNewsAction };