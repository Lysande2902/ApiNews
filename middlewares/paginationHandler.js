/**
 * Middleware para manejar la paginación.
 * Lee `page` y `size` de la query string, calcula el `limit` y `offset`,
 * y los adjunta al objeto `req` para su uso en los controladores.
 */
const paginationHandler = (req, res, next) => {
  const pageAsNumber = Number.parseInt(req.query.page, 10);
  const sizeAsNumber = Number.parseInt(req.query.size, 10);

  let page = 1;
  if (!Number.isNaN(pageAsNumber) && pageAsNumber > 0) {
    page = pageAsNumber;
  }

  let size = 10;
  if (!Number.isNaN(sizeAsNumber) && sizeAsNumber > 0 && sizeAsNumber < 20) {
    size = sizeAsNumber;
  }

  req.pagination = {
    limit: size,
    offset: (page - 1) * size,
    page,
    size,
  };

  next();
};

module.exports = { paginationHandler };