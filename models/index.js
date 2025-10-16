// models/index.js
const fs = require('fs');
const path = require('path');

module.exports = (sequelize) => {
  const db = {};

  // Cargar todos los archivos de modelo del directorio actual
  fs.readdirSync(__dirname)
    .filter(file => file.indexOf('.') !== 0 && file !== 'index.js' && file.slice(-3) === '.js')
    .forEach(file => {
      const model = require(path.join(__dirname, file))(sequelize);
      db[model.name] = model;
    });

  // Establecer asociaciones
  Object.keys(db).forEach(modelName => {
    if (db[modelName].associate) {
      db[modelName].associate(db);
    }
  });

  return db;
};