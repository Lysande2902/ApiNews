// models/StateModel.js
const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const State = sequelize.define('State', {
    nombre: { type: DataTypes.STRING(50), allowNull: false, unique: true },
    abreviacion: { type: DataTypes.STRING(5), allowNull: false, unique: true },
    activo: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
    UserAlta: { type: DataTypes.STRING(30), allowNull: false, defaultValue: 'Admin' },
    FechaAlta: { type: DataTypes.DATE, allowNull: false, defaultValue: new Date('1990-01-01') },
    UserMod: { type: DataTypes.STRING(30), allowNull: false, defaultValue: '' },
    FechaMod: { type: DataTypes.DATE, allowNull: false, defaultValue: new Date('1990-01-01') },
    UserBaja: { type: DataTypes.STRING(30), allowNull: false, defaultValue: '' },
    FechaBaja: { type: DataTypes.DATE, allowNull: false, defaultValue: new Date('1990-01-01') },
  }, {
    timestamps: true
  });

  return State;
};