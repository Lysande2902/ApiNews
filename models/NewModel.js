// models/NewModel.js
const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const New = sequelize.define('New', {
    categoria_id: { type: DataTypes.INTEGER, allowNull: false },
    estado_id: { type: DataTypes.INTEGER, allowNull: false },
    usuario_id: { type: DataTypes.INTEGER, allowNull: false },
    titulo: { type: DataTypes.STRING(50), allowNull: false },
    fecha_publicacion: { type: DataTypes.DATE, allowNull: false },
    descripcion: { type: DataTypes.STRING(1000), allowNull: false },
    imagen: { type: DataTypes.TEXT('medium'), allowNull: false },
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

  New.associate = (models) => {
    New.belongsTo(models.Category, { as: 'categoria', foreignKey: 'categoria_id' });
    New.belongsTo(models.State, { as: 'estado', foreignKey: 'estado_id' });
    New.belongsTo(models.User, { as: 'usuario', foreignKey: 'usuario_id' });
  };

  return New;
};