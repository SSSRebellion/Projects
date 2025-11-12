require('dotenv').config();
const fs = require('fs');
const path = require('path');
const { sequelize, models } = require('../models');

function slugify(str) {
  return str
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '') // remove accents
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
    .replace(/--+/g, '-');
}

(async () => {
  try {
    const imagesDir = path.resolve(__dirname, '../../../frontend/public/images');
    if (!fs.existsSync(imagesDir)) {
      throw new Error(`No existe la carpeta de imágenes: ${imagesDir}`);
    }

    const files = fs.readdirSync(imagesDir)
      .filter(f => /\.(jpg|jpeg|png|webp)$/i.test(f));

    const fileMap = new Map();
    for (const f of files) {
      const name = f.replace(/\.(jpg|jpeg|png|webp)$/i, '');
      fileMap.set(slugify(name), `/images/${f}`);
    }

    await sequelize.authenticate();

    const businesses = await models.Business.findAll();
    let updated = 0;
    for (const b of businesses) {
      const s = slugify(b.nombre);
      if (fileMap.has(s)) {
        const newPath = fileMap.get(s);
        if (b.imagen !== newPath) {
          await b.update({ imagen: newPath });
          updated++;
          console.log(`Actualizado: ${b.nombre} -> ${newPath}`);
        }
      }
    }

    console.log(`Listo. Negocios actualizados con imagen: ${updated}`);
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
})();
