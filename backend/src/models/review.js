module.exports = (sequelize, DataTypes) => {
  const Review = sequelize.define('Review', {
    rating: { type: DataTypes.INTEGER, validate: { min: 1, max: 5 } },
    comentario: { type: DataTypes.TEXT }
  }, {});
  return Review;
};
