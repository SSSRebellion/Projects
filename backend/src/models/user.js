module.exports = (sequelize, DataTypes) => {
  const User = sequelize.define('User', {
    nombre: { type: DataTypes.STRING },
    email: { type: DataTypes.STRING, unique: true },
    password_hash: { type: DataTypes.STRING },
    role: { type: DataTypes.ENUM('client','entrepreneur','admin'), defaultValue: 'client' },
    avatar: { type: DataTypes.STRING },
    reset_token: { type: DataTypes.STRING },
    reset_expires: { type: DataTypes.DATE }
  }, {});
  return User;
};
