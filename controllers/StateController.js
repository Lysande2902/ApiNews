const { State } = require('../config/config.db');
const { NotFoundError } = require('./customErrors');

/**
 * Obtiene todos los estados, con opción de filtrar por nombre y abreviación.
 * @param {import('express').Request} req - El objeto de solicitud de Express.
 * @param {import('express').Response} res - El objeto de respuesta de Express.
 */
const get = async (req, res, next) => {
  try {
    const { nombre, abreviacion, page = 1, size = 10 } = req.query;

    const pageNum = parseInt(page, 10);
    const pageSize = parseInt(size, 10);

    const offset = (pageNum - 1) * pageSize;
    const limit = pageSize;

    const filters = {};
    if (nombre) filters.nombre = nombre;
    if (abreviacion) filters.abreviacion = abreviacion;

    const { count, rows } = await State.findAndCountAll({
      where: filters, limit, offset, order: [['nombre', 'ASC']]
    });
    res.json({ totalItems: count, totalPages: Math.ceil(count / pageSize), currentPage: pageNum, data: rows });
  } catch (err) {
    next(err);
  }
};

/**
 * Obtiene un estado por su ID.
 * @param {import('express').Request} req - El objeto de solicitud de Express.
 * @param {import('express').Response} res - El objeto de respuesta de Express.
 */
const getById = async (req, res, next) => {
  try {
    const entity = await State.findByPk(req.params.id, {
      rejectOnEmpty: new NotFoundError('Estado no encontrado')
    });
    res.json(entity);
  } catch (err) {
    next(err);
  }
};

/**
 * Crea un nuevo estado. Valida los datos de entrada antes de la creación.
 * @param {import('express').Request} req - El objeto de solicitud de Express.
 * @param {import('express').Response} res - El objeto de respuesta de Express.
 */
const create = async (req, res, next) => {
  try {
    const newEntitie = await State.create(req.body);    
    const resourceUrl = `${req.protocol}://${req.get('host')}/api/estados/${newEntitie.id}`;
    res.location(resourceUrl);
    res.status(201).json(newEntitie);
  } catch (err) {
    next(err);
  }
};

/**
 * Actualiza un estado existente por su ID. Valida los datos de entrada antes de la actualización.
 * @param {import('express').Request} req - El objeto de solicitud de Express.
 * @param {import('express').Response} res - El objeto de respuesta de Express.
 */
const update = async (req, res, next) => {
  try {
    const entity = await State.findByPk(req.params.id, {
      rejectOnEmpty: new NotFoundError('Estado no encontrado')
    });
    await entity.update(req.body);
    res.json(entity);
  } catch (err) {
    next(err);
  }
};

/**
 * Elimina un estado por su ID.
 * @param {import('express').Request} req - El objeto de solicitud de Express.
 * @param {import('express').Response} res - El objeto de respuesta de Express.
 */
const destroy = async (req, res, next) => {
  try {
    const entity = await State.findByPk(req.params.id, {
      rejectOnEmpty: new NotFoundError('Estado no encontrado')
    });
    await entity.destroy();
    res.status(204).send();
  } catch (err) {
    next(err);
  }
};

module.exports = { get, getById, create, update, destroy };