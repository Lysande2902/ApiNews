// models/ProfileModel.js
const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Profile = sequelize.define('Profile', {
    nombre: {
      type: DataTypes.STRING(50),
      allowNull: false
    },
  }, {
    timestamps: true
  });

  Profile.associate = (models) => {
    Profile.hasMany(models.User, { as: 'usuarios', foreignKey: 'perfil_id' });
  };

  return Profile;
};