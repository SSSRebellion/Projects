require('dotenv').config();
const { sequelize, models } = require('../models');
const bcrypt = require('bcrypt');

const negocios = [
  { nombre: 'La Arepera', descripcion: 'Arepas y comidas típicas', tipo: 'Restaurante', lat: 6.2442, lng: -75.5812, address: 'Medellín - Centro' },
  { nombre: 'Café Rápido', descripcion: 'Café y postres', tipo: 'Cafetería', lat: 6.2470, lng: -75.5810, address: 'Medellín - Poblado' },
  { nombre: 'Sistemas Express', descripcion: 'Servicios de impresión y copias', tipo: 'Servicios', lat: 6.2510, lng: -75.5670, address: 'Medellín - Laureles' },
  { nombre: 'Peluchitos', descripcion: 'Regalos y juguetes', tipo: 'Tienda', lat: 6.2445, lng: -75.5900, address: 'Medellín - Centro' },
  { nombre: 'Tacos El Toro', descripcion: 'Tacos y comida mexicana', tipo: 'Restaurante', lat: 6.2300, lng: -75.5700, address: 'Medellín - Envigado' },
  { nombre: 'GymFit', descripcion: 'Gimnasio 24/7', tipo: 'Gimnasio', lat: 6.2600, lng: -75.5800, address: 'Medellín - Poblado' },
  { nombre: 'Floristería La Rosa', descripcion: 'Arreglos florales', tipo: 'Tienda', lat: 6.2400, lng: -75.5750, address: 'Medellín - Centro' },
  { nombre: 'Panadería El Trigo', descripcion: 'Pan fresco diario', tipo: 'Panadería', lat: 6.2450, lng: -75.5805, address: 'Medellín - Laureles' },
  { nombre: 'Papelería 24', descripcion: 'Material escolar y papelería', tipo: 'Tienda', lat: 6.2480, lng: -75.5690, address: 'Medellín - Centro' },
  { nombre: 'AutoServicio Luis', descripcion: 'Repuestos y accesorios', tipo: 'Tienda', lat: 6.2550, lng: -75.5620, address: 'Medellín - Itagüí' },
  { nombre: 'Helados La Costa', descripcion: 'Helados artesanales', tipo: 'Heladería', lat: 6.2490, lng: -75.5700, address: 'Medellín - Poblado' },
  { nombre: 'Soluciones TI', descripcion: 'Soporte y desarrollo', tipo: 'Servicios', lat: 6.2520, lng: -75.5770, address: 'Medellín - Centro' },
  { nombre: 'Zapatería Moderna', descripcion: 'Calzado para todas las edades', tipo: 'Tienda', lat: 6.2410, lng: -75.5790, address: 'Medellín - Centro' },
  { nombre: 'Cortes y Barbas', descripcion: 'Barbería tradicional', tipo: 'Servicios', lat: 6.2460, lng: -75.5830, address: 'Medellín - Laureles' },
  { nombre: 'Librería Central', descripcion: 'Libros y más', tipo: 'Tienda', lat: 6.2430, lng: -75.5820, address: 'Medellín - Centro' },
  { nombre: 'Centro Estético Bella', descripcion: 'Belleza y estética', tipo: 'Servicios', lat: 6.2405, lng: -75.5850, address: 'Medellín - Poblado' },
  { nombre: 'Tienda Orgánica Verde', descripcion: 'Productos orgánicos', tipo: 'Tienda', lat: 6.2500, lng: -75.5705, address: 'Medellín - Centro' },
  { nombre: 'Cinemateca Local', descripcion: 'Proyecciones independientes', tipo: 'Cultura', lat: 6.2475, lng: -75.5805, address: 'Medellín - Centro' },
  { nombre: 'Lavandería Rápida', descripcion: 'Lavado y planchado', tipo: 'Servicios', lat: 6.2455, lng: -75.5765, address: 'Medellín - Laureles' },
  { nombre: 'Boutique Chic', descripcion: 'Ropa de moda', tipo: 'Tienda', lat: 6.2495, lng: -75.5795, address: 'Medellín - Poblado' }
];

(async () => {
  try {
    await sequelize.authenticate();
    await sequelize.sync({ alter: true });
    // create admin user
    const pass = await bcrypt.hash('admin123', 10);
    const [admin, created] = await models.User.findOrCreate({ where: { email: 'queparcheadmin@admin.com' }, defaults: { nombre: 'Admin', password_hash: pass, role: 'admin' }});
    console.log('Admin user ready:', admin.email);
    for (const n of negocios) {
      await models.Business.create(n);
    }
    console.log('Seed completed: inserted negocios');
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
})();
