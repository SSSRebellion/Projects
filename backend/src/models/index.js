const { Sequelize, DataTypes } = require('sequelize');
const dbConf = require('../config/database');
const sequelize = new Sequelize(dbConf.database, dbConf.username, dbConf.password, {
  host: dbConf.host,
  port: dbConf.port,
  dialect: dbConf.dialect,
  logging: dbConf.logging,
  dialectOptions: dbConf.dialectOptions
});
const models = {};

console.log('DB connect config:', { user: dbConf.username, host: dbConf.host, db: dbConf.database, ssl: !!(dbConf.dialectOptions && dbConf.dialectOptions.ssl) });

// Load models
models.User = require('./user')(sequelize, DataTypes);
models.Business = require('./business')(sequelize, DataTypes);
models.Review = require('./review')(sequelize, DataTypes);
models.Notification = require('./notification')(sequelize, DataTypes);
models.ContactMessage = require('./contactMessage')(sequelize, DataTypes);
models.Favorite = require('./favorite')(sequelize, DataTypes);

// Associations
models.User.hasMany(models.Business, { foreignKey: 'userId' });
models.Business.belongsTo(models.User, { foreignKey: 'userId' });
models.User.hasMany(models.Review, { foreignKey: 'userId' });
models.Review.belongsTo(models.User, { foreignKey: 'userId' });
models.Business.hasMany(models.Review, { foreignKey: 'businessId' });
models.Review.belongsTo(models.Business, { foreignKey: 'businessId' });
models.User.hasMany(models.Notification, { foreignKey: 'userId' });
models.Notification.belongsTo(models.User, { foreignKey: 'userId' });
models.User.hasMany(models.ContactMessage, { foreignKey: 'userId' });
models.ContactMessage.belongsTo(models.User, { foreignKey: 'userId' });

// Favorites associations
models.User.hasMany(models.Favorite, { foreignKey: 'userId', onDelete: 'CASCADE' });
models.Favorite.belongsTo(models.User, { foreignKey: 'userId' });
models.Business.hasMany(models.Favorite, { foreignKey: 'businessId', onDelete: 'CASCADE' });
models.Favorite.belongsTo(models.Business, { foreignKey: 'businessId' });

module.exports = { sequelize, models };
