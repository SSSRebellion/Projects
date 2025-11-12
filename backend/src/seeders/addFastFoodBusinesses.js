require('dotenv').config();
const { sequelize, models } = require('../models');
const bcrypt = require('bcrypt');

const entries = [
  {
    nombre: 'Variedades el mono',
    descripcion: 'Puesto de comidas rápidas y variedades en el centro de Medellín. Perros, hamburguesas y más.',
    tipo: 'Comida Rápida',
    lat: 6.2448,
    lng: -75.5740,
    address: 'Medellín - Centro',
    horario: 'Lun-Dom: 11:00 AM - 11:00 PM',
    imagen: '/images/Variedades el mono.jpg',
    destacado: true,
    promedio_rating: 4.4
  },
  {
    nombre: 'Chorizos 12 de Octubre',
    descripcion: 'Especialistas en chorizos y parrilla, sazón popular de Medellín.',
    tipo: 'Comida Rápida',
    lat: 6.2750,
    lng: -75.5660,
    address: 'Medellín - 12 de Octubre',
    horario: 'Lun-Dom: 12:00 PM - 10:00 PM',
    imagen: '/images/Chorizos 12 de octubre.jpg',
    destacado: true,
    promedio_rating: 4.5
  },
  {
    nombre: 'Burger Truck',
    descripcion: 'Food truck de hamburguesas artesanales con recetas de la casa.',
    tipo: 'Comida Rápida',
    lat: 6.2305,
    lng: -75.5720,
    address: 'Medellín - Laureles/Estadio',
    horario: 'Jue-Dom: 6:00 PM - 1:00 AM',
    imagen: '/images/Burguer Truck.jpg',
    destacado: true,
    promedio_rating: 4.6
  }
];

(async () => {
  try {
    await sequelize.authenticate();

    // Ensure admin exists
    const pass = await bcrypt.hash('admin123', 10);
    const [admin] = await models.User.findOrCreate({
      where: { email: 'admin@queparche.local' },
      defaults: { nombre: 'Admin', password_hash: pass, role: 'admin' }
    });

    for (const data of entries) {
      const [b, created] = await models.Business.findOrCreate({
        where: { nombre: data.nombre },
        defaults: { ...data, userId: admin.id }
      });
      if (!created) {
        await b.update({ ...data, userId: admin.id, destacado: true });
        console.log(`Actualizado: ${b.nombre} (ID: ${b.id})`);
      } else {
        console.log(`Creado: ${b.nombre} (ID: ${b.id})`);
      }
    }

    console.log('✅ Seed de comida rápida agregado/actualizado');
    process.exit(0);
  } catch (err) {
    console.error('❌ Error:', err);
    process.exit(1);
  }
})();
