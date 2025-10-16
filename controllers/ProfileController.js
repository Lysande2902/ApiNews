const { Profile } = require('../config/config.db');
const { NotFoundError } = require('./customErrors');

/**
 * Obtiene todos los perfiles, con opción de filtrar por nombre.
 * @param {import('express').Request} req - El objeto de solicitud de Express.
 * @param {import('express').Response} res - El objeto de respuesta de Express.
 * @param {import('express').NextFunction} next - The next middleware function.
 */
const get = async (req, res, next) => {
  try {
    const { nombre, page = 1, size = 10 } = req.query;

    const pageNum = parseInt(page, 10);
    const pageSize = parseInt(size, 10);

    const offset = (pageNum - 1) * pageSize;
    const limit = pageSize;

    const filters = {};
    if (nombre) filters.nombre = nombre;

    const { count, rows } = await Profile.findAndCountAll({
      where: filters, limit, offset, order: [['nombre', 'ASC']]
    });
    res.json({ totalItems: count, totalPages: Math.ceil(count / pageSize), currentPage: pageNum, data: rows });
  } catch (err) {
    next(err);
  }
};

/**
 * Obtiene un perfil por su ID.
 * @param {import('express').Request} req - El objeto de solicitud de Express.
 * @param {import('express').Response} res - El objeto de respuesta de Express.
 * @param {import('express').NextFunction} next - The next middleware function.
 */
const getById = async (req, res, next) => {
  try {
    const entity = await Profile.findByPk(req.params.id, {
      rejectOnEmpty: new NotFoundError('Perfil no encontrado')
    });
    res.json(entity);
  } catch (err) {
    next(err);
  }
};

/**
 * Crea un nuevo perfil.
 * @param {import('express').Request} req - El objeto de solicitud de Express.
 * @param {import('express').Response} res - El objeto de respuesta de Express.
 * @param {import('express').NextFunction} next - The next middleware function.
 */
const create = async (req, res, next) => {
  try {
    const newEntitie = await Profile.create(req.body);    
    const resourceUrl = `${req.protocol}://${req.get('host')}/api/perfiles/${newEntitie.id}`;
    res.location(resourceUrl);
    res.status(201).json(newEntitie);
  } catch (err) {
    next(err);
  }
};

/**
 * Actualiza un perfil existente por su ID.
 * @param {import('express').Request} req - El objeto de solicitud de Express.
 * @param {import('express').Response} res - El objeto de respuesta de Express.
 * @param {import('express').NextFunction} next - The next middleware function.
 */
const update = async (req, res, next) => {
  try {
    const entity = await Profile.findByPk(req.params.id, {
      rejectOnEmpty: new NotFoundError('Perfil no encontrado')
    });
    await entity.update(req.body);
    res.json(entity);
  } catch (err) {
    next(err);
  }
};

/**
 * Elimina un perfil por su ID.
 * @param {import('express').Request} req - El objeto de solicitud de Express.
 * @param {import('express').Response} res - El objeto de respuesta de Express.
 * @param {import('express').NextFunction} next - The next middleware function.
 */
const destroy = async (req, res, next) => {
  try {
    const entity = await Profile.findByPk(req.params.id, {
      rejectOnEmpty: new NotFoundError('Perfil no encontrado')
    });
    await entity.destroy();
    res.status(204).send();
  } catch (err) {
    next(err);
  }
};

module.exports = { get, getById, create, update, destroy };