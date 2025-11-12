require('dotenv').config();
const { sequelize, models } = require('../models');

(async () => {
  try {
    await sequelize.authenticate();
    const list = await models.Business.findAll({ order: [['id', 'ASC']] });
    console.log('ID | Nombre                         | Imagen');
    console.log('---+--------------------------------+-------------------------------');
    for (const b of list) {
      const name = (b.nombre || '').padEnd(30).slice(0, 30);
      const img = b.imagen || '';
      console.log(`${String(b.id).padEnd(2)} | ${name} | ${img}`);
    }
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
})();
