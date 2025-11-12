module.exports = (sequelize, DataTypes) => {
  const Business = sequelize.define('Business', {
    nombre: { type: DataTypes.STRING },
    descripcion: { type: DataTypes.TEXT },
    tipo: { type: DataTypes.STRING },
    lat: { type: DataTypes.FLOAT },
    lng: { type: DataTypes.FLOAT },
    address: { type: DataTypes.STRING },
    horario: { type: DataTypes.STRING },
    imagen: { type: DataTypes.STRING }, // Mantener para compatibilidad
    imagenes: { type: DataTypes.TEXT }, // JSON array de URLs de imágenes
    promedio_rating: { type: DataTypes.FLOAT, defaultValue: 0 },
    destacado: { type: DataTypes.BOOLEAN, defaultValue: false }
  }, {});
  return Business;
};
