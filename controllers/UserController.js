const { User, Profile } = require('../config/config.db');
const { NotFoundError, BadRequestError } = require('./customErrors');

/**
 * @constant relations
 * @description Relaciones a incluir en las consultas de User.
 * @type {Array<Object>}
 */
const relations = [
  { model: Profile, attributes: ['id', 'nombre'], as: 'perfil' }
];

/**
 * @function get
 * @description Obtiene todos los usuarios, con opción de filtros.
 * @param {Object} req - Objeto de solicitud de Express.
 * @param {Object} res - Objeto de respuesta de Express.
 * @param {import('express').NextFunction} next - The next middleware function.
 */
const get = async (req, res, next) => {
  try {
    const { nombre, apellidos, nick, page = 1, size = 10 } = req.query;

    const pageNum = parseInt(page, 10);
    const pageSize = parseInt(size, 10);

    const offset = (pageNum - 1) * pageSize;
    const limit = pageSize;

    const filters = {};
    if (nombre) filters.nombre = nombre;
    if (apellidos) filters.apellidos = apellidos;
    if (nick) filters.nick = nick;

    const { count, rows } = await User.findAndCountAll({
      where: filters, include: relations, limit, offset, order: [['nombre', 'ASC']]
    });
    res.json({ totalItems: count, totalPages: Math.ceil(count / pageSize), currentPage: pageNum, data: rows });
  } catch (err) {
    next(err);
  }
};

/**
 * @function getById
 * @description Obtiene un usuario por su ID.
 * @param {Object} req - Objeto de solicitud de Express.
 * @param {Object} res - Objeto de respuesta de Express.
 * @param {import('express').NextFunction} next - The next middleware function.
 */
const getById = async (req, res, next) => {
  try {
    const entity = await User.findByPk(req.params.id, {
      include: relations,
      rejectOnEmpty: new NotFoundError('Usuario no encontrado')
    });
    res.json(entity);
  } catch (err) {
    next(err);
  }
};

/**
 * @function create
 * @description Crea un nuevo usuario.
 * @param {Object} req - Objeto de solicitud de Express.
 * @param {Object} res - Objeto de respuesta de Express.
 * @param {import('express').NextFunction} next - The next middleware function.
 */
const create = async (req, res, next) => {
  try {
    const newEntitie = await User.create(req.body);    
    const resourceUrl = `${req.protocol}://${req.get('host')}/api/usuarios/${newEntitie.id}`;
    res.location(resourceUrl);
    res.status(201).json(newEntitie);
  } catch (err) {
    next(err);
  }
};

/**
 * @function update
 * @description Actualiza un usuario existente.
 * @param {Object} req - Objeto de solicitud de Express.
 * @param {Object} res - Objeto de respuesta de Express.
 * @param {import('express').NextFunction} next - The next middleware function.
 */
const update = async (req, res, next) => {
  try {
    const entity = await User.findByPk(req.params.id, {
      rejectOnEmpty: new NotFoundError('Usuario no encontrado')
    });
    await entity.update(req.body);
    res.json(await User.findByPk(entity.id, { include: relations })); // Recargamos para incluir el perfil
  } catch (err) {
    next(err);
  }
};

/**
 * @function destroy
 * @description Elimina un usuario.
 * @param {Object} req - Objeto de solicitud de Express.
 * @param {Object} res - Objeto de respuesta de Express.
 * @param {import('express').NextFunction} next - The next middleware function.
 */
const destroy = async (req, res, next) => {
  try {
    // Regla de negocio: Un usuario no puede eliminarse a sí mismo.
    if (req.user.id === parseInt(req.params.id, 10)) {
      throw new BadRequestError('Un usuario no puede eliminarse a sí mismo.');
    }

    const entity = await User.findByPk(req.params.id, {
      rejectOnEmpty: new NotFoundError('Usuario no encontrado')
    });
    await entity.destroy();
    res.status(204).send();
  } catch (err) {
    next(err);
  }
};

module.exports = { get, getById, create, update, destroy };