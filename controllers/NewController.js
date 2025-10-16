/**
 * @fileoverview Controlador para la gestión de noticias (New).
 *
 * Este archivo contiene la lógica para manejar las operaciones CRUD (Crear, Leer, Actualizar, Eliminar)
 * para el modelo de noticias. Interactúa con la base de datos a través de Sequelize
 * y define las rutas para la API de noticias.
 */

const { New, Category, State, User, Profile } = require('../config/config.db');
const { NotFoundError, AuthError } = require('./customErrors');

/**
 * Define las relaciones a incluir en las consultas de Usuario.
 * Esta constante especifica que al consultar un usuario, se debe incluir
 * su perfil asociado, mostrando solo el 'id' y 'nombre' del perfil.
 * @type {import('sequelize').IncludeOptions[]}
 */
const relationsUser = [
  { model: Profile, attributes: ['id', 'nombre'], as: 'perfil' }
];

/**
 * Define las relaciones a incluir en las consultas de Noticia.
 * Esta constante especifica que al consultar una noticia, se deben incluir
 * los modelos asociados: Category, State y User (con su respectivo perfil).
 * @type {import('sequelize').IncludeOptions[]}
 */
const relations = [
  { model: Category, attributes: ['id', 'nombre', 'descripcion'], as: 'categoria' },
  { model: State, attributes: ['id', 'nombre', 'abreviacion'], as: 'estado' },
  { model: User, attributes: ['id', 'perfil_id', 'nick', 'nombre'], as: 'usuario', include: relationsUser }
];

/**
 * Obtiene una lista de todas las noticias.
 * Permite filtrar las noticias por título y por estado (activo/inactivo).
 * Incluye información detallada de la categoría, el estado y el usuario que la creó.
 *
 * @param {import('express').Request} req - El objeto de solicitud de Express. Permite filtros a través de `req.query`.
 * @param {import('express').Response} res - El objeto de respuesta de Express.
 */
const get = async (req, res, next) => {
  try {
    const { titulo, activo } = req.query;
    // La paginación es manejada por el middleware y está en req.pagination
    const { limit, offset, page, size } = req.pagination;

    const filters = {};
    if (titulo) filters.titulo = titulo;
    if (activo) filters.activo = activo;

    const { count, rows } = await New.findAndCountAll({
      where: filters, include: relations, limit, offset, order: [['fecha_publicacion', 'DESC']]
    });
    res.json({
      totalItems: count,
      totalPages: Math.ceil(count / size),
      currentPage: page,
      data: rows
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Obtiene una noticia específica por su ID.
 * Devuelve la noticia junto con los datos asociados de categoría, estado y usuario.
 * Si la noticia no se encuentra, devuelve un error 404.
 *
 * @param {import('express').Request} req - El objeto de solicitud de Express. El ID se obtiene de `req.params.id`.
 * @param {import('express').Response} res - El objeto de respuesta de Express.
 */
const getById = async (req, res, next) => {
  try {
    const entitie = await New.findByPk(req.params.id, { include: relations, rejectOnEmpty: new NotFoundError('Noticia no encontrada') });
    // rejectOnEmpty lanzará un error si no encuentra la entidad, que será capturado por el catch.
    res.json(entitie);
  } catch (err) {
    next(err);
  }
};

/**
 * Crea una nueva noticia en la base de datos.
 * Los datos para la nueva noticia se reciben en el cuerpo de la solicitud (`req.body`).
 * Devuelve la noticia recién creada con un estado 201.
 *
 * @param {import('express').Request} req - El objeto de solicitud de Express.
 * @param {import('express').Response} res - El objeto de respuesta de Express.
 */
const create = async (req, res, next) => {
  try {
    // Asignamos el ID del usuario autenticado. Ignoramos cualquier `usuario_id` que venga en el body.
    const data = { ...req.body, usuario_id: req.user.id };

    const newEntitie = await New.create(data);

    const resourceUrl = `${req.protocol}://${req.get('host')}/api/noticias/${newEntitie.id}`;
    res.location(resourceUrl);
    res.status(201).json(newEntitie);
  } catch (err) {
    next(err);
  }
};

/**
 * Actualiza una noticia existente, identificada por su ID.
 * Los nuevos datos para la noticia se reciben en el cuerpo de la solicitud (`req.body`).
 * El ID de la noticia a actualizar se obtiene de `req.params.id`.
 *
 * @param {import('express').Request} req - El objeto de solicitud de Express.
 * @param {import('express').Response} res - El objeto de respuesta de Express.
 */
const update = async (req, res, next) => {
  try {
    // La entidad ya fue encontrada y verificada por el middleware `authorizeNewsAction`
    const entity = req.entity;
    await entity.update(req.body);

    // El `entity` ya está actualizado en memoria, lo devolvemos.
    res.json(entity);
  } catch (err) {
    next(err);
  }
};

/**
 * Elimina una noticia de la base de datos, identificada por su ID.
 * El ID de la noticia a eliminar se obtiene de `req.params.id`.
 *
 * @param {import('express').Request} req - El objeto de solicitud de Express.
 * @param {import('express').Response} res - El objeto de respuesta de Express.
 */
const destroy = async (req, res, next) => {
  try {
    // La entidad ya fue encontrada y verificada por el middleware `authorizeNewsAction`
    const entity = req.entity;
    await entity.destroy();
    res.status(204).send();
  } catch (err) {
    next(err);
  }
};

module.exports = { get, getById, create, update, destroy };