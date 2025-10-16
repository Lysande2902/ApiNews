/**
 * @fileoverview Clases de error personalizadas para un manejo de errores más semántico.
 */

/**
 * @class NotFoundError
 * @extends Error
 * @description Error para indicar que un recurso no fue encontrado.
 */
class NotFoundError extends Error {
  constructor(message) {
    super(message);
    this.name = 'NotFoundError';
    this.statusCode = 404;
  }
}

/**
 * @class BadRequestError
 * @extends Error
 * @description Error para solicitudes malformadas o inválidas.
 */
class BadRequestError extends Error {
  constructor(message) {
    super(message);
    this.name = 'BadRequestError';
    this.statusCode = 400;
  }
}

/**
 * @class AuthError
 * @extends Error
 * @description Error para fallos de autenticación o autorización.
 */
class AuthError extends Error {
  constructor(message, statusCode = 401) {
    super(message);
    this.name = 'AuthError';
    this.statusCode = statusCode;
  }
}

module.exports = {
  NotFoundError,
  BadRequestError,
  AuthError,
};
