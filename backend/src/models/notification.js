module.exports = (sequelize, DataTypes) => {
  const Notification = sequelize.define('Notification', {
    tipo: {
      type: DataTypes.ENUM('nueva_resena', 'actualizacion_negocio', 'sistema'),
      allowNull: false
    },
    mensaje: {
      type: DataTypes.TEXT,
      allowNull: false
    },
    leida: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
    },
    referenciaId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      comment: 'ID del recurso relacionado (negocio, reseña, etc.)'
    },
    referenciaTipo: {
      type: DataTypes.STRING,
      allowNull: true,
      comment: 'Tipo de recurso relacionado (Business, Review, etc.)'
    }
  }, {
    tableName: 'notifications'
  });
  return Notification;
};

