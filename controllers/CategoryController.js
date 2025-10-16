const { Category } = require('../config/config.db'); // Correcto, pero para mantener consistencia con los otros cambios, lo señalo.
const { Op } = require('sequelize');
const { NotFoundError } = require('./customErrors');

/**
 * Obtiene todas las categorías, con opción de filtrar por nombre, descripción, activo y usuario de alta.
 * @param {import('express').Request} req - El objeto de solicitud de Express.
 * @param {import('express').Response} res - El objeto de respuesta de Express.
 * @param {import('express').NextFunction} next - The next middleware function.
 */
const get = async (req, res, next) => {
  try {
    const { nombre, descripcion, page = 1, size = 10 } = req.query;

    const pageNum = parseInt(page, 10);
    const pageSize = parseInt(size, 10);

    const offset = (pageNum - 1) * pageSize;
    const limit = pageSize;

    const filters = {};
    if (nombre) filters.nombre = nombre;
    if (descripcion) filters.descripcion = { [Op.like]: `%${descripcion}%` }; // Búsqueda flexible

    const { count, rows } = await Category.findAndCountAll({
      where: filters, limit, offset, order: [['nombre', 'ASC']]
    });
    res.json({ totalItems: count, totalPages: Math.ceil(count / pageSize), currentPage: pageNum, data: rows });
  } catch (err) {
    next(err);
  }
};

/**
 * Obtiene una categoría por su ID.
 * @param {import('express').Request} req - El objeto de solicitud de Express.
 * @param {import('express').Response} res - El objeto de respuesta de Express.
 * @param {import('express').NextFunction} next - The next middleware function.
 */
const getById = async (req, res, next) => {
  try {
    const entitie = await Category.findByPk(req.params.id, {
      rejectOnEmpty: new NotFoundError('Categoría no encontrada')
    });
    res.json(entitie);
  } catch (err) {
    next(err);
  }
};

/**
 * Crea una nueva categoría.
 * @param {import('express').Request} req - El objeto de solicitud de Express.
 * @param {import('express').Response} res - El objeto de respuesta de Express.
 * @param {import('express').NextFunction} next - The next middleware function.
 */
const create = async (req, res, next) => {
  try {
    const newEntitie = await Category.create(req.body);
    const resourceUrl = `${req.protocol}://${req.get('host')}/api/categorias/${newEntitie.id}`;
    res.location(resourceUrl);
    res.status(201).json(newEntitie);
  } catch (err) {
    next(err);
  }
};

/**
 * Actualiza una categoría existente por su ID.
 * @param {import('express').Request} req - El objeto de solicitud de Express.
 * @param {import('express').Response} res - El objeto de respuesta de Express.
 * @param {import('express').NextFunction} next - The next middleware function.
 */
const update = async (req, res, next) => {
  try {
    const entity = await Category.findByPk(req.params.id, {
      rejectOnEmpty: new NotFoundError('Categoría no encontrada')
    });
    await entity.update(req.body);
    res.json(entity);
  } catch (err) {
    next(err);
  }
};

/**
 * Elimina una categoría por su ID.
 * @param {import('express').Request} req - El objeto de solicitud de Express.
 * @param {import('express').Response} res - El objeto de respuesta de Express.
 * @param {import('express').NextFunction} next - The next middleware function.
 */
const destroy = async (req, res, next) => {
  try {
    const entity = await Category.findByPk(req.params.id, {
      rejectOnEmpty: new NotFoundError('Categoría no encontrada')
    });
    await entity.destroy();
    res.status(204).send();
  } catch (err) {
    next(err);
  }
};

module.exports = { get, getById, create, update, destroy };