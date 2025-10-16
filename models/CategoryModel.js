// models/CategoryModel.js
const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Category = sequelize.define('Category', {
    nombre: { type: DataTypes.STRING(50), allowNull: false, unique: true },
    descripcion: { type: DataTypes.STRING(255), allowNull: false },
    activo: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
    UserAlta: { type: DataTypes.STRING(20), allowNull: false, defaultValue: 'Admin' },
    FechaAlta: { type: DataTypes.DATE, allowNull: false, defaultValue: new Date('1990-01-01') },
    UserMod: { type: DataTypes.STRING(20), allowNull: false, defaultValue: '' },
    FechaMod: { type: DataTypes.DATE, allowNull: false, defaultValue: new Date('1990-01-01') },
    UserBaja: { type: DataTypes.STRING(20), allowNull: false, defaultValue: '' },
    FechaBaja: { type: DataTypes.DATE, allowNull: false, defaultValue: new Date('1990-01-01') },
  }, {
    timestamps: true
  });

  return Category;
};