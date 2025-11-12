require('dotenv').config();
const fs = require('fs');
const path = require('path');
const { sequelize, models } = require('../models');

(async () => {
  try {
    const mapPath = path.resolve(__dirname, './image-map.json');
    const imagesDir = path.resolve(__dirname, '../../../frontend/public/images');

    if (!fs.existsSync(mapPath)) throw new Error(`No existe ${mapPath}`);
    if (!fs.existsSync(imagesDir)) throw new Error(`No existe carpeta de imágenes: ${imagesDir}`);

    const raw = fs.readFileSync(mapPath, 'utf-8');
    const map = JSON.parse(raw);

    await sequelize.authenticate();

    let updated = 0;
    for (const [idStr, fileName] of Object.entries(map)) {
      const id = Number(idStr);
      if (!Number.isInteger(id)) {
        console.warn(`ID inválido: ${idStr}`);
        continue;
      }
      const diskPath = path.join(imagesDir, fileName);
      if (!fs.existsSync(diskPath)) {
        console.warn(`Archivo no encontrado para ID ${id}: ${diskPath}`);
        continue;
      }
      const publicPath = `/images/${fileName}`;
      const b = await models.Business.findByPk(id);
      if (!b) {
        console.warn(`Negocio no encontrado ID ${id}`);
        continue;
      }
      if (b.imagen !== publicPath) {
        await b.update({ imagen: publicPath });
        updated++;
        console.log(`Actualizado ID ${id}: ${b.nombre} -> ${publicPath}`);
      }
    }

    console.log(`Listo. Registros actualizados: ${updated}`);
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
})();
