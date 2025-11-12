module.exports = (sequelize, DataTypes) => {
  const Favorite = sequelize.define(
    'Favorite',
    {
      userId: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      businessId: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
    },
    {
      tableName: 'favorites',
      indexes: [
        {
          unique: true,
          fields: ['userId', 'businessId'],
          name: 'favorites_user_business_unique',
        },
      ],
    }
  );
  return Favorite;
};
